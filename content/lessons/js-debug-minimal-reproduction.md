---
title: Reduce a Bug to Its First Wrong Value
kind: theory_practice
---
=== theory
When a large program fails, isolate a small pure function that reproduces the problem. Check inputs and intermediate values before adding unrelated changes. A regression test should fail with the original bug and pass with the repair. Here the program accidentally joins strings before numeric conversion, a common issue at form boundaries.
=== task
Repair invoiceTotal(priceText,quantityText) to validate both complete numeric strings, return price*quantity as a number, and throw Error for blank, nonfinite, negative price or noninteger quantity. Quantity may be zero.
=== hint
Convert each nonblank field separately before multiplication, then validate the resulting numbers.
=== starter
function invoiceTotal(priceText,quantityText){return Number(priceText+quantityText);}
=== solution
function invoiceTotal(priceText, quantityText) {
    if (typeof priceText !== "string" || typeof quantityText !== "string" || !priceText.trim() || !quantityText.trim())
        throw new Error("Invalid input");
    const price = Number(priceText), quantity = Number(quantityText);
    if (!Number.isFinite(price) || price < 0 || !Number.isSafeInteger(quantity) || quantity < 0)
        throw new Error("Invalid input");
    return price * quantity;
}
=== tests
expr | Calculates after conversion | invoiceTotal("2.5","4")===10&&invoiceTotal("0","3")===0
expr | Rejects incomplete and invalid inputs | (()=>{let n=0;for(const pair of [["","2"],["2x","3"],["2","1.5"],["-1","2"]])try{invoiceTotal(...pair);}catch{n++;}return n===4;})()
