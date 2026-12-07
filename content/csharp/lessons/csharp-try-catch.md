---
title: try, catch, finally, and Standard Exceptions
kind: theory_practice
xp: 10
---
=== theory
C# uses `try` / `catch` / `finally` and `throw` to handle runtime errors cleanly:
- `ArgumentException` for invalid arguments
- `InvalidOperationException` when an object's state prevents an operation
- `KeyNotFoundException` when a dictionary key is missing
- Read `ex.Message` to inspect the error description, and use `finally` for cleanup that must always run.
=== task
1. Write `int LookupPort(Dictionary<string, int> ports, string service)`:
   - If `string.IsNullOrWhiteSpace(service)`, `throw new ArgumentException("Service name required");`.
   - If `!ports.TryGetValue(service, out var port)`, `throw new KeyNotFoundException($"Unknown service: {service}");`.
   - Return `port`.
2. Create `var ports = new Dictionary<string, int> { ["http"] = 80, ["https"] = 443 };`.
3. Call `LookupPort(ports, "ssh")` inside `try / catch (KeyNotFoundException ex) / finally` — print `$"Missing: {ex.Message}"` in `catch` and `"Cleanup"` in `finally`.
4. Also catch `ArgumentException` when calling `LookupPort(ports, " ")` and print `$"BadArg: {ex.Message}"`.
=== hint
Place specific `catch (ArgumentException ex)` and `catch (KeyNotFoundException ex)` blocks before any general `catch (Exception ex)` block.
=== starter
using System;
using System.Collections.Generic;

int LookupPort(Dictionary<string, int> ports, string service)
{
    // Validate service and look up port or throw KeyNotFoundException
    return 0;
}

var ports = new Dictionary<string, int> { ["http"] = 80, ["https"] = 443 };

// Test LookupPort(ports, "ssh") with try/catch/finally and LookupPort(ports, " ") with try/catch
=== solution
using System;
using System.Collections.Generic;

int LookupPort(Dictionary<string, int> ports, string service)
{
    if (string.IsNullOrWhiteSpace(service))
    {
        throw new ArgumentException("Service name required");
    }
    if (!ports.TryGetValue(service, out var port))
    {
        throw new KeyNotFoundException($"Unknown service: {service}");
    }
    return port;
}

var ports = new Dictionary<string, int> { ["http"] = 80, ["https"] = 443 };

try
{
    Console.WriteLine(LookupPort(ports, "ssh"));
}
catch (KeyNotFoundException ex)
{
    Console.WriteLine($"Missing: {ex.Message}");
}
finally
{
    Console.WriteLine("Cleanup");
}

try
{
    Console.WriteLine(LookupPort(ports, " "));
}
catch (ArgumentException ex)
{
    Console.WriteLine($"BadArg: {ex.Message}");
}
=== tests
output | Catches KeyNotFoundException, runs finally, and catches ArgumentException | Missing: Unknown service: ssh\nCleanup\nBadArg: Service name required
expr | Returns port for valid service | $call("LookupPort", { http: 80 }, "http") === 80
code | Uses ArgumentException, KeyNotFoundException, catch, and finally | /\bArgumentException\b[\s\S]*\bKeyNotFoundException\b[\s\S]*\bfinally\b/
