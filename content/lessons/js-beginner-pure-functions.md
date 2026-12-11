---
title: Keep a Calculation Free of Hidden State
kind: theory_practice
---
=== theory
A function that changes outside state is harder to predict. A pure calculation uses its arguments and returns a result without changing them. You can call it repeatedly and get the same answer for the same inputs. Not every operation can be pure, but separating calculations from printing and storage simplifies debugging.
=== task
Write discountedPrice(price,percent) returning price minus the requested percentage. Do not change the outside variable originalPrice. Percent is from 0 to 100.
=== hint
Return price - price * percent / 100 without assigning to outside variables.
=== starter
const originalPrice=100;
function discountedPrice(price,percent){
 // Calculate from the parameters only.
}
=== solution
const originalPrice = 100;
function discountedPrice(price, percent) {
    return price - price * percent / 100;
}
=== tests
expr | Uses each input without accumulated state | discountedPrice(80,25)===60&&discountedPrice(80,25)===60&&discountedPrice(30,0)===30
expr | Preserves outside state and handles full discount | originalPrice===100&&discountedPrice(55,100)===0
