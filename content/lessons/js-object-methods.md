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
