---
title: Multi-File Service Layer Pattern
kind: theory_practice
xp: 15
---
=== theory
Keep `Program.cs` clean by putting business logic in `Services/*.cs` and models in `Models/*.cs`, then wiring them cleanly via constructor or Minimal API injection!
=== task
1. Complete `Services/QuoteService.cs` with `interface IQuoteService` and `class QuoteService : IQuoteService` exposing `GetQuotes()` and `AddQuote(string text)`.
2. In `Program.cs`, register `builder.Services.AddSingleton<IQuoteService, QuoteService>();` and wire `GET /quotes` and `POST /quotes`.
=== hint
Check `Services/QuoteService.cs` tab — `QuoteService` can keep an internal `List<Quote>` starting with `"Keep shipping"`.
=== starter
==> Program.cs <==
var builder = WebApplication.CreateBuilder(args);
// Register IQuoteService -> QuoteService
var app = builder.Build();

app.MapGet("/quotes", (IQuoteService svc) => Results.Ok(svc.GetQuotes()));
app.MapPost("/quotes", (IQuoteService svc, QuoteInput input) => Results.Created("/quotes", svc.AddQuote(input.Text)));

app.Run();

==> Models/Quote.cs <==
public record Quote(int Id, string Text);
public record QuoteInput(string Text);

==> Services/QuoteService.cs <==
public interface IQuoteService {
  List<Quote> GetQuotes();
  Quote AddQuote(string text);
}

// Implement QuoteService : IQuoteService
=== solution
==> Program.cs <==
var builder = WebApplication.CreateBuilder(args);
builder.Services.AddSingleton<IQuoteService, QuoteService>();
var app = builder.Build();

app.MapGet("/quotes", (IQuoteService svc) => Results.Ok(svc.GetQuotes()));
app.MapPost("/quotes", (IQuoteService svc, QuoteInput input) => Results.Created("/quotes", svc.AddQuote(input.Text)));

app.Run();

==> Models/Quote.cs <==
public record Quote(int Id, string Text);
public record QuoteInput(string Text);

==> Services/QuoteService.cs <==
public interface IQuoteService {
  List<Quote> GetQuotes();
  Quote AddQuote(string text);
}

public class QuoteService : IQuoteService {
  private readonly List<Quote> _quotes = new List<Quote> { new Quote(1, "Keep shipping") };

  public List<Quote> GetQuotes() => _quotes;

  public Quote AddQuote(string text) {
    var q = new Quote(_quotes.Count + 1, text);
    _quotes.Add(q);
    return q;
  }
}
=== tests
expr | Injected QuoteService lists initial quote and persists posted quote | (await $req("GET", "/quotes")).json().length === 1 && (await $req("POST", "/quotes", { text: "Clean DI" })).status === 201 && (await $req("GET", "/quotes")).json().length === 2
