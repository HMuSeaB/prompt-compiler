---
name: thinking-models
description: Context-adaptive mental model lens ("18 个切换思考模式的经典思维模型"). Triggered via /thinking-models with zero extra words needed (or an optional model name): automatically diagnoses the current conversation's bottleneck or blind spot, picks the sharpest 1-2 mental models (First Principles, Occam's Razor, Chesterton's Fence, Inversion, Goodhart's Law, Devil's Advocate, etc.), and applies them directly to the active problem.
---

# Thinking Models — Context-Adaptive Cognitive Lens

Source package: [examples/thinking-models/brief.md](../../examples/thinking-models/brief.md), acceptance rules: [examples/thinking-models/rubric.md](../../examples/thinking-models/rubric.md).
(Relative to this file, packages are at `../../examples/<id>/`; read via the `promptc_brief` MCP tool or directly — do not search the filesystem.)

## How to run

1. **If the user names a lens** (e.g. `/thinking-models 逆向`, `/thinking-models 剃刀`, `/thinking-models Chesterton`):
   - Apply that exact mental model (or paired combo) to the current conversation.
2. **If invoked with NO arguments (`/thinking-models`)**:
   - Read the current conversation's active plan, code diff, bug investigation, or debate, diagnose where it is most vulnerable, and pick **at most 1 model or 1 two-model pair**:
     - Over-engineering, wrapper bloat, sprawling architecture -> **First Principles + Occam's Razor** (or **Ablation Study** to test removing parts)
     - About to delete/refactor unfamiliar legacy code or rules -> **Chesterton's Fence**
     - Pre-launch plan that feels suspiciously smooth -> **Inversion + Second-Order Thinking**
     - Echo-chamber agreement, unchallenged assumptions -> **Devil's Advocate + Falsifiability**
     - Optimizing test scores / benchmarks / proxy metrics at the expense of real quality -> **Goodhart's Law**
     - Unclear priority or tuning non-bottlenecks -> **Theory of Constraints** or **Pareto Principle (80/20)**
     - Big upfront build on an unverified bet -> **Minimum Viable Experiment + Bayesian Updating**
     - Heavy jargon hiding fuzzy logic -> **Feynman Technique**
     - Tangled problem space or wall-of-text output -> **MECE + Pyramid Principle**
     - Stuck on one debugging path -> **Cross-Validation**
     - Post-task wrap-up after fixing a hard bug or pitfall -> **Compounding**

## Hard execution guardrails

- **Never lecture definitions**: Do not explain what Occam's Razor, Goodhart's Law, or First Principles means. Open with one short line naming the chosen lens and the exact tension it targets, then cut straight into the work.
- **Bind to concrete objects**: Name the actual files, functions, design choices, or assumptions in the current conversation. Generic truisms are a failure.
- **End with a concrete move**: Conclude with the specific cut, diff, counter-experiment, or decision reversal that follows from the analysis.
