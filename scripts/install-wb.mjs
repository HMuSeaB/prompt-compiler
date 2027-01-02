#!/usr/bin/env node
// WorkBuddy 安装脚本，两种模式：
//
// 1) 默认（推荐）：skill 直挂
//    把 skills/<name>/ 复制到 <WorkBuddy 配置目录>/skills/<name>/，并把 SKILL.md 里的
//    ../../examples、../../docs、../../scripts、prompt-compiler/examples 统一改写为当前仓库的
//    绝对路径（正斜杠）。改完重启 WorkBuddy 即可用 /thinking-models、/carte-blanche 等入口，
//    不依赖插件市场与 atelier MCP。
//
// 2) --marketplace：本地插件市场复制（备选）
//    把插件复制到 plugins/marketplaces/workbuddy-plugins-local/promptc/ 并写入该市场的
//    marketplace.json。注意：部分 WorkBuddy 版本（如 5.13.2 国区版）界面未暴露
//    「插件市场 → 我的 → 我创建的」安装入口，复制后无法通过 UI 完成安装。
//
// 只写 WorkBuddy 配置目录，不改本仓库；重跑即更新（覆盖复制，不删除已有文件）。
//
// 用法：node scripts/install-wb.mjs [--marketplace]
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

function toPosix(p) {
  return p.split(path.sep).join('/');
}

// 单趟替换，避免先把 ../../examples 换成绝对路径后，又被 prompt-compiler/examples 二次命中。
function rewriteSkillMd(source, repoRoot) {
  const posixRoot = toPosix(repoRoot);
  return source.replace(
    /(\.\.\/\.\.\/)?(prompt-compiler\/)?(examples|docs|scripts)\//g,
    (_match, _rel, _prefix, dir) => `${posixRoot}/${dir}/`
  );
}

function listRepoSkills() {
  const skillsRoot = path.join(REPO_ROOT, 'skills');
  if (!fs.existsSync(skillsRoot)) fail(`找不到技能目录：${skillsRoot}`);
  return fs
    .readdirSync(skillsRoot, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .filter((name) => fs.existsSync(path.join(skillsRoot, name, 'SKILL.md')))
    .sort();
}

function installSkills() {
  const names = listRepoSkills();
  if (names.length === 0) fail('skills/ 下没有找到任何包含 SKILL.md 的技能目录');

  const targetRoot = path.join(configDir(), 'skills');
  fs.mkdirSync(targetRoot, { recursive: true });

  for (const name of names) {
    const srcDir = path.join(REPO_ROOT, 'skills', name);
    const dstDir = path.join(targetRoot, name);
    fs.cpSync(srcDir, dstDir, { recursive: true, force: true });
    const mdPath = path.join(dstDir, 'SKILL.md');
    const rewritten = rewriteSkillMd(fs.readFileSync(mdPath, 'utf8'), REPO_ROOT);
    fs.writeFileSync(mdPath, rewritten, 'utf8');
    console.log(`✓ 已同步技能 ${name} -> ${dstDir}`);
  }

  console.log('');
  console.log('下一步：');
  console.log('  1. 完全退出并重启 WorkBuddy（重新扫描 ~/.workbuddy/skills）');
  console.log('  2. 输入 /thinking-models 或 /carte-blanche 直接使用；说「按 xxx 包执行」会走 promptc-packs');
  console.log('  3. wbmux「印谱」弹层里点「投递 →」会把指令复制到剪贴板，粘贴进对话框发送即可');
  console.log('  提示：以后改了仓库里的 SKILL.md 或移动了仓库目录，重跑本脚本即可同步。');
}

function isLink(p) {
  try {
    return fs.lstatSync(p).isSymbolicLink();
  } catch {
    return false;
  }
}

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function writeJsonAtomic(filePath, data) {
  const tmp = `${filePath}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2) + '\n', 'utf8');
  fs.renameSync(tmp, filePath);
}

function installMarketplace() {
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
  console.log('注意：这只是把插件放进本地市场目录，尚未在 WorkBuddy 内安装启用。');
  console.log('下一步：');
  console.log('  1. 重启 WorkBuddy（或重载插件），打开「插件市场」→ 切到「我的」tab →「我创建的」分区');
  console.log('     （若你的 WorkBuddy 版本界面没有「插件市场 / 我创建的」入口，请改用默认的 skill 直挂模式：');
  console.log('      node scripts/install-wb.mjs）');
  console.log('  2. 找到「印谱 · 提示词编译器」点「安装」');
  console.log('  3. 安装后「MCP 服务管理」里才会出现 atelier（工具 promptc_list / promptc_brief / promptc_read）');
}

if (process.argv.includes('--marketplace')) {
  installMarketplace();
} else {
  installSkills();
}
