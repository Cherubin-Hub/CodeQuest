## Final Project: Helpdesk API
Build a multi-file **Helpdesk API** uniting:
- `Models/Ticket.cs`: `TicketStatus` enum (`Open`, `Resolved`), `Ticket` record/class, `CreateTicketRequest` DTO with `[Required]` / `[StringLength]`
- `Data/HelpdeskContext.cs`: `DbContext` holding `DbSet<Ticket> Tickets`
- `Program.cs`: Request logging/header middleware, `AddDbContext<HelpdeskContext>()`, `app.MapGroup("/api/tickets")` CRUD + status filtering (`?status=Open`), resolving tickets, and `404`/`400` responses!
