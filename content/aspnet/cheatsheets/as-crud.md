## Request Bodies & Route Groups
- Handle writes with `app.MapPost`, `app.MapPut`, and `app.MapDelete` — ASP.NET binds JSON bodies cleanly into C# record/class parameters.
- Group related endpoints under a common prefix using `var group = app.MapGroup("/api/todos");` then `group.MapGet("/", ...)`.
