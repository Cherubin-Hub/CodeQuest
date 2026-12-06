## Controllers & Model Binding
- Subclass `ControllerBase` with `[ApiController]` and `[Route("api/[controller]")]`, and enable with `builder.Services.AddControllers();` + `app.MapControllers();`.
- Decorate actions with `[HttpGet]`, `[HttpGet("{id}")]`, `[HttpPost]`, `[HttpPut("{id}")]`, `[HttpDelete("{id}")]`.
- Bind parameters explicitly with `[FromRoute]`, `[FromQuery]`, and `[FromBody]`, and return `Ok()`, `Created(...)`, `NotFound()`, `BadRequest()`.
