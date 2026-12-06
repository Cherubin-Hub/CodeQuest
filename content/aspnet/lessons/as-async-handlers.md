---
title: Async Endpoints & SaveChangesAsync
kind: theory_practice
xp: 10
---
=== theory
Database and I/O calls shouldn't block worker threads. Use `async` handlers with `await db.SaveChangesAsync()` (or `await Task.CompletedTask`) cleanly in both Minimal APIs and Controllers!
=== task
1. Define `LogContext : DbContext` with `DbSet<AuditEntry> Entries`.
2. Wire `POST /audit` as an `async` handler taking `(LogContext db, AuditEntry entry)`:
   - Reject blank `entry.Action` (`Results.BadRequest()`).
   - Call `db.Entries.Add(entry); await db.SaveChangesAsync();` and return `Results.Created($"/audit/{entry.Id}", entry)`.
3. Wire `GET /audit` returning `Results.Ok(db.Entries.ToList())`.
=== hint
Mark the route lambda `async (LogContext db, AuditEntry entry) => { ... }` and call `await db.SaveChangesAsync();`!
=== starter
==> Models/AuditEntry.cs <==
public class AuditEntry {
  public int Id { get; set; }
  public string Action { get; set; } = "";
}

==> Data/LogContext.cs <==
public class LogContext : DbContext {
  public DbSet<AuditEntry> Entries { get; set; }
}

==> Program.cs <==
var builder = WebApplication.CreateBuilder(args);
builder.Services.AddDbContext<LogContext>();
var app = builder.Build();

app.MapGet("/audit", (LogContext db) => Results.Ok(db.Entries.ToList()));
// Add async POST /audit calling await db.SaveChangesAsync()

app.Run();
=== solution
==> Models/AuditEntry.cs <==
public class AuditEntry {
  public int Id { get; set; }
  public string Action { get; set; } = "";
}

==> Data/LogContext.cs <==
public class LogContext : DbContext {
  public DbSet<AuditEntry> Entries { get; set; }
}

==> Program.cs <==
var builder = WebApplication.CreateBuilder(args);
builder.Services.AddDbContext<LogContext>();
var app = builder.Build();

app.MapGet("/audit", (LogContext db) => Results.Ok(db.Entries.ToList()));

app.MapPost("/audit", async (LogContext db, AuditEntry entry) => {
  if (string.IsNullOrWhiteSpace(entry.Action)) return Results.BadRequest();
  db.Entries.Add(entry);
  await db.SaveChangesAsync();
  return Results.Created($"/audit/{entry.Id}", entry);
});

app.Run();
=== tests
code | Uses async and await SaveChangesAsync | /\basync\b[\s\S]*await\s+db\.SaveChangesAsync/
expr | Async POST saves entry and GET lists it | (await $req("POST", "/audit", { action: "" })).status === 400 && (await $req("POST", "/audit", { action: "UserLogin" })).status === 201 && (await $req("GET", "/audit")).json()[0].action === "UserLogin"
