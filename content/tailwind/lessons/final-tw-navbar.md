---
title: Challenge: Responsive App Navbar
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine sticky positioning, flex alignment, mobile-hidden links (`hidden md:flex`), hover feedback, and dark-mode utilities into a production **Responsive App Navbar**.
=== task
Style `<header class="navbar">` and its inner elements using Tailwind utilities:
1. `<header class="navbar">`: `sticky top-0 z-20 flex items-center justify-between px-6 py-3 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800`.
2. `<nav class="nav-links">`: `hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300`.
3. `<button class="upgrade-btn">`: `px-4 py-2 rounded-lg bg-sky-600 text-white font-semibold hover:bg-sky-500 focus:ring-2 transition`.
=== hint
Notice `hidden md:flex` hides `.nav-links` on narrow screens while keeping desktop spacing crisp with `gap-6`.
=== starter
<header class="navbar">
  <a class="font-bold text-slate-900 dark:text-white" href="#">CodeQuest</a>
  <nav class="nav-links">
    <a href="#">Journeys</a>
    <a href="#">Missions</a>
    <a href="#">Pricing</a>
  </nav>
  <button class="upgrade-btn">Upgrade</button>
</header>
=== solution
<header class="navbar sticky top-0 z-20 flex items-center justify-between px-6 py-3 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
  <a class="font-bold text-slate-900 dark:text-white" href="#">CodeQuest</a>
  <nav class="nav-links hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300">
    <a href="#">Journeys</a>
    <a href="#">Missions</a>
    <a href="#">Pricing</a>
  </nav>
  <button class="upgrade-btn px-4 py-2 rounded-lg bg-sky-600 text-white font-semibold hover:bg-sky-500 focus:ring-2 transition">Upgrade</button>
</header>
=== tests
expr | Navbar is sticky at top-0 z-20 with flex justify-between | twProp(".navbar", "position") === "sticky" && twProp(".navbar", "top") === "0px" && twProp(".navbar", "display") === "flex" && twProp(".navbar", "justify-content") === "space-between" && color(twProp(".navbar", "background-color", "dark")) === "#0f172a"
expr | Nav links hide on mobile and open as flex with gap-6 at md | twProp(".nav-links", "display") === "none" && twProp(".nav-links", "display", "md") === "flex" && twProp(".nav-links", "gap") === "1.5rem"
expr | Upgrade button styles sky-600 base, sky-500 hover, focus ring, and transition | color(twProp(".upgrade-btn", "background-color")) === "#0284c7" && color(twProp(".upgrade-btn", "background-color", "hover")) === "#0ea5e9" && hasClass(".upgrade-btn", "focus:ring-2") && !!twProp(".upgrade-btn", "transition-property")
