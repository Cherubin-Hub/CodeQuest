---
title: XSS Protection With htmlspecialchars
kind: theory_practice
xp: 10
---
=== theory
Never echo raw user input directly inside HTML! If an attacker sets `?bio=<script>alert(1)</script>`, echoing it raw executes arbitrary JavaScript (**XSS**).
Wrap dynamic HTML values in `htmlspecialchars($val)`:
```php
<?php
echo "<p>" . htmlspecialchars($bio) . "</p>";
```
=== task
Given `$comment = $_GET["comment"] ?? "<script>alert(1)</script>Nice!";`:
Render `<p class="comment">...</p>` safely escaped with `htmlspecialchars($comment)` so `<script>` turns into `&lt;script&gt;`.
=== hint
Use `echo '<p class="comment">' . htmlspecialchars($comment) . '</p>';`.
=== starter
<?php
$comment = $_GET["comment"] ?? "<script>alert(1)</script>Nice!";
// Echo safely escaped comment inside <p class="comment">...</p>
=== solution
<?php
$comment = $_GET["comment"] ?? "<script>alert(1)</script>Nice!";
echo '<p class="comment">' . htmlspecialchars($comment) . '</p>';
=== tests
nocode | Never renders unescaped input directly | /echo\s+\$comment/
expr | Escapes script tags into HTML entities | $out().includes("&lt;script&gt;alert(1)&lt;/script&gt;Nice!") && !$out().includes("<script>")
expr | Safely escapes query input on GET | $req("GET", "/?comment=<b>Hi</b>").body.includes("&lt;b&gt;Hi&lt;/b&gt;")
