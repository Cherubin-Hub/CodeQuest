---
title: Sessions & Cookies
kind: theory_practice
xp: 10
---
=== theory
HTTP is stateless, so PHP persists per-user state across requests via:
- **Sessions**: call `session_start();` then read/write `$_SESSION['visits']`
- **Cookies**: `setcookie('theme', 'dark')` and read `$_COOKIE['theme']` on later requests
=== task
In `index.php`:
1. Call `session_start();`.
2. Initialize/increment visit counter `$_SESSION["visits"] = ($_SESSION["visits"] ?? 0) + 1;`.
3. If `$_GET["theme"]` is set, store it via `setcookie("theme", $_GET["theme"]);` and `$theme = $_GET["theme"]`; otherwise read `$theme = $_COOKIE["theme"] ?? "light";`.
4. Echo `json_encode(["visits" => $_SESSION["visits"], "theme" => $theme])`.
=== hint
Each simulated HTTP request via `$req(...)` preserves session and cookie values automatically!
=== starter
<?php
header("Content-Type: application/json");
session_start();
// Track visits in $_SESSION and theme cookie
=== solution
<?php
header("Content-Type: application/json");
session_start();
$_SESSION["visits"] = ($_SESSION["visits"] ?? 0) + 1;
if (isset($_GET["theme"]) && $_GET["theme"] !== "") {
  $theme = $_GET["theme"];
  setcookie("theme", $theme);
} else {
  $theme = $_COOKIE["theme"] ?? "light";
}
echo json_encode(["visits" => $_SESSION["visits"], "theme" => $theme]);
=== tests
expr | Tracks incremented session visits and persists theme cookie across requests | (() => { const r1 = $req("GET", "/?theme=dark").json(); const r2 = $req("GET", "/").json(); return r1.theme === "dark" && r2.theme === "dark" && r2.visits === r1.visits + 1; })()
