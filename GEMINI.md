---
description: Authoring rules for DSA lessons, interactive interview-style dry runs, and single-concept GeeksforGeeks-style SVGs.
---

# Blog Authoring Rules

## 1. Interactive Interview-Style Solution Buildup & Dry Runs
- For every algorithm, lesson, and dry run, build the solution **step by step in an interactive way** — just like explaining your thought process live in front of an interviewer:
  1. Start from the brute-force or naive intuition and spot its exact bottleneck.
  2. Derive each variable, loop bound, base case, and edge guard incrementally from small examples — explaining *why* each condition is needed before showing the finished code.
  3. Walk through concrete dry runs step by step showing state transitions at each iteration/call.

## 2. Diagrams & SVGs
- Create **minimal, GeeksforGeeks-style light-canvas SVGs** (`#f8fbfa` / `#ffffff`, `Roboto Condensed` and `Roboto Mono`, no dark-mode CSS overrides).
- **One SVG = One Concept Only:** Never pack multiple unrelated concepts into one busy image; create multiple clean SVGs when a lesson covers multiple concepts.
- Always specify text fill colors explicitly in CSS classes (never mix CSS classes without `fill` and presentation `fill="..."` attributes) and validate every SVG with `[xml]`.

## 3. Markdown & Directive Formatting
- Do **not** use `$` or `$$` LaTeX math expressions in Markdown articles; use clean Unicode (`→`, `×`, `N²`, `log₂ N`) and inline code backticks instead.
- For collapsible answers, keep the question in plain text above `:::solution{title="Click to reveal answer"}` (never put `{}` inside the `title="..."` attribute).
