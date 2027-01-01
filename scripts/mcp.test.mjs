// promptc MCP 壳的工具回归测试（零依赖，node --test）。
// WorkBuddy 等不支持 MCP Apps 的宿主靠 promptc_list / promptc_brief / promptc_read
// 直接拿包数据，这里锁住它们的返回形状与安全边界。

import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import path from 'node:path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SERVER = path.join(__dirname, '..', 'mcp', 'server.mjs');
const EXAMPLES = path.join(__dirname, '..', 'examples');

function callAll(requests) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [SERVER], { stdio: ['pipe', 'pipe', 'pipe'] });
    let buffer = '';
    const replies = new Map();
    let stderr = '';
    const timer = setTimeout(() => {
      child.kill();
      reject(new Error(`MCP server timeout; got ${replies.size}/${requests.length}; stderr: ${stderr}`));
    }, 5000);
    child.stderr.on('data', (d) => { stderr += d.toString(); });
    child.stdout.on('data', (d) => {
      buffer += d.toString();
      let idx;
      while ((idx = buffer.indexOf('\n')) >= 0) {
        const line = buffer.slice(0, idx).trim();
        buffer = buffer.slice(idx + 1);
        if (!line) continue;
        try {
          const msg = JSON.parse(line);
          if (msg.id !== undefined) replies.set(msg.id, msg);
        } catch {
          // ignore malformed line
        }
        if (replies.size === requests.length) {
          clearTimeout(timer);
          child.kill();
          resolve(replies);
        }
      }
    });
    child.on('error', (err) => { clearTimeout(timer); reject(err); });
    for (const m of requests) child.stdin.write(JSON.stringify(m) + '\n');
  });
}

test('tools/list 暴露 open_atelier 与三个纯文本工具', async () => {
  const replies = await callAll([{ jsonrpc: '2.0', id: 1, method: 'tools/list' }]);
  const names = replies.get(1).result.tools.map((t) => t.name);
  for (const want of ['open_atelier', 'promptc_list', 'promptc_brief', 'promptc_read']) {
    assert.ok(names.includes(want), `缺少工具 ${want}`);
  }
});

test('promptc_brief 返回 brief.md 原文', async () => {
  const want = fs.readFileSync(path.join(EXAMPLES, 'refactor-safe', 'brief.md'), 'utf8').replace(/\r\n/g, '\n');
  const replies = await callAll([
    { jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'promptc_brief', arguments: { id: 'refactor-safe' } } }
  ]);
  const result = replies.get(1).result;
  assert.equal(result.isError, undefined);
  assert.equal(result.content[0].text, want);
  assert.equal(result.structuredContent.path, 'examples/refactor-safe/brief.md');
});

test('promptc_list 列出全部包', async () => {
  const dirs = fs.readdirSync(EXAMPLES, { withFileTypes: true }).filter((e) => e.isDirectory());
  const replies = await callAll([
    { jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'promptc_list', arguments: {} } }
  ]);
  const result = replies.get(1).result;
  assert.equal(result.structuredContent.packages.length, dirs.length);
  assert.ok(result.structuredContent.packages.some((p) => p.id === 'bug-minimal'));
  assert.ok(result.content[0].text.includes('bug-minimal'));
});

test('promptc_brief 未知包返回 isError 并列出可用包', async () => {
  const replies = await callAll([
    { jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'promptc_brief', arguments: { id: 'no-such-pkg' } } }
  ]);
  const result = replies.get(1).result;
  assert.equal(result.isError, true);
  assert.match(result.content[0].text, /未知提示词包/);
  assert.match(result.content[0].text, /bug-minimal/);
});

test('promptc_read 读单文件，拒绝越界文件名', async () => {
  const replies = await callAll([
    { jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'promptc_read', arguments: { id: 'bug-minimal', file: 'rubric.md' } } },
    { jsonrpc: '2.0', id: 2, method: 'tools/call', params: { name: 'promptc_read', arguments: { id: 'bug-minimal', file: '../lib/packages.mjs' } } },
    { jsonrpc: '2.0', id: 3, method: 'tools/call', params: { name: 'promptc_read', arguments: { id: 'bug-minimal' } } }
  ]);
  assert.ok(replies.get(1).result.content[0].text.includes('rubric'));
  assert.equal(replies.get(2).result.isError, true);
  assert.deepEqual(replies.get(3).result.structuredContent.files, ['brief.md', 'rubric.md']);
});
