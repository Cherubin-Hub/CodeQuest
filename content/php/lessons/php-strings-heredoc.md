---
title: Constants & Heredoc Strings
kind: theory_practice
xp: 10
---
=== theory
Use `const` for compile-time constants (no `$` prefix) and **heredoc** (`<<<EOT ... EOT;`) when writing multi-line interpolated blocks:
```php
<?php
const APP_NAME = "CodeQuest";
$msg = <<<EOT
Welcome to PHP
EOT;
```
=== task
1. Define constant `SITE_NAME = "CodeQuest"`.
2. Build `$banner` with a two-line heredoc interpolating `$role = "Developer"`:
   Line 1: `Account: Developer`
   Line 2: `Status: Active`
3. Print `SITE_NAME . "\n" . $banner`.
=== hint
Remember the closing `EOT;` must sit at column 0 at the end of the heredoc block.
=== starter
<?php
// Define SITE_NAME and $role, then build $banner using heredoc
=== solution
<?php
const SITE_NAME = "CodeQuest";
$role = "Developer";
$banner = <<<EOT
Account: $role
Status: Active
EOT;
echo SITE_NAME . "\n" . $banner;
=== tests
output | Prints site name and two heredoc lines | CodeQuest\nAccount: Developer\nStatus: Active
code | Defines constant and uses heredoc | /const\s+SITE_NAME[\s\S]*<<<\w+/
