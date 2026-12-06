---
title: Associative Arrays
kind: theory_practice
xp: 10
---
=== theory
PHP's key-value maps use `=>` inside `[...]`:
```php
<?php
$user = ["name" => "Ada", "role" => "Engineer"];
foreach ($user as $key => $val) {
  echo "$key=$val\n";
}
```
Check keys safely with `array_key_exists($key, $arr)` or `$arr[$key] ?? "default"`.
=== task
1. Create `$course = ["title" => "PHP 8", "level" => "Beginner"]`.
2. Update `$course["lessons"] = 43;`.
3. Iterate with `foreach ($course as $k => $v)` and print `$k: $v` on each line.
=== hint
Remember `foreach ($course as $k => $v) { echo "$k: $v\n"; }`.
=== starter
<?php
$course = ["title" => "PHP 8", "level" => "Beginner"];
// Add "lessons" => 43 and print each key: value line
=== solution
<?php
$course = ["title" => "PHP 8", "level" => "Beginner"];
$course["lessons"] = 43;
foreach ($course as $k => $v) {
  echo "$k: $v\n";
}
=== tests
output | Prints title, level, and lessons lines | title: PHP 8\nlevel: Beginner\nlessons: 43
expr | Course map contains lessons = 43 | $var("course").lessons === 43
