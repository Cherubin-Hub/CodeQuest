## Reading & Refactoring Tailwind
- Scan classes left-to-right: layout (`flex`/`grid`) → box model (`p-*`, `gap-*`) → typography → colors & borders → states/breakpoints (`md:`, `hover:`).
- Spot responsive bugs: mobile-first means unprefixed classes apply on phones too; use `hidden md:flex` or `grid-cols-1 md:grid-cols-3`.
- Extract repeated long utility strings only when shared across many elements using `@apply`.
