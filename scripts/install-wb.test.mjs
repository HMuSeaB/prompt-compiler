// scripts/install-wb.mjs 的回归测试（零依赖，node --test）。
// 通过临时 WORKBUDDY_CONFIG_DIR 隔离验证：默认 skill 直挂、绝对路径改写、--marketplace 市场复制。

import test from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SCRIPT = path.join(__dirname, 'install-wb.mjs');
const REPO_ROOT = path.resolve(__dirname, '..');
const REPO_POSIX = REPO_ROOT.split(path.sep).join('/');
const SKILLS = ['carte-blanche', 'compile-prompts', 'promptc-packs', 'thinking-models'];

function run(args, configDir) {
  return new Promise((resolve) => {
    execFile(
      process.execPath,
      [SCRIPT, ...args],
      { encoding: 'utf8', env: { ...process.env, WORKBUDDY_CONFIG_DIR: configDir } },
      (err, stdout, stderr) => {
        resolve({ code: err ? (typeof err.code === 'number' ? err.code : 1) : 0, stdout, stderr });
      }
    );
  });
}

test('默认模式：同步 4 个技能到 skills/ 并改写为绝对路径，不写市场目录', async (t) => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'promptc-wb-skills-'));
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));

  const { code, stdout, stderr } = await run([], tmp);
  assert.equal(code, 0, stderr);
  assert.match(stdout, /已同步技能 thinking-models/);

  for (const name of SKILLS) {
    const mdPath = path.join(tmp, 'skills', name, 'SKILL.md');
    assert.ok(fs.existsSync(mdPath), `缺少 ${mdPath}`);
    const text = fs.readFileSync(mdPath, 'utf8');
    assert.ok(!text.includes('../../'), `${name} 仍残留相对路径 ../..`);
    assert.ok(text.includes(`${REPO_POSIX}/examples/`), `${name} 缺少仓库绝对路径`);
    assert.ok(!text.includes(`${REPO_POSIX}/D:/`) && !text.includes(`${REPO_POSIX}/examples/D:/`), '路径被重复拼接');
  }
  assert.ok(!fs.existsSync(path.join(tmp, 'plugins', 'marketplaces')), '默认模式不应写市场目录');
});

test('--marketplace：保留原插件市场复制与 marketplace.json 写入', async (t) => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'promptc-wb-market-'));
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));

  const { code, stderr } = await run(['--marketplace'], tmp);
  assert.equal(code, 0, stderr);

  const pluginDir = path.join(tmp, 'plugins', 'marketplaces', 'workbuddy-plugins-local', 'promptc');
  assert.ok(fs.existsSync(path.join(pluginDir, 'mcp', 'server.mjs')));
  assert.ok(!fs.existsSync(path.join(pluginDir, '.git')));

  const market = JSON.parse(
    fs.readFileSync(
      path.join(tmp, 'plugins', 'marketplaces', 'workbuddy-plugins-local', '.codebuddy-plugin', 'marketplace.json'),
      'utf8'
    )
  );
  assert.equal(market.name, 'workbuddy-plugins-local');
  assert.ok(market.plugins.some((item) => item.name === 'promptc' && item.source === './promptc'));
});
