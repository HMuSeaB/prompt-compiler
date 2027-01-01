#!/usr/bin/env node
// 把本仓库安装为 WorkBuddy 本地插件（workbuddy-plugins-local 市场）。
//
// 做法：把插件需要的文件复制到
//   <WorkBuddy 配置目录>/plugins/marketplaces/workbuddy-plugins-local/promptc/
// 再把这个插件写进同市场的 .codebuddy-plugin/marketplace.json。
// 目录名必须是 promptc（等于 .codebuddy-plugin/plugin.json 的 name），所以不能
// 直接把 prompt-compiler 目录当插件根，也不能用会被 resolve 掉名字的链接。
//
// 只写 WorkBuddy 配置目录，不改本仓库；重跑即更新（覆盖复制，不删除已有文件）。
//
// 用法：node scripts/install-wb.mjs
//       （可用 WORKBUDDY_CONFIG_DIR 覆盖 ~/.workbuddy）

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const MARKETPLACE_NAME = 'workbuddy-plugins-local';
const MANIFEST_PATH = path.join(REPO_ROOT, '.codebuddy-plugin', 'plugin.json');
// 不随插件复制的内容：git 元数据、归档 skill、依赖目录
const SKIP_TOP = new Set(['.git', 'archive', 'node_modules']);

function fail(message) {
  console.error(`✗ ${message}`);
  process.exit(1);
}

function configDir() {
  const env = (process.env.WORKBUDDY_CONFIG_DIR || '').trim();
  return env ? path.resolve(env) : path.join(os.homedir(), '.workbuddy');
}

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function writeJsonAtomic(filePath, data) {
  const tmp = `${filePath}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2) + '\n', 'utf8');
  fs.renameSync(tmp, filePath);
}

function isLink(p) {
  try {
    return fs.lstatSync(p).isSymbolicLink();
  } catch {
    return false;
  }
}

if (!fs.existsSync(MANIFEST_PATH)) {
  fail(`找不到 WorkBuddy 插件清单：${MANIFEST_PATH}`);
}
const manifest = readJson(MANIFEST_PATH);
if (manifest.name !== 'promptc') {
  fail(`插件清单 name 应为 promptc，实际为 ${manifest.name}`);
}

const marketplaceDir = path.join(configDir(), 'plugins', 'marketplaces', MARKETPLACE_NAME);
const pluginDir = path.join(marketplaceDir, manifest.name);
const marketplaceManifest = path.join(marketplaceDir, '.codebuddy-plugin', 'marketplace.json');

fs.mkdirSync(path.join(marketplaceDir, '.codebuddy-plugin'), { recursive: true });

// 1) 复制插件文件（覆盖复制，不删除已有文件）
if (isLink(pluginDir)) {
  fail(`目标是一个链接：${pluginDir}\n  请先手动移除该链接，再重跑本脚本（插件目录需要是实体目录，名为 promptc）。`);
}
const existed = fs.existsSync(pluginDir);
fs.cpSync(REPO_ROOT, pluginDir, {
  recursive: true,
  force: true,
  filter: (src) => {
    const rel = path.relative(REPO_ROOT, src);
    if (!rel) return true;
    const top = rel.split(path.sep)[0];
    return !SKIP_TOP.has(top);
  }
});
console.log(`${existed ? '✓ 已更新' : '✓ 已安装'}插件文件：${pluginDir}`);

// 2) 写入 / 更新 marketplace.json（格式与 WorkBuddy plugin-creator 的 register_plugin.py 一致）
let market = {
  name: MARKETPLACE_NAME,
  description: `${MARKETPLACE_NAME} marketplace (auto-generated)`,
  plugins: []
};
if (fs.existsSync(marketplaceManifest)) {
  try {
    market = readJson(marketplaceManifest);
  } catch (err) {
    fail(`marketplace.json 解析失败：${marketplaceManifest}\n  ${err instanceof Error ? err.message : String(err)}`);
  }
  if (!Array.isArray(market.plugins)) market.plugins = [];
  market.name = market.name || MARKETPLACE_NAME;
}

const entry = {
  name: manifest.name,
  source: `./${manifest.name}`,
  description: manifest.description || '',
  version: manifest.version
};
const index = market.plugins.findIndex(
  (item) => item && (item.source === entry.source || item.name === entry.name)
);
if (index >= 0) {
  market.plugins[index] = { ...market.plugins[index], ...entry };
  console.log(`✓ 已更新 marketplace.json 中的 ${manifest.name}（v${manifest.version}）`);
} else {
  market.plugins.push(entry);
  console.log(`✓ 已把 ${manifest.name}（v${manifest.version}）加入 marketplace.json`);
}
writeJsonAtomic(marketplaceManifest, market);

console.log('');
console.log('下一步：');
console.log('  1. 重启 WorkBuddy（或重载插件），打开「插件市场」→ 切到「我的」tab →「我创建的」分区');
console.log('  2. 找到「印谱 · 提示词编译器」点「安装」（插件市场首页/发现页只列市场插件，不列本地创建的插件）');
console.log('  3. 安装后「MCP 服务管理」里才会出现 atelier（工具 promptc_list / promptc_brief / promptc_read）；');
console.log('     之后在对话里说「按 refactor-safe 的规范执行」即可，不需要手打仓库路径。');
