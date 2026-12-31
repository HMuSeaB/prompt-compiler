// promptc brief 子命令的回归测试（零依赖，node --test）。
// brief 是纯文本 harness 的入口：stdout 必须只有 brief.md 原文，不带任何装饰。

import test from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import path from 'node:path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CLI = path.join(__dirname, 'promptc.mjs');
const BRIEF = path.join(__dirname, '..', 'examples', 'bug-minimal', 'brief.md');

function run(args) {
  return new Promise((resolve) => {
    execFile(process.execPath, [CLI, ...args], { encoding: 'utf8' }, (err, stdout, stderr) => {
      resolve({ code: err ? (typeof err.code === 'number' ? err.code : 1) : 0, stdout, stderr });
    });
  });
}

test('brief <id> 的 stdout 等于 brief.md 原文', async () => {
  const want = fs.readFileSync(BRIEF, 'utf8').replace(/\r\n/g, '\n');
  const { code, stdout, stderr } = await run(['brief', 'bug-minimal']);
  assert.equal(code, 0, stderr);
  assert.equal(stdout, want);
  assert.ok(stdout.startsWith('# '), '输出应以一级标题开头，不带横幅');
});

test('brief 缺参数：退出码 1，stdout 为空，stderr 给用法', async () => {
  const { code, stdout, stderr } = await run(['brief']);
  assert.equal(code, 1);
  assert.equal(stdout, '');
  assert.match(stderr, /用法/);
});

test('brief 未知包：退出码 1，stdout 为空，stderr 列可用包', async () => {
  const { code, stdout, stderr } = await run(['brief', 'no-such-pkg']);
  assert.equal(code, 1);
  assert.equal(stdout, '');
  assert.match(stderr, /未知提示词包/);
  assert.match(stderr, /bug-minimal/);
});

test('brief 忽略选项，只认第一个位置参数', async () => {
  const want = fs.readFileSync(BRIEF, 'utf8').replace(/\r\n/g, '\n');
  const { code, stdout } = await run(['brief', '--some-flag', 'bug-minimal']);
  assert.equal(code, 0);
  assert.equal(stdout, want);
});
