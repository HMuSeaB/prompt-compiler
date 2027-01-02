// promptc 提示词包扫描 —— 唯一实现。
//
// 之前 mcp/server.mjs 与 scripts/promptc.mjs 各写了一份 scanPackages，
// 包格式一变两处漂移。现在 MCP 面板、本地 CLI 与 promptc serve 都从这里读。

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const REPO_ROOT = path.resolve(__dirname, '..');
export const EXAMPLES_DIR = path.join(REPO_ROOT, 'examples');

export const KNOWN_PKG_FILES = [
  'brief.md',
  'system.md',
  'contract.md',
  'evals.yaml',
  'rubric.md',
  'CHANGELOG.md',
  'motion.md',
  'implement-prompt.md'
];

export const VISUAL_PKG_IDS = new Set([
  'ui-deslop',
  'cinemagraph',
  'cobalt-summer',
  'manga-cover-design',
  'rpg-status-card',
  'style-morph-strip',
  'designnokoto-reference',
  'carte-blanche',
  'beautiful-default'
]);

export const TIER_LABELS = {
  L1: 'L1 瘦包',
  L2: 'L2 含评估',
  L3: 'L3 完整包'
};

const ID_RE = /^[a-z0-9][a-z0-9-]{0,60}$/;

// 包名只允许小写字母、数字与短横线：既挡住路径穿越，也挡住大小写敏感文件系统上的歧义。
export function isValidPackageId(id) {
  return typeof id === 'string' && ID_RE.test(id);
}

export function classifyPackage(id, files) {
  const hasEval = files.includes('evals.yaml');
  const hasFull = hasEval && files.includes('system.md') && files.includes('contract.md');
  const tier = hasFull ? 'L3' : (hasEval ? 'L2' : 'L1');
  const category = VISUAL_PKG_IDS.has(id) ? 'visual' : 'daily';
  return { category, tier, hasEval };
}

// 扫描 examples/ 下所有提示词包。返回的字段就是面板与 CLI 共用的那一份，
// 不包含绝对路径（dir）—— 面板拿到的 boot 会进浏览器，不该带本机目录。
export function scanPackages() {
  const packages = [];
  let entries;
  try {
    entries = fs.readdirSync(EXAMPLES_DIR, { withFileTypes: true });
  } catch {
    return packages;
  }
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    if (!isValidPackageId(entry.name)) continue;
    const dir = path.join(EXAMPLES_DIR, entry.name);
    let files;
    try {
      files = fs.readdirSync(dir).filter((f) => KNOWN_PKG_FILES.includes(f));
    } catch {
      continue;
    }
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
  return packages.sort((a, b) => a.id.localeCompare(b.id));
}

// 读取单个包的全部已知文件正文（/api/packages/:id 与面板展开用）。
export function readPackageFiles(id) {
  if (!isValidPackageId(id)) return null;
  const dir = path.join(EXAMPLES_DIR, id);
  if (!fs.existsSync(dir) || !fs.statSync(dir).isDirectory()) return null;
  const files = [];
  for (const name of KNOWN_PKG_FILES) {
    const filePath = path.join(dir, name);
    if (!fs.existsSync(filePath)) continue;
    files.push({ name, content: fs.readFileSync(filePath, 'utf8').replace(/\r\n/g, '\n') });
  }
  if (files.length === 0) return null;
  return {
    id,
    path: `examples/${id}/brief.md`,
    files
  };
}
