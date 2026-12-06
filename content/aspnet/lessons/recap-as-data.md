---
title: Recap: Validated Member Directory
kind: mastery
xp: 20
gems: 4
---
=== theory
Unite **DataAnnotations** validation, a **DbContext**, and a **Controller** into a clean Member Directory API.
=== task
1. In `Models/Member.cs`: add `[Required]`, `[StringLength(50, MinimumLength = 2)]` on `Name`, and `[Required]`, `[EmailAddress]` on `Email`.
2. In `Controllers/MembersController.cs`:
   - Inject `DirectoryContext _db` via constructor.
   - `[HttpGet]` returns `Ok(_db.Members.ToList())`.
   - `[HttpPost]` validates `ModelState.IsValid` (400 if invalid), adds `_db.Members.Add(member); _db.SaveChanges();`, and returns `Created($"/api/members/{member.Id}", member)`.
=== hint
Notice `AddDbContext<DirectoryContext>()` registers `DirectoryContext` in DI so `MembersController`'s constructor receives it automatically!
=== starter
==> Program.cs <==
var builder = WebApplication.CreateBuilder(args);
builder.Services.AddDbContext<DirectoryContext>();
builder.Services.AddControllers();
var app = builder.Build();
app.MapControllers();
app.Run();

==> Models/Member.cs <==
public class Member {
  public int Id { get; set; }
  public string Name { get; set; } = "";
  public string Email { get; set; } = "";
}

==> Data/DirectoryContext.cs <==
public class DirectoryContext : DbContext {
  public DbSet<Member> Members { get; set; }
}

==> Controllers/MembersController.cs <==
[ApiController]
[Route("api/[controller]")]
public class MembersController : ControllerBase {
  // Inject DirectoryContext and implement [HttpGet] and validated [HttpPost]
}
=== solution
==> Program.cs <==
var builder = WebApplication.CreateBuilder(args);
builder.Services.AddDbContext<DirectoryContext>();
builder.Services.AddControllers();
var app = builder.Build();
app.MapControllers();
app.Run();

==> Models/Member.cs <==
public class Member {
  public int Id { get; set; }

  [Required]
  [StringLength(50, MinimumLength = 2)]
  public string Name { get; set; } = "";

  [Required]
  [EmailAddress]
  public string Email { get; set; } = "";
}

==> Data/DirectoryContext.cs <==
public class DirectoryContext : DbContext {
  public DbSet<Member> Members { get; set; }
}

==> Controllers/MembersController.cs <==
[ApiController]
[Route("api/[controller]")]
public class MembersController : ControllerBase {
  private readonly DirectoryContext _db;

  public MembersController(DirectoryContext db) {
    _db = db;
  }

  [HttpGet]
  public IActionResult GetAll() => Ok(_db.Members.ToList());

  [HttpPost]
  public IActionResult Create([FromBody] Member member) {
    if (!ModelState.IsValid) return BadRequest(ModelState.Errors);
    _db.Members.Add(member);
    _db.SaveChanges();
    return Created($"/api/members/{member.Id}", member);
  }
}
=== tests
expr | Rejects bad member data (400), persists valid member (201), and lists via GET | (await $req("POST", "/api/members", { name: "A", email: "nope" })).status === 400 && (await $req("POST", "/api/members", { name: "Ada", email: "ada@dotnet.dev" })).status === 201 && (await $req("GET", "/api/members")).json()[0].id === 1
