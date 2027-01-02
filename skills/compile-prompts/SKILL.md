---
name: compile-prompts
description: Compile a rough intent, an old prompt, or a failure record into an iterable prompt package (lean brief, full system prompt, contract, eval cases, rubric, changelog), then iterate one failure mode at a time against evals with human approval. Use when the user wants a prompt turned into a complete reusable set, wants prompt versions compared, or asks to optimize a prompt with tests rather than vibes.
---

# Compile Prompts

Design source: [docs/design.md](../../docs/design.md), method notes
[docs/how-to-write-prompts.md](../../docs/how-to-write-prompts.md).

Prompt packages live under the plugin root `examples/` (relative to this file:
`../../examples/<id>/`). Read one via the `promptc_brief` / `promptc_read` MCP tools
or directly from `../../examples/<id>/brief.md`; do not search the filesystem for it.

## Inputs

Collect what exists, do not block on all of it: one-line intent, old prompt,
failure records (wrong output, screenshot, user correction), reference material,
target carrier (local agent, Antigravity, image model, an LLM, a Muse skill).
Verify a named reference is the original work, not an imitation; say so plainly
when it is not, and stop rather than let the executor guess the standard from a name.

## Output package

Write a directory, not a single paragraph:

- brief.md — lean, paste-ready. One goal, one reference, few hard constraints,
  exploration room left open. This is the default deliverable the user actually uses.
- system.md — full structured version: role / policy / guidelines / tone / data
  separated; state both sides of every trade-off; no long ban lists.
- contract.md — variables, tool schema, output contract. Where capability is
  missing, name the tool to give; never fix a capability gap with louder instructions.
- evals.yaml — control / edge / boundary cases, plus held-out cases that never
  join tuning and only run at finalization.
- rubric.md — hard constraints (violation = fail) split from soft constraints
  (bonus). Subjective work gets sensation and acceptance criteria, not fixed
  numbers; an unavoidable number is labelled a starting reference, do not copy.
- CHANGELOG.md — v0, v1, v2... Each entry: what changed, why, which failure
  added which patch, eval score movement. No patch without a recorded reason.

## Design and feel packages

For design, aesthetic and other feel-based briefs, keep the package small and
lead with the look, not the process:

- brief.md is the deliverable: one goal, one reference, few hard constraints.
- Do not force structure hygiene, structured outputs or generate-evaluate-repair
  loops onto feel tasks; constraints stacked high kill the feel (see the
  适用边界 note in docs/how-to-write-prompts.md).
- Reference cards carry 气质一句话 + 学什么 / 不学什么 / 映射一句决定, plus only
  the hooks that actually do work (composition, colour proportion, type role,
  texture/art style, motion); skip layers that are not doing work.
- Worked example: examples/designnokoto-reference/.

## Iteration loop

1. Run evals first, several trials per case; a single run proves nothing.
2. Classify each failure: messy structure / stale patch / missing tool /
   one-sided trade-off / wrong or missing reference / vague goal. Cluster repeated
   user corrections into one recurring failure mode; turn a one-off slip into an
   eval case rather than new standing instructions.
3. Propose one diff for one failure mode, smallest change, with the reason
   and which eval cases it should move. Shift mechanical rules left into types,
   lint, or tests first; keep only irreducible judgment in prompt text.
4. Human approves before merging a version. Never auto-apply, never auto-publish.
5. Regression: rerun the full set; report regressions in the same breath as wins.

## Rules learned the hard way

- A patch appended as a footnote but not merged into the main template is a
  stale-patch failure waiting to happen. Merge corrections into the template
  itself and delete the contradiction they replace.
- Settled variants are specimens: improvements sit beside them under their own
  name, never overwrite the specimen.
- Feel and aesthetics are accepted by the user's hands, screenshots and
  recordings, not by exhaustive checklists. Automated checks only where a
  logic error would be silent or costly, with that risk named.
- No secrets in a prompt package: tokens, cookies and account data stay out,
  variables use placeholders.
- Keep English terms with Chinese glosses so the user can match English sources.
- Prompt text must earn its context window: before keeping or expanding a heavy
  instruction section on logic/code packages, run a small ablation on existing evals
  plus held-out (full brief vs trimmed brief vs no-pack baseline, several trials)
  and drop text that adds nothing. Never force this loop onto feel/aesthetic packs.
