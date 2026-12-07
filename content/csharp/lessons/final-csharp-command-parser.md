---
title: Challenge: CLI Command Parser
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine `enum`s, `switch` expressions, `int.TryParse`, `Dictionary<string, int>`, and ValueTuples to build a stateful **CLI Command Parser**.
=== task
1. Define `enum OpKind { Set, Add, Get, Unknown }`.
2. Write `OpKind ParseOp(string raw)` using a `switch` expression on `raw.Trim().ToUpper()`:
   - `"SET" => OpKind.Set`, `"ADD" => OpKind.Add`, `"GET" => OpKind.Get`, `_ => OpKind.Unknown`.
3. Write `(int Applied, string LastOutput) ExecuteBatch(List<string> lines, Dictionary<string, int> store)`:
   - Track `int applied = 0;` and `string last = "NONE";`.
   - For each line: split on `' '` (`RemoveEmptyEntries`), determine `op = ParseOp(parts[0])`.
   - If `op == OpKind.Set` and `parts.Length >= 3` and `int.TryParse(parts[2], out var v)`: set `store[parts[1]] = v; applied++;`.
   - If `op == OpKind.Add` and `parts.Length >= 3` and `int.TryParse(parts[2], out var d)`: set `store[parts[1]] = store.GetValueOrDefault(parts[1], 0) + d; applied++;`.
   - If `op == OpKind.Get` and `parts.Length >= 2`: set `last = store.TryGetValue(parts[1], out var val) ? $"{parts[1]}={val}" : $"{parts[1]}=missing"; applied++;`.
   - Return `(applied, last)`.
4. Run `ExecuteBatch` on `new List<string> { "SET x 10", "ADD x 5", "BAD cmd", "GET x" }` with an empty `Dictionary<string, int> store` and print `$"Applied={res.Applied} Last={res.LastOutput}"`.
=== hint
Use `line.Split(' ', StringSplitOptions.RemoveEmptyEntries)` so extra spaces don't create empty tokens.
=== starter
using System;
using System.Collections.Generic;

enum OpKind { Set, Add, Get, Unknown }

// Implement ParseOp and ExecuteBatch

var store = new Dictionary<string, int>();
var lines = new List<string> { "SET x 10", "ADD x 5", "BAD cmd", "GET x" };
var res = ExecuteBatch(lines, store);
Console.WriteLine($"Applied={res.Applied} Last={res.LastOutput}");
=== solution
using System;
using System.Collections.Generic;

enum OpKind { Set, Add, Get, Unknown }

OpKind ParseOp(string raw) => raw.Trim().ToUpper() switch
{
    "SET" => OpKind.Set,
    "ADD" => OpKind.Add,
    "GET" => OpKind.Get,
    _ => OpKind.Unknown
};

(int Applied, string LastOutput) ExecuteBatch(List<string> lines, Dictionary<string, int> store)
{
    int applied = 0;
    string last = "NONE";

    foreach (var line in lines)
    {
        var parts = line.Split(' ', StringSplitOptions.RemoveEmptyEntries);
        if (parts.Length == 0) continue;

        var op = ParseOp(parts[0]);
        switch (op)
        {
            case OpKind.Set:
                if (parts.Length >= 3 && int.TryParse(parts[2], out var setVal))
                {
                    store[parts[1]] = setVal;
                    applied++;
                }
                break;
            case OpKind.Add:
                if (parts.Length >= 3 && int.TryParse(parts[2], out var addVal))
                {
                    store[parts[1]] = store.GetValueOrDefault(parts[1], 0) + addVal;
                    applied++;
                }
                break;
            case OpKind.Get:
                if (parts.Length >= 2)
                {
                    last = store.TryGetValue(parts[1], out var found) ? $"{parts[1]}={found}" : $"{parts[1]}=missing";
                    applied++;
                }
                break;
        }
    }

    return (applied, last);
}

var store = new Dictionary<string, int>();
var lines = new List<string> { "SET x 10", "ADD x 5", "BAD cmd", "GET x" };
var res = ExecuteBatch(lines, store);
Console.WriteLine($"Applied={res.Applied} Last={res.LastOutput}");
=== tests
output | Executes valid CLI commands and skips invalid ones | Applied=3 Last=x=15
expr | Updates store and returns named ValueTuple | $var("store")["x"] === 15 && $var("res").Applied === 3 && $var("res").LastOutput === "x=15"
code | Uses enum, ValueTuple, switch, and int.TryParse | /\benum\s+OpKind\b[\s\S]*\(int\s+Applied[\s\S]*\bswitch\b[\s\S]*int\.TryParse\b/
