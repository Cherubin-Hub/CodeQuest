---
title: HTTP Verbs & ActionResults in Controllers
kind: theory_practice
xp: 10
---
=== theory
Inside a `ControllerBase`, decorate actions with `[HttpGet("{id}")]`, `[HttpPost]`, `[HttpPut("{id}")]`, and `[HttpDelete("{id}")]`, and return `Ok(...)`, `Created(...)`, `NotFound()`, or `NoContent()`.
=== task
Complete `UsersController` in `Controllers/UsersController.cs`:
1. Keep static/shared list `_users = new List<User> { new User(1, "Ada"), new User(2, "Lin") }` (marked `static` so requests share state across controller instances!).
2. Implement:
   - `[HttpGet]` `GetAll()` returning `Ok(_users)`.
   - `[HttpGet("{id}")]` `GetById(int id)` returning `Ok(user)` or `NotFound()`.
   - `[HttpPost]` `Create([FromBody] CreateUserDto dto)` appending a new `User` and returning `Created($"/api/users/{u.Id}", u)`.
=== hint
Notice controller instances are created per request, so `private static readonly List<User> _users` keeps items alive across requests when not using a DI service!
=== starter
==> Program.cs <==
var builder = WebApplication.CreateBuilder(args);
builder.Services.AddControllers();
var app = builder.Build();
app.MapControllers();
app.Run();

==> Controllers/UsersController.cs <==
public record User(int Id, string Name);
public record CreateUserDto(string Name);

[ApiController]
[Route("api/[controller]")]
public class UsersController : ControllerBase {
  private static readonly List<User> _users = new List<User> {
    new User(1, "Ada"),
    new User(2, "Lin"),
  };

  // Add [HttpGet], [HttpGet("{id}")], and [HttpPost]
}
=== solution
==> Program.cs <==
var builder = WebApplication.CreateBuilder(args);
builder.Services.AddControllers();
var app = builder.Build();
app.MapControllers();
app.Run();

==> Controllers/UsersController.cs <==
public record User(int Id, string Name);
public record CreateUserDto(string Name);

[ApiController]
[Route("api/[controller]")]
public class UsersController : ControllerBase {
  private static readonly List<User> _users = new List<User> {
    new User(1, "Ada"),
    new User(2, "Lin"),
  };

  [HttpGet]
  public IActionResult GetAll() => Ok(_users);

  [HttpGet("{id}")]
  public IActionResult GetById(int id) {
    var u = _users.FirstOrDefault(x => x.Id == id);
    return u is null ? NotFound() : Ok(u);
  }

  [HttpPost]
  public IActionResult Create([FromBody] CreateUserDto dto) {
    var u = new User(_users.Count + 1, dto.Name);
    _users.Add(u);
    return Created($"/api/users/{u.Id}", u);
  }
}
=== tests
expr | Controller GET, GET {id}, 404, and POST 201 all succeed | (await $req("GET", "/api/users")).json().length === 2 && (await $req("GET", "/api/users/2")).json().name === "Lin" && (await $req("GET", "/api/users/99")).status === 404 && (await $req("POST", "/api/users", { name: "Sam" })).status === 201
