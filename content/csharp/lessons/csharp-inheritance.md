---
title: Inheritance: virtual, override, base, and abstract
kind: theory_practice
xp: 10
---
=== theory
Use inheritance in C# to share common state and customize behavior in subclasses:
- `abstract class` cannot be instantiated directly and can declare `abstract` members that subclasses must `override`.
- Base methods marked `virtual` can be customized with `override` (and can call `base.Method()`).
- Subclass constructors chain to a base constructor with `: base(...)`.
=== task
1. Define `abstract class Notifier`:
   - `public string Channel { get; }`
   - Constructor `protected Notifier(string channel) { Channel = channel; }`
   - `public virtual string Prefix() => $"[{Channel}]";`
   - `public abstract string Format(string message);`
2. Define `class EmailNotifier : Notifier`:
   - Constructor `public EmailNotifier(string address) : base("EMAIL")` storing `public string Address { get; }`
   - Override `Prefix()` to return `$"{base.Prefix()}->{Address}"`
   - Override `Format(string message)` to return `$"{Prefix()}: {message}"`
3. Create `var mail = new EmailNotifier("ops@acme.dev");` and print `mail.Format("Deploy ok")`.
=== hint
Inside `EmailNotifier`, call `base.Prefix()` inside `override string Prefix()` to extend the base prefix.
=== starter
// Define abstract class Notifier and subclass EmailNotifier

var mail = new EmailNotifier("ops@acme.dev");
Console.WriteLine(mail.Format("Deploy ok"));
=== solution
abstract class Notifier
{
    public string Channel { get; }
    protected Notifier(string channel) { Channel = channel; }
    public virtual string Prefix() => $"[{Channel}]";
    public abstract string Format(string message);
}

class EmailNotifier : Notifier
{
    public string Address { get; }

    public EmailNotifier(string address) : base("EMAIL")
    {
        Address = address;
    }

    public override string Prefix() => $"{base.Prefix()}->{Address}";
    public override string Format(string message) => $"{Prefix()}: {message}";
}

var mail = new EmailNotifier("ops@acme.dev");
Console.WriteLine(mail.Format("Deploy ok"));
=== tests
output | Formats notification using base and override | [EMAIL]->ops@acme.dev: Deploy ok
expr | Calls overridden methods on subclass | $var("mail").Channel === "EMAIL" && $var("mail").Address === "ops@acme.dev"
code | Uses abstract class and virtual | /\babstract\s+class\b[\s\S]*\bvirtual\b/
code | Uses base constructor and override | /:\s*base\s*\([\s\S]*\boverride\b/
