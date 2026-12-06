---
title: Flex Direction & Wrapping
kind: theory_practice
xp: 10
---
=== theory
Turn any container into a flexbox row or column with one token:
- `flex` → `display: flex`
- `flex-col` / `flex-row` → `flex-direction: column` / `row`
- `flex-wrap` → allows items to wrap onto multiple lines when space runs out
=== task
Configure the two containers:
1. Make `.toolbar` a wrapping flex row (`flex`, `flex-row`, `flex-wrap`).
2. Make `.sidebar` a vertical flex column (`flex`, `flex-col`).
=== hint
Put `flex flex-row flex-wrap` on `.toolbar` and `flex flex-col` on `.sidebar`.
=== starter
<nav class="toolbar">
  <button>Bold</button><button>Italic</button><button>Code</button><button>Quote</button>
</nav>
<aside class="sidebar">
  <a href="#">Overview</a><a href="#">Analytics</a>
</aside>
=== solution
<nav class="toolbar flex flex-row flex-wrap">
  <button>Bold</button><button>Italic</button><button>Code</button><button>Quote</button>
</nav>
<aside class="sidebar flex flex-col">
  <a href="#">Overview</a><a href="#">Analytics</a>
</aside>
=== tests
expr | Toolbar is a wrapping flex row | twProp(".toolbar", "display") === "flex" && twProp(".toolbar", "flex-direction") === "row" && twProp(".toolbar", "flex-wrap") === "wrap"
expr | Sidebar is a flex column | twProp(".sidebar", "display") === "flex" && twProp(".sidebar", "flex-direction") === "column"
