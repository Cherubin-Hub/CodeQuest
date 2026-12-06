## Validation, EF Core & Async
- Validate DTOs declaratively with `[Required]`, `[StringLength(100, MinimumLength = 3)]`, `[Range(1, 5)]`, `[EmailAddress]` and check `ModelState.IsValid`.
- Define a `DbContext` with `DbSet<T>` properties and register `builder.Services.AddDbContext<AppDbContext>();` to inject `AppDbContext db` directly into endpoints!
