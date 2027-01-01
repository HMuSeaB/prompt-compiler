# Lauren Tan @poteto 的 41 条提示词

来源：@0xGently 2026-12-31 推文，四张图整理
https://x.com/0xGently/status/2138627233346363631
收藏于 2027-01-01。状态：待深扒，考试后再看。
原图以省略号截断的条目照录并保留省略号，不补写。

引用的第 42 条（@poteto 新试的）：
do you have high conviction in your recommendations?
would you be willing to risk your life for these decisions?
本仓库已有 conviction-check 包对应这条。

## 原文转录

01. restate in your own words what you think my goals are and what the
    problem i'm trying to solve is
02. make this 100x faster / delete half the codebase without breaking
    anything / turn every bug we've ever fixed into a property test /
    find all implicit invariants, formally prove them or find counterexamples
03. I want a deeper version of this task, not a bigger one. Before
    rewriting it, do four things: ...
04. list the 10 most common ways people design [X] and ignore all of them.
    Build 5 rough throwaway prototypes as far from those defaults and from
    each other as possible, behind one switcher, so I can mine the weird
    ones and refine what works.
05. Help me figure out what I haven't told you about this process yet. Ask
    me questions about how I make decisions, where I get my information,
    how I check the work, and when you should ask me for help. Ask one
    question at a time, then walk me through a few examples so I can give
    you feedback before we automate this.
06. Restate your last message. Stop using jargon and speak coherently.
    State it more simply and concisely, like one human talking to another.
07. Audit all unstructured agent-facing text in this repo (AGENTS.md,
    skills, cursor rules, architecture/spec markdown docs) and replace as
    much of it as possible with executable code, types, lints, and tests.
    Then prove empirically what text actually earns its context window...
08. be empirical / prove empirically
09. shift left
10. i lack the vocabulary to describe what i want
11. Teach the operator the expert words for what they are building. Start
    from their own files, code and description, not a summary...
12. Verify every output by checking the real thing directly: run the
    feature, read the actual value, inspect the diff. Proxies (file mtimes,
    self-reports, cached output, "it compiles") do not count. When a check
    fails, suspect the observation method before the system...
13. Hi, I'd like you to be responsible for a goal, but I'm not sure how to
    best describe it. Can you ask me some questions and interview me until
    we have a goal that I'm happy with?
14. This is how I usually do this goal myself: <process> I want you to
    think about how you can take this over completely from me. Before you
    begin, restate what you think my goal and process is in simple English
    so I can give you feedback and confirm it. I don't want you to start
    executing on this yet, let's focus on getting the process planned first.
15. Hi, this is the goal I want you to be responsible for: <goal>. Pick out
    a name and picture for yourself based on it.
16. Review our process against my original goal, and if you see a way to
    make it better or more efficient, let me know.
17. /reflect that took way too long. capture what we learned so the next
    run doesn't repeat it.
18. Review the conversation and persist learnings: to brain/, to skill
    files, or as structural enforcement.
19. Mine conversation history for brain-worthy knowledge that was never
    captured.
20. Quality bar: A note earns its place by being high-signal (Claude would
    reliably get this wrong without it), high-frequency (comes up in most
    sessions or most tasks of a type), or high-impact (getting it wrong
    causes significant damage or wasted work). Everything else is noise.
21. In your reply, name each principle that shaped a decision and the
    specific choice it changed.
22. When two or more fixes that share one premise have failed the same
    gate, suspect the premise, not the fixes...
23. /poteto-mode im going to bed. migrate every caller to the new parser
    in a fresh worktree off <base>. done means zero old callers, all parser
    fixtures pass, old api deleted. keep a decision log. don't ask me
    before committing. /loop until done. if you're truly stuck after a few
    hours, stop and write up why.
24. /bro catch me up on everything since my last message, and if there are
    any action items for me give me enough context (exec summary) to make
    a call
25. /poteto-mode build <description of feature, any useful context>. use
    /control-app to verify your changes and show me a video and
    screenshots as proof
26. 1. look through my slack/chat messages and code review comments where
    i've given feedback on PRs, code, architecture ...
27. /poteto-mode create a new Project agent to refactor and rearchitect my
    repo so that our architecture is more agent friendly...
28. /poteto-mode read this thread. restate the underlying issue in your own
    words, in plain english. don't change any code yet.
29. /poteto-mode investigate why background jobs time out every few hours.
    give me what we know, what data you used, and your best hypotheses.
    don't change any code yet.
30. /teach me how this PR changes retries. convince me it fixes the cause
    and not the symptom.
31. create a project agent that uses /poteto-mode to spawn a /swarm to use
    /no-comments and identify useless code comments we can prune in my
    repo. come back with a high level plan of which of these workarounds
    would be best solved by refactoring and which we can straight up delete
32. use /create-formal-verification-skill to model these state machines,
    one skill per subsystem. and use /statechart to visualize my most
    important user flows
33. /poteto-mode run the eval playbook on this skill change. same task for
    both variants, candidates stay blind.
34. /poteto-mode create a skill that does <xyz> and eval it
35. use subtract before you add. delete the obsolete adapters first, then
    design what's left.
36. Edit text to remove AI patterns. Scan for the patterns below, then
    rewrite. Preserve meaning and match the intended tone.
37. read this full thread and suggest ideas for my work and personal life
    you can help me with
38. whenever i get an email from client X, automatically summarize and add
    their feedback and suggestions to my notion doc
39. check our issue tracker every morning for new bugs
40. hi, look out for interesting things people are doing with Grok Bot on X
    and slack me a daily digest at 9am. if there's anything relevant, pick
    the coolest ideas and suggest how I can use it to improve my workflow
41. make me an engineer bot that uses cloud agents and pstack for coding
    work. it should make a project to group together related tasks

## 与本仓库已有的重合

- 01、14、28 restate：agent-vocabulary.md 已收，用法先复述验证。
- 08 empirical、09 shift left：词汇表和 shift-left.md 已收。
- 10、11 vocabulary：词汇表和项目版速查已做。
- 第 42 条 conviction：conviction-check 包已做。
- 33、34 eval：本仓库 eval 先行的方法底座同源。

## 新的、值得考后深扒的

- 04 反默认原型：先列 10 种最常见做法并全部避开，做 5 个粗糙
  一次性原型挂一个切换器，挖怪的那个再精修。对 design-vault
  控件和游戏玩法都适用。
- 05 流程访谈：自动化之前先问清决策方式、信息来源、验收方式、
  什么时候该求助，一次一问，拿例子过一遍再自动。
- 07 文本审计：把 AGENTS.md、skills 等非结构化文本尽量换成
  可执行代码、类型、lint、测试，再实证哪段文本配占上下文。
- 12 实物验证：跑功能、读真值、看 diff，代理指标不算；
  检查失败先怀疑观测方法。对应复刻实操验收的教训。
- 20 记忆质量门槛：笔记要高信号、高频或高影响，否则是噪声。
  对照 MEMORY.md 的维护标准。
- 22 怀疑前提：共享同一前提的修复两次过不了同一道门，
  怀疑前提而不是修复本身。
- 25 视频加截图作证：交付附实操证据，不附自述。
- 35 先减后加：先删过时适配层，再设计剩下的。

深扒时只提取能进 brief 的机制，先 restate 验证，再决定收不收。
相关收藏见 docs/poteto-repos.md。
