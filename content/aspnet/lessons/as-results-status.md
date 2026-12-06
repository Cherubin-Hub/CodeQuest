---
title: Typed Results & HTTP Status Codes
kind: theory_practice
xp: 10
---
=== theory
To return `404 Not Found`, `400 Bad Request`, or `201 Created`, use ASP.NET Core's `Results` factory:
- `Results.Ok(value)` (`200`)
- `Results.Created($"/items/{item.Id}", item)` (`201` + `Location` header)
- `Results.NotFound()` (`404`)
- `Results.BadRequest(err)` (`400`)
=== task
In `Program.cs`, implement `GET /books/{id}` reading from `books`:
- Look up `var book = books.FirstOrDefault(b => b.Id == id);`.
- Return `Results.NotFound(new { error = "Book not found" })` when `book is null`; otherwise return `Results.Ok(book)`.
=== hint
Use `return book is null ? Results.NotFound(...) : Results.Ok(book);`!
=== starter
public record Book(int Id, string Title);

var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

var books = new List<Book> { new Book(1, "CLR via C#"), new Book(2, "C# in Depth") };

// MapGet /books/{id} returning Results.Ok or Results.NotFound

app.Run();
=== solution
public record Book(int Id, string Title);

var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

var books = new List<Book> { new Book(1, "CLR via C#"), new Book(2, "C# in Depth") };

app.MapGet("/books/{id}", (int id) => {
  var book = books.FirstOrDefault(b => b.Id == id);
  return book is null ? Results.NotFound(new { error = "Book not found" }) : Results.Ok(book);
});

app.Run();
=== tests
expr | Existing ID returns 200 JSON and missing ID returns 404 | (await $req("GET", "/books/2")).status === 200 && (await $req("GET", "/books/2")).json().title === "C# in Depth" && (await $req("GET", "/books/99")).status === 404
