---
title: Grow, Shrink & flex-1
kind: theory_practice
xp: 10
---
=== theory
Control how flex children claim extra room or resist shrinking:
- `flex-1` (`flex: 1 1 0%`) makes a main panel or search input expand to fill all remaining width
- `shrink-0` (`flex-shrink: 0`) protects avatars, icons, and buttons from squishing
- `self-end` aligns one child independently on the cross axis
=== task
Update the search bar row:
1. Give `.icon` `shrink-0` so the icon keeps its square size.
2. Give `input.search` `flex-1` so it stretches across the row.
3. Give `.hint-btn` `shrink-0` and `self-end`.
=== hint
Use `flex-1` directly on `input.search` inside the `.search-row` flex container.
=== starter
<div class="search-row flex items-center gap-3">
  <span class="icon size-8">🔍</span>
  <input class="search" type="text" placeholder="Search..." />
  <button class="hint-btn">Go</button>
</div>
=== solution
<div class="search-row flex items-center gap-3">
  <span class="icon shrink-0 size-8">🔍</span>
  <input class="search flex-1" type="text" placeholder="Search..." />
  <button class="hint-btn shrink-0 self-end">Go</button>
</div>
=== tests
expr | Search input expands with flex-1 | twProp(".search", "flex") === "1 1 0%"
expr | Icon prevents shrinking and button aligns self-end | twProp(".icon", "flex-shrink") === "0" && twProp(".hint-btn", "flex-shrink") === "0" && twProp(".hint-btn", "align-self") === "flex-end"
