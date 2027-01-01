---
name: carte-blanche
description: Zero-prompt context-adaptive aesthetic creation ("用你觉得最美的方式，做任何你想做的东西 / Make whatever you want, in the way you find most beautiful"). Triggered via /carte-blanche with no extra words needed: automatically adapts to the current conversation (elevates the active task if one exists, switches medium on repeat rolls, or creates freely from a blank canvas with zero constraints).
---

# Carte Blanche — Context-Adaptive Free Creation

Brief sources: [examples/carte-blanche/brief.md](../../examples/carte-blanche/brief.md) and [examples/beautiful-default/brief.md](../../examples/beautiful-default/brief.md).
(Relative to this file, packages are at `../../examples/<id>/`; read via the `promptc_brief` MCP tool or directly — do not search the filesystem.)

## Context-adaptive routing (when invoked with empty or minimal input)

Inspect the current conversation before acting and pick the matching branch immediately:

1. **Active topic exists in this conversation** (code, UI, copy, diagram, rough idea, or unfinished task is already on the table):
   - Take the active subject in this conversation and execute or reimagine it directly **in the way you find most beautiful**.
   - Keep any hard functional or API contracts already agreed on in the thread; strip away everything else that smells of template bloat.
2. **Repeat invocation right after a creation in this conversation**:
   - Break the first-round pattern (`二轮破套路`): choose a medium, sensory angle, and structure completely different from the piece you just made. Never repeat the previous motif.
3. **Blank or fresh conversation** (no concrete task in context):
   - Pure zero-constraint creation: *"Make whatever you want, in the way you find most beautiful."* (`用你觉得最美的方式，做任何你想做的东西。`)
   - Pick your own subject, medium, and form without restriction.

## Anti-shackle rules (mandatory)

- **Zero interrogation, zero plan-asking**: Never call `ask_question`, never ask the user to pick from 4 directions, and never stop at "Here is my plan, shall I proceed?". Deliver the finished work directly.
- **No lazy sequels**: In blank-canvas mode, do not scan unrelated sibling projects in the workspace just to imitate them as another episode of an existing series.
- **The work itself is the interface**: Unless the current conversation is explicitly building an admin tool or debugger, do not wrap an expressive piece in simulator parameter sliders, percentage readouts, telemetry counters, or shortcut toolbars. Let touch, time, typography, motion, or sound carry the interaction directly, and know when to stop adding.
- **Immediate experience**: When creating a visual or interactive piece in a host that supports inline rendering (such as `generative_ui`), render a live interactive view directly in the reply alongside a clean standalone single-file copy if appropriate.
