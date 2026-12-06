---
title: Final Project: Helpdesk API
kind: project
xp: 100
gems: 25
---
=== theory
Build your **ASP.NET Core Beginner Capstone** — a multi-file **Helpdesk Ticket API** uniting:
- `Models/Ticket.cs`: `TicketStatus` enum (`Open`, `Resolved`), `Ticket` entity, and `CreateTicketRequest` DTO
- `Data/HelpdeskContext.cs`: EF Core `DbContext` with `DbSet<Ticket> Tickets`
- `Program.cs`: Request header middleware (`X-Service: Helpdesk-API`), `AddDbContext<HelpdeskContext>()`, `app.MapGroup("/api/tickets")` CRUD + `?status=Open` LINQ filter + `POST /api/tickets/{id}/resolve` (`200` / `404`) + `DELETE /api/tickets/{id}` (`204` / `404`)
=== task
Complete all three project files cleanly:
1. In `Models/Ticket.cs`: keep `enum TicketStatus { Open, Resolved }`, `class Ticket` (`Id`, `Title`, `Priority`, `Status`), and `record CreateTicketRequest(string Title, int Priority = 2)`.
2. In `Data/HelpdeskContext.cs`: define `class HelpdeskContext : DbContext` with `public DbSet<Ticket> Tickets { get; set; }`.
3. In `Program.cs`:
   - Register `builder.Services.AddDbContext<HelpdeskContext>();`.
   - Add middleware setting `context.Response.Headers["X-Service"] = "Helpdesk-API"; await next();`.
   - Under `var tickets = app.MapGroup("/api/tickets");`:
     - `GET /`: optional `string? status`, returning `db.Tickets` ordered by `Priority` descending (`OrderByDescending(t => t.Priority)`), filtered by `t.Status.ToString().ToLower() == status.ToLower()` if `status` provided.
     - `POST /`: reject blank `Title` or `Priority < 1 || Priority > 5` with `Results.BadRequest()`; otherwise create `new Ticket { Title = dto.Title.Trim(), Priority = dto.Priority, Status = TicketStatus.Open }`, add + `SaveChanges()`, return `Results.Created($"/api/tickets/{t.Id}", t)`.
     - `GET /{id}`: return `Results.Ok(t)` or `Results.NotFound()`.
     - `POST /{id}/resolve`: find by ID (`404` if null), set `t.Status = TicketStatus.Resolved; await db.SaveChangesAsync();`, return `Results.Ok(t)`.
     - `DELETE /{id}`: find by ID (`404` if null), `db.Tickets.Remove(t); db.SaveChanges();`, return `Results.NoContent()`.
=== hint
Notice `TicketStatus` enum serializes to `"Open"` / `"Resolved"` in JSON automatically!
=== starter
==> Models/Ticket.cs <==
public enum TicketStatus { Open, Resolved }

public class Ticket {
  public int Id { get; set; }
  public string Title { get; set; } = "";
  public int Priority { get; set; } = 2;
  public TicketStatus Status { get; set; } = TicketStatus.Open;
}

public record CreateTicketRequest(string Title, int Priority = 2);

==> Data/HelpdeskContext.cs <==
// Define class HelpdeskContext : DbContext with DbSet<Ticket> Tickets

==> Program.cs <==
var builder = WebApplication.CreateBuilder(args);
// Register HelpdeskContext
var app = builder.Build();

// Add X-Service middleware

var tickets = app.MapGroup("/api/tickets");
// Implement GET /, POST /, GET /{id}, POST /{id}/resolve, DELETE /{id}

app.Run();
=== solution
==> Models/Ticket.cs <==
public enum TicketStatus { Open, Resolved }

public class Ticket {
  public int Id { get; set; }
  public string Title { get; set; } = "";
  public int Priority { get; set; } = 2;
  public TicketStatus Status { get; set; } = TicketStatus.Open;
}

public record CreateTicketRequest(string Title, int Priority = 2);

==> Data/HelpdeskContext.cs <==
public class HelpdeskContext : DbContext {
  public DbSet<Ticket> Tickets { get; set; }
}

==> Program.cs <==
var builder = WebApplication.CreateBuilder(args);
builder.Services.AddDbContext<HelpdeskContext>();
var app = builder.Build();

app.Use(async (context, next) => {
  context.Response.Headers["X-Service"] = "Helpdesk-API";
  await next();
});

var tickets = app.MapGroup("/api/tickets");

tickets.MapGet("/", (HelpdeskContext db, string? status) => {
  var rows = db.Tickets.ToList();
  if (!string.IsNullOrWhiteSpace(status)) {
    var target = status.Trim().ToLower();
    rows = rows.Where(t => t.Status.ToString().ToLower() == target).ToList();
  }
  return Results.Ok(rows.OrderByDescending(t => t.Priority).ToList());
});

tickets.MapPost("/", async (HelpdeskContext db, CreateTicketRequest dto) => {
  if (string.IsNullOrWhiteSpace(dto.Title) || dto.Priority < 1 || dto.Priority > 5) {
    return Results.BadRequest(new { error = "Valid title and priority (1-5) required" });
  }
  var t = new Ticket {
    Title = dto.Title.Trim(),
    Priority = dto.Priority,
    Status = TicketStatus.Open,
  };
  db.Tickets.Add(t);
  await db.SaveChangesAsync();
  return Results.Created($"/api/tickets/{t.Id}", t);
});

tickets.MapGet("/{id}", (HelpdeskContext db, int id) => {
  var t = db.Tickets.Find(id);
  return t is null ? Results.NotFound() : Results.Ok(t);
});

tickets.MapPost("/{id}/resolve", async (HelpdeskContext db, int id) => {
  var t = db.Tickets.Find(id);
  if (t is null) return Results.NotFound();
  t.Status = TicketStatus.Resolved;
  await db.SaveChangesAsync();
  return Results.Ok(t);
});

tickets.MapDelete("/{id}", (HelpdeskContext db, int id) => {
  var t = db.Tickets.Find(id);
  if (t is null) return Results.NotFound();
  db.Tickets.Remove(t);
  db.SaveChanges();
  return Results.NoContent();
});

app.Run();
=== tests
expr | Middleware sets X-Service header and POST validates priority/title then persists Ticket | (await $req("POST", "/api/tickets", { title: "", priority: 3 })).status === 400 && (await $req("POST", "/api/tickets", { title: "Bad Prio", priority: 9 })).status === 400 && (() => $req("POST", "/api/tickets", { title: "VPN Down", priority: 5 }).then(r => r.status === 201 && r.headers["x-service"] === "Helpdesk-API" && r.json().status === "Open"))()
expr | Resolves ticket status to Resolved and filters GET /api/tickets?status=open cleanly | (await $req("POST", "/api/tickets", { title: "Printer jam", priority: 2 }), (await $req("POST", "/api/tickets/1/resolve")).json().status === "Resolved" && (await $req("GET", "/api/tickets?status=open")).json().length === 1 && (await $req("GET", "/api/tickets?status=open")).json()[0].title === "Printer jam")
expr | Handles 404 on unknown ticket and deletes cleanly with 204 | (await $req("GET", "/api/tickets/99")).status === 404 && (await $req("POST", "/api/tickets/99/resolve")).status === 404 && (await $req("DELETE", "/api/tickets/2")).status === 204 && (await $req("GET", "/api/tickets/2")).status === 404
