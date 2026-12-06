## Dependency Injection
- Register services on `builder.Services` BEFORE `builder.Build()`:
  - `AddSingleton<IStore, Store>()`: shared across entire app lifetime
  - `AddScoped<IUnit, Unit>()`: created once per HTTP request
  - `AddTransient<IClock, Clock>()`: fresh instance per injection
- Minimal APIs and Controller constructors receive registered services automatically.
