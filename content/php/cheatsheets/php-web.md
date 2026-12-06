## Templates, Escaping & State
- Embed PHP values in HTML safely with `<?= htmlspecialchars($value) ?>` to block XSS attacks.
- Track user sessions with `session_start()` + `$_SESSION['user']` and cookies with `setcookie('theme', 'dark')` + `$_COOKIE`.
