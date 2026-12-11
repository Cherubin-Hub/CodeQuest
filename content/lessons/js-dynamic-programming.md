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
