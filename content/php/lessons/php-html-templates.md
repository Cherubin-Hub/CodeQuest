---
title: Mixing PHP With HTML Templates
kind: theory_practice
xp: 10
---
=== theory
PHP began as a template language — you can close `?>` to write HTML and reopen `<?= $expr ?>` (short echo tag) or `<?php foreach (...): ?>`!
=== task
Given `$title = "Daily Menu"` and `$items = ["Espresso", "Matcha", "Chai"]`:
Render an HTML fragment using `<?= ... ?>` and a PHP `foreach` loop outputting:
`<h1>Daily Menu</h1>` followed by `<ul>` with one `<li>...</li>` per drink.
=== hint
You can mix `<?php foreach ($items as $item) { ?><li><?= $item ?></li><?php } ?>` cleanly!
=== starter
<?php
$title = "Daily Menu";
$items = ["Espresso", "Matcha", "Chai"];
?>
<!-- Render <h1> and <ul> with <li> items -->
=== solution
<?php
$title = "Daily Menu";
$items = ["Espresso", "Matcha", "Chai"];
?>
<h1><?= $title ?></h1>
<ul>
<?php foreach ($items as $item) { ?>
  <li><?= $item ?></li>
<?php } ?>
</ul>
=== tests
code | Uses short echo tag <?= | /<\?=/
expr | Output renders heading and all 3 drink list items | $out().includes("<h1>Daily Menu</h1>") && $out().includes("<li>Espresso</li>") && $out().includes("<li>Matcha</li>") && $out().includes("<li>Chai</li>")
