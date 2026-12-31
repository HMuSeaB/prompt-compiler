// promptc serve —— harness 无关的本地数据面。
//
// MCP App 宿主用 resources/read 注入 boot；非 MCP 宿主（wbmux 注入面板、
// 浏览器、任意能开 iframe 的壳）没有这条通道，所以这里开一个只绑 127.0.0.1
// 的小服务：同一份 atelier.html、同一份包数据、同一个压印状态。
//
// 所有 /ui 与 /api 路由都要 token（?t= 或 x-promptc-token 头）。
// 发现方式与 wbmux 一致：把地址写进 ~/.promptc/run.json。

import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { REPO_ROOT, scanPackages, readPackageFiles, isValidPackageId } from './packages.mjs';
import { readProofState, writeProofState, normalizeProofState } from './proof.mjs';

const ATELIER_PATH = path.join(REPO_ROOT, 'mcp', 'atelier.html');
const RUN_DIR = path.join(os.homedir(), '.promptc');
const RUN_FILE = path.join(RUN_DIR, 'run.json');
const MAX_BODY = 64 * 1024;
const MAX_OUTBOX = 50;

function safeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  if (ba.length !== bb.length) return false;
  return crypto.timingSafeEqual(ba, bb);
}

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Content-Length': Buffer.byteLength(body)
  });
  res.end(body);
}

function sendText(res, status, contentType, body) {
  res.writeHead(status, {
    'Content-Type': contentType,
    'Cache-Control': 'no-store',
    'Content-Length': Buffer.byteLength(body)
  });
  res.end(body);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY) {
        reject(new Error('body too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function buildHydratedHtml() {
  const html = fs.readFileSync(ATELIER_PATH, 'utf8');
  const boot = {
    packages: scanPackages(),
    liveProof: readProofState()
  };
  const safeJson = JSON.stringify(boot).replace(/</g, '\\u003c');
  const scriptTag = `<script>window.__PROMPTC_BOOT__ = ${safeJson};window.__PROMPTC_HTTP__ = true;</script>\n</head>`;
  return html.includes('</head>') ? html.replace('</head>', scriptTag) : html;
}

// 宿主投递的落点：非 MCP 宿主里页面只能走剪贴板，把投递意图记在本地
// outbox 里，宿主壳（wbmux 注入面板等）可以来 /api/dispatch 取走。
function createOutbox() {
  const items = [];
  return {
    push(entry) {
      const item = {
        id: crypto.randomBytes(6).toString('hex'),
        text: entry.text,
        label: entry.label || '',
        targetNew: Boolean(entry.targetNew),
        at: new Date().toISOString()
      };
      items.push(item);
      while (items.length > MAX_OUTBOX) items.shift();
      return item;
    },
    list() {
      return items.slice();
    }
  };
}

export function startServer(options = {}) {
  const port = Number.isInteger(options.port) && options.port >= 0 ? options.port : 0;
  const token = crypto.randomBytes(16).toString('hex');
  const outbox = createOutbox();

  const server = http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://127.0.0.1');
      const pathname = url.pathname;
      const given = url.searchParams.get('t') || req.headers['x-promptc-token'] || '';
      if (!safeEqual(given, token)) {
        sendJson(res, 403, { error: '令牌无效' });
        return;
      }

      if (pathname === '/ui/atelier') {
        if (req.method !== 'GET') return sendJson(res, 405, { error: 'method not allowed' });
        sendText(res, 200, 'text/html; charset=utf-8', buildHydratedHtml());
        return;
      }

      if (pathname === '/api/health') {
        if (req.method !== 'GET') return sendJson(res, 405, { error: 'method not allowed' });
        sendJson(res, 200, { ok: true, name: 'promptc', repoRoot: REPO_ROOT });
        return;
      }

      if (pathname === '/api/packages') {
        if (req.method !== 'GET') return sendJson(res, 405, { error: 'method not allowed' });
        sendJson(res, 200, { packages: scanPackages() });
        return;
      }

      if (pathname.startsWith('/api/packages/')) {
        if (req.method !== 'GET') return sendJson(res, 405, { error: 'method not allowed' });
        const id = decodeURIComponent(pathname.slice('/api/packages/'.length));
        if (!isValidPackageId(id)) return sendJson(res, 404, { error: '未知提示词包' });
        const pkg = readPackageFiles(id);
        if (!pkg) return sendJson(res, 404, { error: '未知提示词包' });
        sendJson(res, 200, pkg);
        return;
      }

      if (pathname === '/api/proof') {
        if (req.method === 'GET') {
          sendJson(res, 200, { state: readProofState() });
          return;
        }
        if (req.method === 'POST') {
          let parsed;
          try {
            parsed = JSON.parse(await readBody(req));
          } catch {
            return sendJson(res, 400, { error: '请求体不是合法 JSON' });
          }
          const state = normalizeProofState(parsed);
          if (!state) return sendJson(res, 400, { error: '缺少有效的 segments（cut / keep）' });
          writeProofState(state);
          sendJson(res, 200, { ok: true, state });
          return;
        }
        return sendJson(res, 405, { error: 'method not allowed' });
      }

      if (pathname === '/api/dispatch') {
        if (req.method === 'GET') {
          sendJson(res, 200, { items: outbox.list() });
          return;
        }
        if (req.method === 'POST') {
          let parsed;
          try {
            parsed = JSON.parse(await readBody(req));
          } catch {
            return sendJson(res, 400, { error: '请求体不是合法 JSON' });
          }
          const text = typeof parsed?.text === 'string' ? parsed.text.trim() : '';
          if (!text) return sendJson(res, 400, { error: '缺少 text' });
          const item = outbox.push({ text, label: parsed.label, targetNew: parsed.targetNew });
          sendJson(res, 200, { ok: true, id: item.id });
          return;
        }
        return sendJson(res, 405, { error: 'method not allowed' });
      }

      sendJson(res, 404, { error: 'not found' });
    } catch (err) {
      sendJson(res, 500, { error: err instanceof Error ? err.message : String(err) });
    }
  });

  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', () => {
      server.removeListener('error', reject);
      const addr = server.address();
      const actualPort = typeof addr === 'object' && addr ? addr.port : port;
      const origin = `http://127.0.0.1:${actualPort}`;
      const url = `${origin}/ui/atelier?t=${token}`;

      let runFile = null;
      if (options.writeRunFile !== false) {
        try {
          fs.mkdirSync(RUN_DIR, { recursive: true });
          fs.writeFileSync(RUN_FILE, JSON.stringify({
            url,
            origin,
            port: actualPort,
            token,
            pid: process.pid,
            repoRoot: REPO_ROOT,
            startedAt: new Date().toISOString()
          }, null, 2) + '\n', 'utf8');
          runFile = RUN_FILE;
        } catch {
          // 写不了 run.json 不致命：地址已经打印出来，也可以手动传 --port 与 token 访问
        }
      }

      let closed = false;
      const close = () => new Promise((res2) => {
        if (closed) return res2();
        closed = true;
        try {
          if (runFile && fs.existsSync(runFile)) {
            const cur = JSON.parse(fs.readFileSync(runFile, 'utf8'));
            if (cur.pid === process.pid) fs.unlinkSync(runFile);
          }
        } catch {}
        server.close(() => res2());
      });

      resolve({ server, port: actualPort, origin, token, url, runFile, close });
    });
  });
}

// findRunning 读运行标记并探活：本机已有活着的 promptc 数据面时返回它的
// 完整 URL（带令牌），否则返回空串。
//
// 用于 `promptc ui`：wbmux 已经托管了一个 serve（或用户手动起过一个）时，
// 直接打开现有实例，不再新起一个去抢 ~/.promptc/run.json。
// 探活规则与宿主一致：只认回环 http，`/api/health` 返回 ok + name=promptc。
export async function findRunning(runFilePath = RUN_FILE) {
  let info;
  try {
    info = JSON.parse(fs.readFileSync(runFilePath, 'utf8'));
  } catch {
    return '';
  }
  if (!info || typeof info.url !== 'string' || typeof info.origin !== 'string' || typeof info.token !== 'string') return '';
  if (!info.url || !info.origin || !info.token) return '';
  try {
    const u = new URL(info.url);
    const o = new URL(info.origin);
    const loop = (h) => h === '127.0.0.1' || h === 'localhost' || h === '[::1]' || h === '::1';
    if (u.protocol !== 'http:' || o.protocol !== 'http:' || !loop(u.hostname) || !loop(o.hostname)) return '';
  } catch {
    return '';
  }
  try {
    const res = await fetch(`${info.origin}/api/health`, {
      headers: { 'X-Promptc-Token': info.token },
      signal: AbortSignal.timeout(800)
    });
    if (!res.ok) return '';
    const body = await res.json().catch(() => null);
    if (!body || body.ok !== true || body.name !== 'promptc') return '';
  } catch {
    return '';
  }
  return info.url;
}
