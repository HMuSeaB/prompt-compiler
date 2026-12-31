// promptc serve 的接口回归测试（零依赖，node --test）。
// 测试不写 ~/.promptc/run.json（writeRunFile: false），压印状态测完还原。

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { startServer, findRunning } from '../lib/serve.mjs';
import { PROOF_STATE_PATH } from '../lib/proof.mjs';
import { scanPackages } from '../lib/packages.mjs';

let handle;
let originalProof = null;

test.before(async () => {
  if (fs.existsSync(PROOF_STATE_PATH)) originalProof = fs.readFileSync(PROOF_STATE_PATH, 'utf8');
  handle = await startServer({ port: 0, writeRunFile: false });
});

test.after(async () => {
  if (originalProof === null) {
    if (fs.existsSync(PROOF_STATE_PATH)) fs.unlinkSync(PROOF_STATE_PATH);
  } else {
    fs.writeFileSync(PROOF_STATE_PATH, originalProof, 'utf8');
  }
  await handle.close();
});

test('无令牌访问一律 403', async () => {
  for (const p of ['/api/health', '/api/packages', '/api/proof', '/ui/atelier']) {
    const res = await fetch(handle.origin + p);
    assert.equal(res.status, 403, p);
  }
});

test('/api/health 与 /api/packages 带令牌可读', async () => {
  const health = await fetch(`${handle.origin}/api/health?t=${handle.token}`);
  assert.equal(health.status, 200);
  const hj = await health.json();
  assert.equal(hj.ok, true);

  const res = await fetch(`${handle.origin}/api/packages?t=${handle.token}`);
  const data = await res.json();
  assert.equal(data.packages.length, scanPackages().length);
  const ids = data.packages.map((p) => p.id);
  assert.ok(ids.includes('bug-minimal'));
  assert.ok(!('dir' in data.packages[0]), 'boot 数据不应带本机绝对路径');
});

test('/ui/atelier 注入 boot 与 HTTP 标记', async () => {
  const res = await fetch(`${handle.origin}/ui/atelier?t=${handle.token}`);
  assert.equal(res.status, 200);
  assert.match(res.headers.get('content-type'), /text\/html/);
  const html = await res.text();
  assert.ok(html.includes('window.__PROMPTC_BOOT__'));
  assert.ok(html.includes('window.__PROMPTC_HTTP__ = true'));
  assert.ok(html.includes('bug-minimal'));
});

test('/api/packages/:id 返回文件正文，非法 id 404', async () => {
  const res = await fetch(`${handle.origin}/api/packages/bug-minimal?t=${handle.token}`);
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.id, 'bug-minimal');
  const brief = data.files.find((f) => f.name === 'brief.md');
  assert.ok(brief && brief.content.length > 10);

  for (const bad of ['..%2F..%2Fetc', 'NOPE', 'no_such_pkg', '__proto__']) {
    const r = await fetch(`${handle.origin}/api/packages/${bad}?t=${handle.token}`);
    assert.equal(r.status, 404, bad);
  }
});

test('POST /api/proof 写入、GET 读回，坏请求 400', async () => {
  const body = {
    method: '实时压印 · test',
    path: 'live/test.md',
    evalFoot: 'test',
    segments: [
      { type: 'cut', text: '旧毛坯' },
      { type: 'keep', text: '瘦版定稿', note: '测试' }
    ]
  };
  const post = await fetch(`${handle.origin}/api/proof?t=${handle.token}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  assert.equal(post.status, 200);
  const pj = await post.json();
  assert.equal(pj.ok, true);
  assert.equal(pj.state.segments.length, 2);
  assert.ok(pj.state.updatedAt);

  const get = await fetch(`${handle.origin}/api/proof?t=${handle.token}`);
  const gj = await get.json();
  assert.equal(gj.state.path, 'live/test.md');
  assert.equal(gj.state.segments[1].text, '瘦版定稿');

  const bad = await fetch(`${handle.origin}/api/proof?t=${handle.token}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ segments: [] })
  });
  assert.equal(bad.status, 400);

  const notJson = await fetch(`${handle.origin}/api/proof?t=${handle.token}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: 'not json'
  });
  assert.equal(notJson.status, 400);
});

test('POST /api/dispatch 进 outbox，GET 可取走', async () => {
  const post = await fetch(`${handle.origin}/api/dispatch?t=${handle.token}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: '/carte-blanche', label: '空白试纸' })
  });
  assert.equal(post.status, 200);
  const pj = await post.json();
  assert.equal(pj.ok, true);
  assert.ok(pj.id);

  const get = await fetch(`${handle.origin}/api/dispatch?t=${handle.token}`);
  const gj = await get.json();
  assert.ok(gj.items.some((it) => it.text === '/carte-blanche' && it.label === '空白试纸'));

  const empty = await fetch(`${handle.origin}/api/dispatch?t=${handle.token}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: '   ' })
  });
  assert.equal(empty.status, 400);
});

test('未知路径 404，方法不符 405', async () => {
  const nf = await fetch(`${handle.origin}/nope?t=${handle.token}`);
  assert.equal(nf.status, 404);
  const nm = await fetch(`${handle.origin}/api/packages?t=${handle.token}`, { method: 'POST' });
  assert.equal(nm.status, 405);
});

test('findRunning 探活 run.json：活→URL；错令牌/坏文件/非回环→空', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'promptc-run-'));
  const runPath = path.join(dir, 'run.json');

  fs.writeFileSync(runPath, JSON.stringify({ url: handle.url, origin: handle.origin, token: handle.token, pid: process.pid }));
  assert.equal(await findRunning(runPath), handle.url);

  fs.writeFileSync(runPath, JSON.stringify({ url: handle.url, origin: handle.origin, token: 'wrong', pid: 1 }));
  assert.equal(await findRunning(runPath), '', '错令牌应探活失败');

  fs.writeFileSync(runPath, JSON.stringify({ url: 'http://10.0.0.9:1/ui/atelier?t=x', origin: 'http://10.0.0.9:1', token: 'x' }));
  assert.equal(await findRunning(runPath), '', '非回环地址应拒绝');

  fs.writeFileSync(runPath, '{not json');
  assert.equal(await findRunning(runPath), '', '坏 JSON 应返回空串');

  assert.equal(await findRunning(path.join(dir, 'missing.json')), '', '缺文件应返回空串');
});
