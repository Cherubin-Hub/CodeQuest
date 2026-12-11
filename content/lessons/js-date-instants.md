---
title: Work with Instants and UTC Deliberately
kind: theory_practice
---
=== theory
A Date represents a timestamp, not a timezone-free calendar date. ISO strings with a Z suffix specify UTC. Use UTC getters or toISOString when the contract asks for a UTC result; local getters depend on the runtime timezone. Invalid dates contain an invalid numeric timestamp. Calendar days and fixed 24-hour durations are different concepts around timezone transitions.
=== task
Write utcDay(iso) accepting an ISO timestamp string with an explicit Z or numeric timezone offset. Return its UTC YYYY-MM-DD, or null if the timezone is missing or the built-in Date parser cannot parse it. This exercise follows Date's calendar normalization; it is not a strict calendar-date validator.
=== hint
Require an explicit offset, validate getTime(), then slice the ISO output.
=== starter
function utcDay(iso){}
=== solution
function utcDay(iso) {
    if (typeof iso !== "string" || !/(Z|[+-][0-9]{2}:[0-9]{2})$/.test(iso))
        return null;
    const date = new Date(iso);
    return Number.isNaN(date.getTime()) ? null : date.toISOString().slice(0, 10);
}
=== tests
expr | Normalizes an instant to the UTC day | utcDay("2026-01-02T01:00:00+08:00")==="2026-01-01"&&utcDay("2026-01-02T12:00:00Z")==="2026-01-02"
expr | Rejects unparsable or ambiguous input | utcDay("invalid") === null && utcDay("2026-01-02T12:00:00") === null

=== quiz
? What does the `Z` in `"2024-03-10T23:30:00Z"` mean?
- Zero seconds
+ The time is in UTC
- The local timezone
> `Z` marks a UTC timestamp, so the instant does not depend on the machine's timezone.

? What does this return?
```js
new Date("2024-03-10T23:30:00-05:00").toISOString().slice(0, 10)
```
- `"2024-03-10"`
+ `"2024-03-11"`
- `"2024-03-09"`
> 23:30 at UTC-5 is 04:30 the next day in UTC, and `toISOString` always uses UTC.

? What does `new Date("nope").getTime()` return?
- `0`
- `null`
+ `NaN`
> An invalid Date holds an invalid timestamp, `NaN`. Check it before formatting.

? What happens with `new Date("nope").toISOString()`?
+ It throws a `RangeError`
- It returns `"Invalid Date"`
- It returns `""`
> `toISOString` can't format an invalid date, so validate `getTime()` first.

? Why prefer UTC getters (like `getUTCDate`) over `getDate` here?
- They are faster
+ Local getters depend on the timezone of the computer running the code
- `getDate` returns a string
> A UTC contract needs UTC methods so the answer is the same everywhere.
