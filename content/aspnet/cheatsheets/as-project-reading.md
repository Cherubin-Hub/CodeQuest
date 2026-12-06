## Project Reading (ASP.NET Core)
- Trace startup in `Program.cs`: DI registrations → middleware ordering → Minimal APIs / `MapControllers()`.
- Watch for wrong DI lifetimes (request state in a Singleton), reversed middleware order, or missing null checks before `Results.NotFound()`.
