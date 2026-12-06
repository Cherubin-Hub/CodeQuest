---
title: Hello, PHP
kind: theory_practice
xp: 10
---
=== theory
PHP scripts run on the server inside `<?php ... ?>` tags. Use `echo` to print text, ending every statement with a semicolon `;`:
```php
<?php
echo "Hello, World!\n";
```
=== task
Write a PHP script that prints two lines:
1. `PHP 8 Ready`
2. `Welcome to CodeQuest`
=== hint
Use `echo "PHP 8 Ready\n";` followed by `echo "Welcome to CodeQuest";` (or combine `\n`).
=== starter
<?php
// Print the two lines here
=== solution
<?php
echo "PHP 8 Ready\n";
echo "Welcome to CodeQuest";
=== tests
output | Prints both welcome lines | PHP 8 Ready\nWelcome to CodeQuest
code | Uses echo | /\becho\b/
