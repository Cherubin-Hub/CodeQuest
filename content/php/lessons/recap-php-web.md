---
title: Recap: Safe Guestbook Page
kind: mastery
xp: 20
gems: 4
---
=== theory
Unite PHP HTTP routing, sessions, `POST` input handling, and `htmlspecialchars` escaping into a **Safe Guestbook Page**.
=== task
In `index.php`:
1. Start session (`session_start();`) and initialize `$_SESSION["entries"] ??= [];`.
2. On `POST /sign`: append trimmed `$msg = trim($_POST["msg"] ?? "")` (or JSON body) to `$_SESSION["entries"]` if non-empty.
3. Render HTML `<ul>` containing `<li><?= htmlspecialchars($entry) ?></li>` for every entry in `$_SESSION["entries"]` (plus `<h1>Guestbook</h1>`).
=== hint
Check `$body = json_decode(file_get_contents("php://input"), true) ?? $_POST;` so both JSON and form POSTs work cleanly!
=== starter
<?php
session_start();
$_SESSION["entries"] ??= [];
$method = $_SERVER["REQUEST_METHOD"] ?? "GET";
$path = $_SERVER["PATH_INFO"] ?? "/";

// Handle POST /sign and render escaped <h1>Guestbook</h1> + <ul> entries
=== solution
<?php
session_start();
$_SESSION["entries"] ??= [];
$method = $_SERVER["REQUEST_METHOD"] ?? "GET";
$path = $_SERVER["PATH_INFO"] ?? "/";

if ($method === "POST" && $path === "/sign") {
  $body = json_decode(file_get_contents("php://input"), true) ?? $_POST;
  $msg = trim($body["msg"] ?? "");
  if ($msg !== "") {
    $_SESSION["entries"][] = $msg;
  }
}
?>
<h1>Guestbook</h1>
<ul>
<?php foreach ($_SESSION["entries"] as $entry) { ?>
  <li><?= htmlspecialchars($entry) ?></li>
<?php } ?>
</ul>
=== tests
expr | Persists escaped guestbook entries across POST and GET | (() => { $req("POST", "/sign", { msg: "Hello <script>x</script>" }); const r = $req("GET", "/").body; return r.includes("<h1>Guestbook</h1>") && r.includes("<li>Hello &lt;script&gt;x&lt;/script&gt;</li>") && !r.includes("<script>"); })()
