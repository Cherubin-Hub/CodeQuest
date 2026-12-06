## Middleware Pipeline
- Register inline middleware with `app.Use(async (context, next) => { ... await next(); });`.
- Each middleware runs in registration order on the way IN, then after `await next()` on the way OUT.
- Short-circuit bad/unauthenticated requests cleanly by setting `context.Response.StatusCode = 401` and skipping `await next()`.
