## as (type assertion)
```ts
const raw: unknown = JSON.parse('{"city":"Oslo","tempC":-3}');
const today = raw as Weather;
"hot" as number;            // ✗ obviously impossible
"hot" as unknown as number; // compiles, but it's a lie
```
`as` checks and converts nothing at runtime.

## ! (non-null assertion)
```ts
const hit = tracks.find((t) => t === "Encore")!; // string, maybe a crash later
```
Safer options:
```ts
const found = tracks.find((t) => t === "Encore");
if (found === undefined) { /* handle it */ }
found?.length;            // undefined instead of a crash
found ?? "No encore";     // fallback value
```

## satisfies
```ts
type Volume = number | "mute";
const mixer = { music: 70, voice: "mute" } satisfies Record<string, Volume>;
mixer.music + 5; // fine: still a number
```

## Which one?
| Tool | Checks the value? | Keeps the precise type? |
|---|---|---|
| `: Type` | Yes | No, uses `Type` |
| `satisfies Type` | Yes | Yes |
| `as Type` | No, trusts you | No, uses `Type` |
| `!` | No, trusts you | Removes `null`/`undefined` |
