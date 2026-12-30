// 压印状态（.proof-state.json）的唯一读写点。
// CLI `promptc proof`、MCP 面板启动注入、本地服务 /api/proof 都走这里。

import fs from 'node:fs';
import path from 'node:path';
import { REPO_ROOT } from './packages.mjs';

export const PROOF_STATE_PATH = path.join(REPO_ROOT, '.proof-state.json');

export function readProofState() {
  try {
    if (!fs.existsSync(PROOF_STATE_PATH)) return null;
    return JSON.parse(fs.readFileSync(PROOF_STATE_PATH, 'utf8'));
  } catch {
    return null;
  }
}

// 只接受形状正确的状态：至少一段 keep 或 cut，其余字段归一化。
export function normalizeProofState(input) {
  if (!input || typeof input !== 'object') return null;
  if (!Array.isArray(input.segments)) return null;
  const segments = input.segments
    .filter((seg) => seg && (seg.type === 'cut' || seg.type === 'keep') && typeof seg.text === 'string' && seg.text.trim())
    .map((seg) => {
      const out = { type: seg.type, text: seg.text };
      if (seg.type === 'keep' && typeof seg.note === 'string' && seg.note) out.note = seg.note;
      return out;
    });
  if (segments.length === 0) return null;
  return {
    method: typeof input.method === 'string' && input.method ? input.method : '实时压印 · live',
    path: typeof input.path === 'string' && input.path ? input.path : 'live/proof-draft.md',
    evalFoot: typeof input.evalFoot === 'string' && input.evalFoot ? input.evalFoot : '来自 promptc proof 实时压印',
    segments,
    updatedAt: new Date().toISOString()
  };
}

export function writeProofState(state) {
  fs.writeFileSync(PROOF_STATE_PATH, JSON.stringify(state, null, 2) + '\n', 'utf8');
  return state;
}

export function clearProofState() {
  if (fs.existsSync(PROOF_STATE_PATH)) fs.unlinkSync(PROOF_STATE_PATH);
}
