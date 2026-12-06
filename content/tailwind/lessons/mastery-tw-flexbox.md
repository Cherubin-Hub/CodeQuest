---
title: Challenge: App Navigation Bar
kind: mastery
xp: 25
gems: 5
---
=== theory
Build a real **App Navigation Bar** using flex alignment, gaps, `shrink-0`, and `flex-1`.
=== task
Style `<nav class="navbar">` and its sections:
1. `.navbar`: `flex`, `items-center`, `justify-between`, `gap-4`, `px-6`, `py-3`, `bg-slate-900`, `text-white`.
2. `.brand`: `flex`, `items-center`, `gap-2`, `shrink-0`, `font-bold`.
3. `.links`: `flex`, `items-center`, `gap-6`, `flex-1`, `justify-center`.
4. `.cta`: `shrink-0`, `px-4`, `py-2`, `rounded-lg`, `bg-sky-500`, `text-white`.
=== hint
Remember `justify-center` + `flex-1` on `.links` naturally centers the navigation links between `.brand` and `.cta`!
=== starter
<nav class="navbar">
  <a class="brand" href="#">CodeQuest</a>
  <div class="links">
    <a href="#">Journeys</a>
    <a href="#">Missions</a>
    <a href="#">Leaderboard</a>
  </div>
  <button class="cta">Get Started</button>
</nav>
=== solution
<nav class="navbar flex items-center justify-between gap-4 px-6 py-3 bg-slate-900 text-white">
  <a class="brand flex items-center gap-2 shrink-0 font-bold" href="#">CodeQuest</a>
  <div class="links flex items-center gap-6 flex-1 justify-center">
    <a href="#">Journeys</a>
    <a href="#">Missions</a>
    <a href="#">Leaderboard</a>
  </div>
  <button class="cta shrink-0 px-4 py-2 rounded-lg bg-sky-500 text-white">Get Started</button>
</nav>
=== tests
expr | Navbar is styled as dark flex bar with px-6 py-3 | twProp(".navbar", "display") === "flex" && twProp(".navbar", "justify-content") === "space-between" && color(twProp(".navbar", "background-color")) === "#0f172a" && twProp(".navbar", "padding-left") === "1.5rem"
expr | Links fill center with flex-1 and gap-6 | twProp(".links", "flex") === "1 1 0%" && twProp(".links", "justify-content") === "center" && twProp(".links", "gap") === "1.5rem"
expr | Brand and CTA do not shrink; CTA is rounded-lg sky-500 | twProp(".brand", "flex-shrink") === "0" && twProp(".cta", "flex-shrink") === "0" && twProp(".cta", "border-radius") === "0.5rem" && color(twProp(".cta", "background-color")) === "#0ea5e9"
