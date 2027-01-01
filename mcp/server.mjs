import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import readline from 'node:readline';
import {
  KNOWN_PKG_FILES,
  scanPackages,
  readPackageFiles,
  isValidPackageId,
  TIER_LABELS
} from '../lib/packages.mjs';
import { readProofState } from '../lib/proof.mjs';

// MCP 壳：只保留协议握手与工具声明。包扫描与压印读写都在 lib/，
// 与 scripts/promptc.mjs、lib/serve.mjs 共用同一份实现。
//
// 工具分两组：
// - open_atelier：MCP Apps 宿主（Antigravity）的侧栏面板；
// - promptc_list / promptc_brief / promptc_read：不依赖宿主 UI 的纯文本入口。
//   WorkBuddy 等不支持 MCP Apps 的宿主靠这三个工具直接拿包清单与 brief 原文，
//   插件装在哪都不用 agent 去文件系统里搜。

const APP_URI = 'ui://promptc/atelier.html';
const APP_MIME = 'text/html;profile=mcp-app';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const HTML_PATH = path.join(__dirname, 'atelier.html');

function buildHydratedHtml() {
  const html = fs.readFileSync(HTML_PATH, 'utf8');
  const boot = {
    packages: scanPackages(),
    liveProof: readProofState()
  };
  const safeJson = JSON.stringify(boot).replace(/</g, '\\u003c');
  const scriptTag = `<script>window.__PROMPTC_BOOT__ = ${safeJson};</script>\n</head>`;
  return html.includes('</head>') ? html.replace('</head>', scriptTag) : html;
}

function send(msg) {
  process.stdout.write(JSON.stringify(msg) + '\n');
}

function replyResult(id, result) {
  send({ jsonrpc: '2.0', id, result });
}

function replyError(id, code, message) {
  send({ jsonrpc: '2.0', id, error: { code, message } });
}

function textResult(text, isError = false) {
  return isError
    ? { content: [{ type: 'text', text }], isError: true }
    : { content: [{ type: 'text', text }] };
}

function formatList() {
  const pkgs = scanPackages();
  if (pkgs.length === 0) return '（examples/ 下没有提示词包）';
  const lines = [`promptc 提示词包（共 ${pkgs.length} 个）：`];
  for (const p of pkgs) {
    lines.push(`- ${p.id} | ${TIER_LABELS[p.tier] || p.tier} | ${p.title}`);
    if (p.summary) lines.push(`  ${p.summary}`);
    lines.push(`  文件: ${p.files.join(', ')}`);
  }
  lines.push('');
  lines.push('读取某包 brief 原文：调 promptc_brief { "id": "<包 id>" }。');
  return lines.join('\n');
}

function handleList() {
  const pkgs = scanPackages();
  const structured = {
    packages: pkgs.map((p) => ({
      id: p.id,
      title: p.title,
      summary: p.summary,
      tier: p.tier,
      files: p.files,
      path: p.path
    }))
  };
  return {
    ...textResult(formatList()),
    structuredContent: structured
  };
}

function handleBrief(args) {
  const id = typeof args?.id === 'string' ? args.id.trim() : '';
  const pkgs = scanPackages();
  const available = pkgs.map((p) => p.id).join(', ');
  if (!id) {
    return textResult('缺少参数 id。可用包：' + (available || '（无）'), true);
  }
  const pkg = isValidPackageId(id) ? readPackageFiles(id) : null;
  if (!pkg) {
    return textResult(`未知提示词包: ${id}。可用: ${available || '（无）'}`, true);
  }
  const brief = pkg.files.find((f) => f.name === 'brief.md');
  if (!brief) {
    return textResult(`${id} 缺少 brief.md；可用文件: ${pkg.files.map((f) => f.name).join(', ')}`, true);
  }
  const text = brief.content.endsWith('\n') ? brief.content : brief.content + '\n';
  return {
    ...textResult(text),
    structuredContent: { id, path: `examples/${id}/brief.md` }
  };
}

function handleRead(args) {
  const id = typeof args?.id === 'string' ? args.id.trim() : '';
  const file = typeof args?.file === 'string' ? args.file.trim() : '';
  const pkgs = scanPackages();
  const available = pkgs.map((p) => p.id).join(', ');
  if (!id) {
    return textResult('缺少参数 id。可用包：' + (available || '（无）'), true);
  }
  const pkg = isValidPackageId(id) ? readPackageFiles(id) : null;
  if (!pkg) {
    return textResult(`未知提示词包: ${id}。可用: ${available || '（无）'}`, true);
  }
  const names = pkg.files.map((f) => f.name);
  if (!file) {
    return {
      ...textResult(`${id} 的文件（${names.length}）: ${names.join(', ')}\n读取指定文件：promptc_read { "id": "${id}", "file": "<文件名>" }`),
      structuredContent: { id, files: names }
    };
  }
  if (!KNOWN_PKG_FILES.includes(file)) {
    return textResult(`不允许的文件名: ${file}。${id} 可用文件: ${names.join(', ')}`, true);
  }
  const found = pkg.files.find((f) => f.name === file);
  if (!found) {
    return textResult(`${id} 没有 ${file}。可用文件: ${names.join(', ')}`, true);
  }
  const text = found.content.endsWith('\n') ? found.content : found.content + '\n';
  return {
    ...textResult(text),
    structuredContent: { id, path: `examples/${id}/${file}` }
  };
}

const TOOLS = [
  {
    name: 'open_atelier',
    title: '画布与透镜',
    description: '在支持 MCP Apps 的宿主（Antigravity）侧边栏打开 promptc「画布与透镜」册页：一键触发匹配当前对话的自由创作（/carte-blanche）、后台静默盲创，或按症候点选 18 个经典思维模型透镜。WorkBuddy 等不支持 MCP Apps 的宿主里不会展开面板，请改用 promptc_list / promptc_brief / promptc_read。',
    inputSchema: {
      type: 'object',
      properties: {
        group: {
          type: 'string',
          enum: ['all', 'combo', 'break', 'legacy', 'critique', 'focus', 'structure'],
          description: '可选初始展开的透镜分组'
        }
      }
    },
    _meta: {
      ui: { resourceUri: APP_URI },
      'com.google.antigravity/ui': {
        entrypoints: [
          { type: 'aux_pane', title: '画布与透镜' }
        ]
      }
    }
  },
  {
    name: 'promptc_list',
    title: '印谱 · 提示词包清单',
    description: '列出 promptc（印谱）里的全部提示词包：id、标题、一句话用途、分层与文件列表。用户问「有哪些提示词包」「印谱里有什么」「用哪个包」或不确定包名时先调用它。',
    inputSchema: {
      type: 'object',
      properties: {}
    }
  },
  {
    name: 'promptc_brief',
    title: '印谱 · 读取 brief 原文',
    description: '按包 id 读取 examples/<id>/brief.md 原文（瘦版粘贴稿）。用户说「按 xxx 的规范执行」「按 prompt-compiler/examples/<id>/brief.md 执行」「用印谱里的 xxx 包」时调用它拿到原文，然后严格照原文执行，不要凭包名猜规则、也不要去文件系统里搜 brief.md。',
    inputSchema: {
      type: 'object',
      properties: {
        id: {
          type: 'string',
          description: '提示词包 id，例如 refactor-safe、code-review、bug-minimal'
        }
      },
      required: ['id']
    }
  },
  {
    name: 'promptc_read',
    title: '印谱 · 读取包内文件',
    description: '读取某个提示词包的指定文件（brief.md / rubric.md / system.md / contract.md / evals.yaml / CHANGELOG.md / motion.md / implement-prompt.md）；不传 file 时返回该包的文件清单。需要验收标准（rubric）或完整版（system / contract）时使用。',
    inputSchema: {
      type: 'object',
      properties: {
        id: {
          type: 'string',
          description: '提示词包 id'
        },
        file: {
          type: 'string',
          description: '可选文件名；省略则列出该包全部文件'
        }
      },
      required: ['id']
    }
  }
];

function handleRequest(msg) {
  if (!msg || typeof msg !== 'object') return;
  const hasId = msg.id !== undefined && msg.id !== null;
  const method = msg.method;

  if (!hasId) {
    return;
  }

  try {
    switch (method) {
      case 'initialize': {
        replyResult(msg.id, {
          protocolVersion: msg.params?.protocolVersion || '2025-06-18',
          capabilities: {
            tools: {},
            resources: {}
          },
          serverInfo: {
            name: 'promptc-atelier',
            version: '1.0.0'
          }
        });
        return;
      }

      case 'ping': {
        replyResult(msg.id, {});
        return;
      }

      case 'resources/list': {
        replyResult(msg.id, {
          resources: [
            {
              uri: APP_URI,
              name: '画布与透镜 · promptc',
              description: '立在对话侧栏的空白试纸与十八思维透镜印谱，一键匹配当前对话。',
              mimeType: APP_MIME,
              _meta: {
                ui: { prefersBorder: false }
              }
            }
          ]
        });
        return;
      }

      case 'resources/read': {
        const uri = msg.params?.uri;
        if (uri !== APP_URI) {
          replyError(msg.id, -32602, `Unknown resource URI: ${uri}`);
          return;
        }
        const html = buildHydratedHtml();
        replyResult(msg.id, {
          contents: [
            {
              uri: APP_URI,
              mimeType: APP_MIME,
              text: html,
              _meta: {
                ui: { prefersBorder: false }
              }
            }
          ]
        });
        return;
      }

      case 'tools/list': {
        replyResult(msg.id, { tools: TOOLS });
        return;
      }

      case 'tools/call': {
        const name = msg.params?.name;
        const args = msg.params?.arguments || {};
        switch (name) {
          case 'open_atelier': {
            const group = args.group || 'all';
            replyResult(msg.id, {
              ...textResult('已在侧栏展开 promptc「画布与透镜」册页（仅 MCP Apps 宿主支持）。当前宿主若不显示面板，请改用 promptc_list / promptc_brief 读取提示词包，或运行 node scripts/promptc.mjs ui 在浏览器打开。'),
              structuredContent: { group }
            });
            return;
          }
          case 'promptc_list': {
            replyResult(msg.id, handleList());
            return;
          }
          case 'promptc_brief': {
            replyResult(msg.id, handleBrief(args));
            return;
          }
          case 'promptc_read': {
            replyResult(msg.id, handleRead(args));
            return;
          }
          default: {
            replyError(msg.id, -32601, `Unknown tool: ${name}`);
            return;
          }
        }
      }

      default: {
        replyError(msg.id, -32601, `Method not found: ${method}`);
      }
    }
  } catch (err) {
    replyError(msg.id, -32603, err instanceof Error ? err.message : String(err));
  }
}

const rl = readline.createInterface({
  input: process.stdin,
  crlfDelay: Infinity
});

rl.on('line', (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;
  try {
    const parsed = JSON.parse(trimmed);
    handleRequest(parsed);
  } catch {
    // Ignore malformed stdin lines cleanly
  }
});
