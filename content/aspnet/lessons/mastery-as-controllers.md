---
title: Challenge: Controller With Injected Service
kind: mastery
xp: 25
gems: 5
---
=== theory
Best practice keeps controllers thin by injecting a service via **constructor injection** (`public NotesController(INotesService svc)`).
=== task
1. In `Services/NotesService.cs`, keep `INotesService` and `NotesService` (`GetAll()`, `Add(string text)`).
2. In `Program.cs`, register `AddSingleton<INotesService, NotesService>()`, `AddControllers()`, and `MapControllers()`.
3. In `Controllers/NotesController.cs`, inject `INotesService` in `NotesController`'s constructor (`_notes = notes;`), and wire `[HttpGet]` and `[HttpPost]`.
=== hint
Notice constructor injection (`public NotesController(INotesService notes)`) resolves `INotesService` automatically on every request!
=== starter
==> Program.cs <==
var builder = WebApplication.CreateBuilder(args);
// Register INotesService and AddControllers
var app = builder.Build();
app.MapControllers();
app.Run();

==> Services/NotesService.cs <==
public record NoteDto(int Id, string Text);
public record CreateNoteDto(string Text);

public interface INotesService {
  List<NoteDto> GetAll();
  NoteDto Add(string text);
}

public class NotesService : INotesService {
  private readonly List<NoteDto> _items = new List<NoteDto> { new NoteDto(1, "Controller DI") };
  public List<NoteDto> GetAll() => _items;
  public NoteDto Add(string text) {
    var n = new NoteDto(_items.Count + 1, text);
    _items.Add(n);
    return n;
  }
}

==> Controllers/NotesController.cs <==
[ApiController]
[Route("api/[controller]")]
public class NotesController : ControllerBase {
  // Inject INotesService via constructor and wire [HttpGet] and [HttpPost]
}
=== solution
==> Program.cs <==
var builder = WebApplication.CreateBuilder(args);
builder.Services.AddSingleton<INotesService, NotesService>();
builder.Services.AddControllers();
var app = builder.Build();
app.MapControllers();
app.Run();

==> Services/NotesService.cs <==
public record NoteDto(int Id, string Text);
public record CreateNoteDto(string Text);

public interface INotesService {
  List<NoteDto> GetAll();
  NoteDto Add(string text);
}

public class NotesService : INotesService {
  private readonly List<NoteDto> _items = new List<NoteDto> { new NoteDto(1, "Controller DI") };
  public List<NoteDto> GetAll() => _items;
  public NoteDto Add(string text) {
    var n = new NoteDto(_items.Count + 1, text);
    _items.Add(n);
    return n;
  }
}

==> Controllers/NotesController.cs <==
[ApiController]
[Route("api/[controller]")]
public class NotesController : ControllerBase {
  private readonly INotesService _notes;

  public NotesController(INotesService notes) {
    _notes = notes;
  }

  [HttpGet]
  public IActionResult GetAll() => Ok(_notes.GetAll());

  [HttpPost]
  public IActionResult Create([FromBody] CreateNoteDto dto) {
    if (string.IsNullOrWhiteSpace(dto.Text)) return BadRequest(new { error = "Text required" });
    var created = _notes.Add(dto.Text.Trim());
    return Created($"/api/notes/{created.Id}", created);
  }
}
=== tests
expr | Constructor-injected NotesService serves GET and persists POST | (await $req("GET", "/api/notes")).json().length === 1 && (await $req("POST", "/api/notes", { text: "Clean Layers" })).status === 201 && (await $req("GET", "/api/notes")).json().length === 2
