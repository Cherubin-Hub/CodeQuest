---
title: Extend a Class and Override a Method
kind: theory_practice
---
=== theory
A subclass uses `extends` to reuse another class's interface and behavior. Its constructor must call `super(...)` before reading `this`. An overriding method can call `super.method()` to reuse the parent implementation. Inheritance is useful when the child can honor the parent's contract; otherwise composition is often clearer. Avoid deep hierarchies created only to share a few lines of code.

```js
class Notice {
  constructor(text) { this.text = text; }
  render() { return this.text; }
}
```
=== task
Given `Notice`, implement `UrgentNotice extends Notice`. Accept `(text, priority)`, initialize the parent text, and store priority. Override `render()` to return `[<priority>] <parent rendering>`. Use `super.render()` and preserve the Notice interface.
=== hint
Call super(text) first in the constructor; the override adds a prefix to super.render().
=== starter
class Notice {
  constructor(text) { this.text = text; }
  render() { return this.text; }
}
// Define UrgentNotice here.
=== solution
class Notice {
    constructor(text) {
        this.text = text;
    }
    render() {
        return this.text;
    }
}
class UrgentNotice extends Notice {
    constructor(text, priority) {
        super(text);
        this.priority = priority;
    }
    render() {
        return `[${this.priority}] ${super.render()}`;
    }
}
=== tests
expr | Honors the parent interface | (() => { const n = new UrgentNotice("Deploy", "high"); return n instanceof Notice && n.render() === "[high] Deploy"; })()
expr | Uses current inherited state | (() => { const n = new UrgentNotice("Old", "low"); n.text = "New"; return n.render() === "[low] New"; })()
code | Reuses parent rendering | /super[.]render[(]/
