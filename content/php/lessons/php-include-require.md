---
title: Splitting Files With require_once
kind: theory_practice
xp: 10
---
=== theory
Real PHP applications split helpers, classes, and routes into separate `.php` files and load them cleanly with `require_once`:
- `require_once "src/math.php";` loads the file at most once and throws immediately if it's missing (safer than `include`).
=== task
1. In `src/helpers.php`, write `slugify(string $text): string` that trims, lowercases, and replaces spaces with `"-"`.
2. In `index.php`, `require_once "src/helpers.php";` and echo `slugify("  Modern PHP Modules  ")` (`modern-php-modules`).
=== hint
Check the tab bar in the editor: switch between `index.php` and `src/helpers.php` to edit both files!
=== starter
==> index.php <==
<?php
// Require src/helpers.php and echo slugify("  Modern PHP Modules  ")

==> src/helpers.php <==
<?php
function slugify(string $text): string {
  return "";
}
=== solution
==> index.php <==
<?php
require_once "src/helpers.php";
echo slugify("  Modern PHP Modules  ");

==> src/helpers.php <==
<?php
function slugify(string $text): string {
  return str_replace(" ", "-", strtolower(trim($text)));
}
=== tests
output | Prints slugified title | modern-php-modules
code | Loads module with require_once | /require_once\s+["']src\/helpers\.php["']/
expr | slugify handles custom phrases | $call("slugify", " Hello World ") === "hello-world"
