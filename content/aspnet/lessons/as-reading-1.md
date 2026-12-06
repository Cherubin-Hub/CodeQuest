---
title: Reading a Multi-File Service & Endpoint App
kind: theory_practice
xp: 10
---
=== theory
Explore an existing ASP.NET Core project split across `Models/Course.cs`, `Services/CourseStore.cs`, and `Program.cs`. Follow DI registrations in `Program.cs` down to the service implementation before wiring the missing endpoint.
=== task
In `Program.cs`, `ICourseStore` is registered as a Singleton and `GET /api/courses` already works. Add the missing `GET /api/courses/{id}` endpoint returning `Results.Ok(course)` or `Results.NotFound()`.
=== hint
Notice `CourseStore` already implements `Find(int id)` returning `Course?`!
=== starter
==> Program.cs <==
var builder = WebApplication.CreateBuilder(args);
builder.Services.AddSingleton<ICourseStore, CourseStore>();
var app = builder.Build();

app.MapGet("/api/courses", (ICourseStore store) => Results.Ok(store.All()));
// Add MapGet /api/courses/{id}

app.Run();

==> Models/Course.cs <==
public record Course(int Id, string Title, string Level);

==> Services/CourseStore.cs <==
public interface ICourseStore {
  List<Course> All();
  Course? Find(int id);
}

public class CourseStore : ICourseStore {
  private readonly List<Course> _items = new List<Course> {
    new Course(1, "Minimal APIs", "Beginner"),
    new Course(2, "EF Core Patterns", "Intermediate"),
  };
  public List<Course> All() => _items;
  public Course? Find(int id) => _items.FirstOrDefault(c => c.Id == id);
}
=== solution
==> Program.cs <==
var builder = WebApplication.CreateBuilder(args);
builder.Services.AddSingleton<ICourseStore, CourseStore>();
var app = builder.Build();

app.MapGet("/api/courses", (ICourseStore store) => Results.Ok(store.All()));
app.MapGet("/api/courses/{id}", (int id, ICourseStore store) => {
  var c = store.Find(id);
  return c is null ? Results.NotFound() : Results.Ok(c);
});

app.Run();

==> Models/Course.cs <==
public record Course(int Id, string Title, string Level);

==> Services/CourseStore.cs <==
public interface ICourseStore {
  List<Course> All();
  Course? Find(int id);
}

public class CourseStore : ICourseStore {
  private readonly List<Course> _items = new List<Course> {
    new Course(1, "Minimal APIs", "Beginner"),
    new Course(2, "EF Core Patterns", "Intermediate"),
  };
  public List<Course> All() => _items;
  public Course? Find(int id) => _items.FirstOrDefault(c => c.Id == id);
}
=== tests
expr | Returns course 2 and 404 for unknown ID | (await $req("GET", "/api/courses")).json().length === 2 && (await $req("GET", "/api/courses/2")).json().title === "EF Core Patterns" && (await $req("GET", "/api/courses/99")).status === 404
