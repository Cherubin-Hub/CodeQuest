## Middleware, Sessions & Auth Helpers
- Middleware wraps requests/responses cleanly: `class HeaderMiddleware: def __init__(self, get_response): ... def __call__(self, request): ...`.
- Store per-user state in `request.session["key"]` and read/set cookies on responses (`response.set_cookie(...)`, `request.COOKIES`).
- Never store raw passwords: hash with `make_password(raw)` and verify with `check_password(raw, hashed)`.
