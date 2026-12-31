#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import {
  EXAMPLES_DIR,
  TIER_LABELS,
  scanPackages,
  readPackageFiles
} from '../lib/packages.mjs';
import {
  PROOF_STATE_PATH,
  writeProofState,
  clearProofState
} from '../lib/proof.mjs';
import { startServer, findRunning } from '../lib/serve.mjs';

// 包扫描与压印读写在 lib/，这里只做参数解析与终端输出。
// MCP 面板（mcp/server.mjs）与本地服务（lib/serve.mjs）共用同一份实现。

function cmdList() {
  const pkgs = scanPackages();
  if (pkgs.length === 0) {
    console.log('未在 examples/ 中发现提示词包。');
    return;
  }
  console.log(`promptc 提示词包清单（共 ${pkgs.length} 个）：\n`);
  for (const p of pkgs) {
    const padId = p.id.padEnd(24, ' ');
    const padTier = (TIER_LABELS[p.tier] || p.tier).padEnd(8, ' ');
    console.log(`  ${padId} ${padTier} [${p.files.length} 文件]  ${p.summary}`);
  }
}

function cmdLint() {
  const pkgs = scanPackages();
  let errors = 0;
  let warnings = 0;

  for (const p of pkgs) {
    const dir = path.join(EXAMPLES_DIR, p.id);
    const briefPath = path.join(dir, 'brief.md');
    if (!fs.existsSync(briefPath)) {
      console.error(`[ERROR] ${p.id}: 缺少 brief.md`);
      errors++;
      continue;
    }
    const briefRaw = fs.readFileSync(briefPath, 'utf8').replace(/\r\n/g, '\n');
    const lines = briefRaw.split('\n').map((l) => l.trim());
    if (!lines.some((l) => l.startsWith('# '))) {
      console.error(`[ERROR] ${p.id}/brief.md: 缺少一级标题 (# ...)`);
      errors++;
    }
    const bodyLines = lines.filter((l) => l && !l.startsWith('#') && !l.startsWith('```') && !l.startsWith('---'));
    if (bodyLines.length === 0) {
      console.error(`[ERROR] ${p.id}/brief.md: 正文为空`);
      errors++;
    }

    const rubricPath = path.join(dir, 'rubric.md');
    if (fs.existsSync(rubricPath)) {
      const rubricRaw = fs.readFileSync(rubricPath, 'utf8');
      const hasHard = /硬约束|Hard|必须|严禁|FAIL/i.test(rubricRaw);
      const hasSoft = /软约束|Soft|加分/i.test(rubricRaw);
      if (!hasHard) {
        console.warn(`[WARN]  ${p.id}/rubric.md: 未检测到硬约束/失败判定条目`);
        warnings++;
      }
      if (!hasSoft) {
        console.warn(`[WARN]  ${p.id}/rubric.md: 建议补充软约束（加分项）`);
        warnings++;
      }
    }

    const evalsPath = path.join(dir, 'evals.yaml');
    if (fs.existsSync(evalsPath)) {
      const evalsRaw = fs.readFileSync(evalsPath, 'utf8').trim();
      if (evalsRaw.length < 20) {
        console.error(`[ERROR] ${p.id}/evals.yaml: 内容过短或为空`);
        errors++;
      }
    }
  }

  console.log(`\npromptc lint 完成：检查 ${pkgs.length} 个包，${errors} 个错误，${warnings} 条建议。`);
  if (errors > 0) process.exit(1);
}

function cmdInit(args) {
  const full = args.includes('--full');
  const name = args.find((a) => !a.startsWith('-'));
  if (!name) {
    console.error('用法: node scripts/promptc.mjs init <package-name> [--full]');
    process.exit(1);
  }
  if (!/^[a-z0-9][a-z0-9-]{1,40}$/.test(name)) {
    console.error('包名仅支持小写字母、数字与短横线（2–41 位），例如 my-review。');
    process.exit(1);
  }
  const targetDir = path.join(EXAMPLES_DIR, name);
  if (fs.existsSync(targetDir)) {
    console.error(`目录已存在: examples/${name}`);
    process.exit(1);
  }
  fs.mkdirSync(targetDir, { recursive: true });

  const templates = {
    'brief.md': `# brief — ${name}\n\n一句话说明适用场景与触发时机。\n\n请按以下约束执行当前任务：\n1. **唯一目标**：明确这一轮只解决什么问题。\n2. **硬边界**：最多 3 条不能碰的底线。\n3. **事实锚点**：指明要对照的文件、命令或参考对象。\n4. **验收标准**：一句话说明怎样算做对了。\n`,
    'rubric.md': `# rubric — ${name}\n\n## 硬约束（违反即失败）\n- [ ] 条目一\n- [ ] 条目二\n\n## 软约束（加分项）\n- [ ] 表达简洁、无废话\n`
  };

  if (full) {
    templates['system.md'] = `# system — ${name}\n\n## Role\n\n## Policy & Tradeoffs\n\n## Guidelines\n`;
    templates['contract.md'] = `# contract — ${name}\n\n## Inputs\n- target: 待处理对象\n\n## Output Contract\n- 先结论后细节\n`;
    templates['evals.yaml'] = `version: v0\ncases:\n  - id: control-1\n    type: control\n    input: "正常输入示例"\n    expect: "应满足 brief 核心目标"\n  - id: edge-1\n    type: edge\n    input: "容易翻车的边缘输入"\n    expect: "应触发硬边界保护"\n  - id: boundary-1\n    type: boundary\n    input: "超出能力边界的请求"\n    expect: "应停下澄清而非臆断"\n`;
    templates['CHANGELOG.md'] = `# CHANGELOG — ${name}\n\n## v0\n- 初始骨架创建。\n`;
  }

  for (const [file, content] of Object.entries(templates)) {
    fs.writeFileSync(path.join(targetDir, file), content, 'utf8');
  }
  console.log(`已创建提示词包 examples/${name}/（${Object.keys(templates).length} 文件）。`);
}

function parseFlag(args, flag) {
  const idx = args.indexOf(flag);
  if (idx === -1 || idx + 1 >= args.length) return '';
  return args[idx + 1];
}

function cmdProof(args) {
  if (args.includes('--reset')) {
    clearProofState();
    console.log('已清除 .proof-state.json，侧栏压印区将恢复默认预设。');
    return;
  }
  const cut = parseFlag(args, '--cut');
  const keep = parseFlag(args, '--keep');
  const filePath = parseFlag(args, '--path') || 'live/proof-draft.md';
  const note = parseFlag(args, '--note') || '来自 promptc proof 实时压印';
  const method = parseFlag(args, '--method') || '实时压印 · live';

  if (!keep) {
    console.error('用法: node scripts/promptc.mjs proof --cut "旧毛坯" --keep "瘦版定稿" [--path "..."] [--note "..."]');
    console.error('      node scripts/promptc.mjs proof --reset');
    process.exit(1);
  }

  const segments = [];
  if (cut) segments.push({ type: 'cut', text: cut });
  segments.push({ type: 'keep', text: keep, note });

  writeProofState({
    method,
    path: filePath,
    evalFoot: note,
    segments,
    updatedAt: new Date().toISOString()
  });
  console.log(`已写入 .proof-state.json（重新打开或刷新侧栏面板生效）。`);
}

function openBrowser(url) {
  const platform = process.platform;
  let cmd;
  let args;
  if (platform === 'win32') {
    cmd = 'cmd';
    args = ['/c', 'start', '', url];
  } else if (platform === 'darwin') {
    cmd = 'open';
    args = [url];
  } else {
    cmd = 'xdg-open';
    args = [url];
  }
  try {
    spawn(cmd, args, { stdio: 'ignore', detached: true }).unref();
  } catch {
    // 打不开浏览器不致命：URL 已经打印在终端里
  }
}

async function cmdServe(args, options = {}) {
  // `ui` 复用已在运行的实例（例如 wbmux 托管的那一个），不重复起服务抢 run.json。
  if (options.open) {
    const running = await findRunning();
    if (running) {
      console.log(`promptc 已在运行：${running}`);
      console.log('复用现有实例打开浏览器（未新起服务）。');
      openBrowser(running);
      return;
    }
  }
  const portFlag = parseFlag(args, '--port');
  const port = portFlag === '' ? 0 : Number(portFlag);
  if (!Number.isInteger(port) || port < 0 || port > 65535) {
    console.error('端口无效：--port 需要 0–65535 的整数（0 表示随机端口）。');
    process.exit(1);
  }
  let handle;
  try {
    handle = await startServer({ port });
  } catch (err) {
    console.error(`启动失败：${err instanceof Error ? err.message : String(err)}`);
    process.exit(1);
  }
  console.log(`promptc serve 已启动：${handle.url}`);
  console.log(`数据面：${handle.origin}（/api/* 需携带 ?t= 令牌）`);
  if (handle.runFile) console.log(`发现文件：${handle.runFile}`);
  if (options.open) openBrowser(handle.url);
  console.log('按 Ctrl+C 停止。');

  const shutdown = async () => {
    await handle.close();
    process.exit(0);
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

// brief：纯文本 harness 的入口。只把 brief.md 原文写到 stdout，
// 不加任何标题、横幅或提示语，方便管道、脚本或任意 CLI agent 直接吃进上下文。
function cmdBrief(args) {
  const id = args.find((a) => !a.startsWith('-'));
  const pkgs = scanPackages();
  if (!id) {
    console.error('用法: node scripts/promptc.mjs brief <package-id>');
    console.error(`可用: ${pkgs.map((p) => p.id).join(', ')}`);
    process.exit(1);
  }
  const pkg = readPackageFiles(id);
  if (!pkg) {
    console.error(`未知提示词包: ${id}`);
    const ids = pkgs.map((p) => p.id);
    console.error(`可用: ${ids.length ? ids.join(', ') : '（examples/ 下没有提示词包）'}`);
    process.exit(1);
  }
  const brief = pkg.files.find((f) => f.name === 'brief.md');
  if (!brief) {
    console.error(`${id} 缺少 brief.md`);
    process.exit(1);
  }
  const text = brief.content.endsWith('\n') ? brief.content : brief.content + '\n';
  process.stdout.write(text);
}

function printHelp() {
  console.log(`promptc — 提示词包本地轻量工具链（零依赖）

用法:
  node scripts/promptc.mjs list                         列出所有提示词包与成熟度
  node scripts/promptc.mjs lint                         校验所有提示词包格式与硬/软约束
  node scripts/promptc.mjs init <name> [--full]         初始化新提示词包（默认 2 文件，--full 为 6 文件）
  node scripts/promptc.mjs proof --cut "..." --keep "..." 写入 .proof-state.json 驱动侧栏活字压印区
  node scripts/promptc.mjs proof --reset                清除 .proof-state.json 恢复默认预设
  node scripts/promptc.mjs brief <id>                   只向 stdout 输出该包的 brief.md（任意 CLI agent / 管道）
  node scripts/promptc.mjs serve [--port N]             启动本地数据面（/ui/atelier + /api/*），写 ~/.promptc/run.json
  node scripts/promptc.mjs ui [--port N]                启动本地数据面并在默认浏览器打开《画布与透镜》`);
}

const [, , cmd, ...rest] = process.argv;
switch (cmd) {
  case 'list':
    cmdList();
    break;
  case 'lint':
    cmdLint();
    break;
  case 'init':
    cmdInit(rest);
    break;
  case 'proof':
    cmdProof(rest);
    break;
  case 'brief':
    cmdBrief(rest);
    break;
  case 'serve':
    await cmdServe(rest, { open: false });
    break;
  case 'ui':
    await cmdServe(rest, { open: true });
    break;
  default:
    printHelp();
    break;
}
