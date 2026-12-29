#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const EXAMPLES_DIR = path.join(REPO_ROOT, 'examples');
const PROOF_STATE_PATH = path.join(REPO_ROOT, '.proof-state.json');

const KNOWN_PKG_FILES = [
  'brief.md',
  'system.md',
  'contract.md',
  'evals.yaml',
  'rubric.md',
  'CHANGELOG.md',
  'motion.md',
  'implement-prompt.md'
];

function classifyTier(files) {
  const hasEvals = files.includes('evals.yaml');
  const hasSystem = files.includes('system.md') && files.includes('contract.md');
  if (hasEvals && hasSystem) return 'L3 完整包';
  if (hasEvals) return 'L2 含评估';
  return 'L1 瘦包';
}

function scanPackages() {
  if (!fs.existsSync(EXAMPLES_DIR)) return [];
  const entries = fs.readdirSync(EXAMPLES_DIR, { withFileTypes: true });
  const list = [];
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const dir = path.join(EXAMPLES_DIR, entry.name);
    const files = fs.readdirSync(dir).filter((f) => KNOWN_PKG_FILES.includes(f));
    const briefPath = path.join(dir, 'brief.md');
    let title = entry.name;
    let summary = '';
    if (fs.existsSync(briefPath)) {
      const raw = fs.readFileSync(briefPath, 'utf8').replace(/\r\n/g, '\n');
      const lines = raw.split('\n').map((l) => l.trim());
      const h1 = lines.find((l) => l.startsWith('# '));
      if (h1) title = h1.replace(/^#\s+/, '');
      const bodyLines = lines.filter((l) => l && !l.startsWith('#') && !l.startsWith('```') && !l.startsWith('---'));
      summary = (bodyLines[0] || '').slice(0, 72);
    }
    list.push({
      id: entry.name,
      dir,
      files,
      tier: classifyTier(files),
      title,
      summary
    });
  }
  return list.sort((a, b) => a.id.localeCompare(b.id));
}

function cmdList() {
  const pkgs = scanPackages();
  if (pkgs.length === 0) {
    console.log('未在 examples/ 中发现提示词包。');
    return;
  }
  console.log(`promptc 提示词包清单（共 ${pkgs.length} 个）：\n`);
  for (const p of pkgs) {
    const padId = p.id.padEnd(24, ' ');
    const padTier = p.tier.padEnd(8, ' ');
    console.log(`  ${padId} ${padTier} [${p.files.length} 文件]  ${p.summary}`);
  }
}

function cmdLint() {
  const pkgs = scanPackages();
  let errors = 0;
  let warnings = 0;

  for (const p of pkgs) {
    const briefPath = path.join(p.dir, 'brief.md');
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

    const rubricPath = path.join(p.dir, 'rubric.md');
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

    const evalsPath = path.join(p.dir, 'evals.yaml');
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
    if (fs.existsSync(PROOF_STATE_PATH)) fs.unlinkSync(PROOF_STATE_PATH);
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

  const state = {
    method,
    path: filePath,
    evalFoot: note,
    segments,
    updatedAt: new Date().toISOString()
  };
  fs.writeFileSync(PROOF_STATE_PATH, JSON.stringify(state, null, 2) + '\n', 'utf8');
  console.log(`已写入 .proof-state.json（重新打开或刷新侧栏面板生效）。`);
}

function printHelp() {
  console.log(`promptc — 提示词包本地轻量工具链（零依赖）

用法:
  node scripts/promptc.mjs list                         列出所有提示词包与成熟度
  node scripts/promptc.mjs lint                         校验所有提示词包格式与硬/软约束
  node scripts/promptc.mjs init <name> [--full]         初始化新提示词包（默认 2 文件，--full 为 6 文件）
  node scripts/promptc.mjs proof --cut "..." --keep "..." 写入 .proof-state.json 驱动侧栏活字压印区
  node scripts/promptc.mjs proof --reset                清除 .proof-state.json 恢复默认预设`);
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
  default:
    printHelp();
    break;
}
