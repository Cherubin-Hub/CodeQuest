---
title: DataAnnotations & ModelState Validation
kind: theory_practice
xp: 10
---
=== theory
Annotate C# DTO classes with `[Required]`, `[StringLength(50, MinimumLength = 3)]`, `[Range(1, 5)]`, and `[EmailAddress]` — then check `if (!ModelState.IsValid) return BadRequest(ModelState);` inside your controller!
=== task
1. In `Models/ReviewInput.cs`: annotate `Reviewer` with `[Required]` and `[StringLength(40, MinimumLength = 2)]`, `Email` with `[Required]` and `[EmailAddress]`, and `Rating` with `[Range(1, 5)]`.
2. In `Controllers/ReviewsController.cs`: check `if (!ModelState.IsValid) return BadRequest(ModelState.Errors);`, otherwise return `Created("/api/reviews", dto)`.
=== hint
Put each attribute cleanly right above its property inside `public class ReviewInput`.
=== starter
==> Program.cs <==
var builder = WebApplication.CreateBuilder(args);
builder.Services.AddControllers();
var app = builder.Build();
app.MapControllers();
app.Run();

==> Models/ReviewInput.cs <==
public class ReviewInput {
  public string Reviewer { get; set; } = "";
  public string Email { get; set; } = "";
  public int Rating { get; set; }
}

==> Controllers/ReviewsController.cs <==
[ApiController]
[Route("api/[controller]")]
public class ReviewsController : ControllerBase {
  [HttpPost]
  public IActionResult Submit([FromBody] ReviewInput dto) {
    // Check ModelState.IsValid
    return Created("/api/reviews", dto);
  }
}
=== solution
==> Program.cs <==
var builder = WebApplication.CreateBuilder(args);
builder.Services.AddControllers();
var app = builder.Build();
app.MapControllers();
app.Run();

==> Models/ReviewInput.cs <==
public class ReviewInput {
  [Required]
  [StringLength(40, MinimumLength = 2)]
  public string Reviewer { get; set; } = "";

  [Required]
  [EmailAddress]
  public string Email { get; set; } = "";

  [Range(1, 5)]
  public int Rating { get; set; }
}

==> Controllers/ReviewsController.cs <==
[ApiController]
[Route("api/[controller]")]
public class ReviewsController : ControllerBase {
  [HttpPost]
  public IActionResult Submit([FromBody] ReviewInput dto) {
    if (!ModelState.IsValid) return BadRequest(ModelState.Errors);
    return Created("/api/reviews", dto);
  }
}
=== tests
expr | Rejects invalid email or out-of-range rating with 400 and accepts valid DTO with 201 | (await $req("POST", "/api/reviews", { reviewer: "A", email: "bad", rating: 9 })).status === 400 && (await $req("POST", "/api/reviews", { reviewer: "Ada", email: "ada@dotnet.org", rating: 5 })).status === 201
