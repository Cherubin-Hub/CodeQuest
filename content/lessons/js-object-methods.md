---
title: Define a Method before Learning this
kind: theory_practice
---
=== theory
An object can store a function as a property. Calling a method with `record.method()` passes a receiver; this is the object used for that call. An arrow method does not receive a fresh this, so use a regular method when its behavior depends on the receiver. Later you will preserve the receiver when passing methods as callbacks.
=== task
Create makeRectangle(width,height) returning an object with width, height and a regular area() method using this. Updating the returned width should change area().
=== hint
Return an object whose method reads this.width and this.height.
=== starter
function makeRectangle(width,height){}
=== solution
function makeRectangle(width, height) {
    return { width, height, area() {
            return this.width * this.height;
        } };
}
=== tests
expr | Uses live receiver values | (()=>{const r=makeRectangle(3,4);if(r.area()!==12)return false;r.width=5;return r.area()===20;})()
expr | Keeps separate records | makeRectangle(2,7).area()===14&&makeRectangle(0,4).area()===0

=== quiz
? What does `rect.area()` return here?
```js
const rect = {
  w: 2,
  area() {
    return this.w * 3;
  },
};
```
- `NaN`
+ `6`
- `undefined`
> Called as `rect.area()`, `this` is `rect`, so `this.w` is `2`.

? In the call `rect.area()`, what is `this`?
- The `area` function
- The global object
+ `rect`
> The object before the dot is the receiver, and it becomes `this`.

? Continuing the example, what does `rect.area()` return after `rect.w = 5;`?
- `6`
+ `15`
- `2`
> The method reads `this.w` when it runs, so it sees the updated value.

? Why should `area` not be written as an arrow function?
- Arrow functions can't return values
+ Arrow functions don't get their own `this`, so `this` would not be the object
- Arrow functions can't be stored in objects
> A regular method receives the object as `this`; an arrow function keeps `this` from the surrounding code.
