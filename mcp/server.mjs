import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import readline from 'node:readline';

const APP_URI = 'ui://promptc/atelier.html';
const APP_MIME = 'text/html;profile=mcp-app';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const HTML_PATH = path.join(__dirname, 'atelier.html');
const REPO_ROOT = path.resolve(__dirname, '..');
const EXAMPLES_DIR = path.join(REPO_ROOT, 'examples');
const PROOF_STATE_PATH = path.join(REPO_ROOT, '.proof-state.json');

const KNOWN_PKG_FILES = ['brief.md', 'system.md', 'contract.md', 'evals.yaml', 'rubric.md', 'CHANGELOG.md', 'motion.md', 'implement-prompt.md'];
const VISUAL_PKG_IDS = new Set(['ui-deslop', 'cinemagraph', 'designnokoto-reference', 'carte-blanche', 'beautiful-default']);

function classifyPackage(id, files) {
  const hasEval = files.includes('evals.yaml');
  const hasFull = hasEval && files.includes('system.md') && files.includes('contract.md');
  const tier = hasFull ? 'L3' : (hasEval ? 'L2' : 'L1');
  const category = VISUAL_PKG_IDS.has(id) ? 'visual' : 'daily';
  return { category, tier, hasEval };
}

function scanPackages() {
  const packages = [];
  try {
    const entries = fs.readdirSync(EXAMPLES_DIR, { withFileTypes: true });
    for (const entry of entries) {
      if (!entry.isDirectory()) continue;
      const dir = path.join(EXAMPLES_DIR, entry.name);
      const files = fs.readdirSync(dir).filter((f) => KNOWN_PKG_FILES.includes(f));
      const briefPath = path.join(dir, 'brief.md');
      let title = entry.name;
      let summary = '';
      let briefSnippet = '';
      if (fs.existsSync(briefPath)) {
        const raw = fs.readFileSync(briefPath, 'utf8').replace(/\r\n/g, '\n');
        const lines = raw.split('\n').map((l) => l.trim());
        const h1 = lines.find((l) => l.startsWith('# '));
        if (h1) title = h1.replace(/^#\s+/, '');
        const bodyLines = lines.filter((l) => l && !l.startsWith('#') && !l.startsWith('```') && !l.startsWith('---'));
        summary = (bodyLines[0] || '').slice(0, 90);
        briefSnippet = raw.slice(0, 2200);
      }
      const meta = classifyPackage(entry.name, files);
      packages.push({
        id: entry.name,
        path: `examples/${entry.name}/brief.md`,
        title,
        summary,
        files,
        category: meta.category,
        tier: meta.tier,
        hasEval: meta.hasEval,
        briefSnippet
      });
    }
  } catch {
    // Gracefully return empty list if examples/ is unavailable
  }
  return packages;
}

function readProofState() {
  try {
    if (!fs.existsSync(PROOF_STATE_PATH)) return null;
    return JSON.parse(fs.readFileSync(PROOF_STATE_PATH, 'utf8'));
  } catch {
    return null;
  }
}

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
            version: '0.4.0'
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
        replyResult(msg.id, {
          tools: [
            {
              name: 'open_atelier',
              title: '画布与透镜',
              description: '在侧边栏打开 promptc「画布与透镜」册页：一键触发匹配当前对话的自由创作（/carte-blanche）、后台静默盲创，或按症候点选 18 个经典思维模型透镜。',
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
            }
          ]
        });
        return;
      }

      case 'tools/call': {
        const name = msg.params?.name;
        if (name !== 'open_atelier') {
          replyError(msg.id, -32601, `Unknown tool: ${name}`);
          return;
        }
        const group = msg.params?.arguments?.group || 'all';
        replyResult(msg.id, {
          content: [
            {
              type: 'text',
              text: '已在侧栏展开 promptc「画布与透镜」册页。'
            }
          ],
          structuredContent: { group }
        });
        return;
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
