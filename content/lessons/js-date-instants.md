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
