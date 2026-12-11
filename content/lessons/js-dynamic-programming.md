---
title: Reuse Subproblems with Dynamic Programming
kind: theory_practice
---
=== theory
Dynamic programming stores answers to overlapping subproblems. For minimum coin change, let best[t] be the smallest number of coins needed for total t. best[0]=0; unreachable totals start at Infinity. For each total, consider taking each coin and reuse best[t-coin]. This costs O(amount * numberOfCoins) time and O(amount) space.
=== task
Write `minCoins(coins,amount)` for positive integer coin values and a nonnegative integer amount. Each coin may be used any number of times. Return the minimum count or -1 when impossible. A zero amount returns 0 even with no coins. Input is already valid; do not use a greedy-only solution.
=== hint
Start best[0] at zero and other totals at Infinity. For every total, consider best[total-coin]+1 for each usable coin.
=== starter
function minCoins(coins,amount) {
  // Build best answers from 0 to amount.
}
=== solution
function minCoins(coins, amount) {
    const best = Array(amount + 1).fill(Infinity);
    best[0] = 0;
    for (let total = 1; total <= amount; total++)
        for (const coin of coins)
            if (coin <= total)
                best[total] = Math.min(best[total], best[total - coin] + 1);
    return best[amount] === Infinity ? -1 : best[amount];
}
=== tests
expr | Handles a greedy counterexample | minCoins([1,3,4],6)===2&&minCoins([1,5,10],18)===5
expr | Distinguishes impossible and zero | minCoins([2],3)===-1&&minCoins([],0)===0&&minCoins([],3)===-1
=== quiz
? With coins `[1, 3, 4]` and amount `6`, how many coins does "always take the largest coin" use?
+ `3`
- `2`
- `6`
> Greedy takes 4 + 1 + 1. The best answer is 3 + 3, two coins, which is why greedy alone fails.

? What is `best[0]`, and why?
- `1`, because one coin is the minimum
+ `0`, because no coins are needed to make zero
- `Infinity`, because zero is unreachable
> This base case lets `best[t - coin] + 1` work when a coin equals the total exactly.

? What does this print?
```js
console.log(Math.min(Infinity + 1, 3));
```
- `Infinity`
- `NaN`
+ `3`
> `Infinity + 1` is still `Infinity`, so unreachable totals never win a `Math.min` against a real count.

? With coins `[1, 3, 4]`, `best[5] = 2`, `best[3] = 1` and `best[2] = 2`. What is `best[6]`?
+ `2`
- `3`
- `1`
> Try each coin: best[5]+1 = 3, best[3]+1 = 2, best[2]+1 = 3. The minimum is 2.

? After filling the table, `best[amount]` is still `Infinity`. What should be returned?
- `Infinity`
+ `-1`
- `0`
> Infinity means no combination reached the amount, which the contract reports as -1.
