---
title: Budget Gift Finder
kind: mastery
---
=== theory
🎁 A gift shop app sorts its catalog by price, instantly tells shoppers how many items fit their budget, and suggests the best pair of gifts for a fixed amount. Combine a stable merge sort, binary search, and two pointers, each with the complexity you learned.
=== task
Items are `{ name, price }` with integer prices in cents.

1. `sortByPrice(items)` returns a new array sorted by ascending price. Keep equal prices in their original order. Do not use `sort`/`toSorted` and do not mutate the input.
2. `countAffordable(sorted, budget)` returns how many items cost **at most** `budget`, using binary search (O(log n) reads).
3. `bestPair(sorted, budget)` uses two pointers to find two **different** items whose total is as large as possible without exceeding `budget`. Return their names `[cheaper, pricier]` (in sorted order), or `null` when no pair fits. On equal totals keep the first pair you find.

The starter prints:

```
Pen, Mug, Cap, Book, Lamp
3
Mug + Book
null
```
=== hint
For counting, search for the first index whose price is greater than the budget; that index is the count. For the pair, record a candidate whenever the sum fits, then move `left` right; otherwise move `right` left.
=== starter
const items = [
  { name: "Mug", price: 800 },
  { name: "Pen", price: 150 },
  { name: "Lamp", price: 2500 },
  { name: "Book", price: 1200 },
  { name: "Cap", price: 800 },
];

function sortByPrice(items) {
  // Your code here
}

function countAffordable(sorted, budget) {
  // Your code here
}

function bestPair(sorted, budget) {
  // Your code here
}

const sorted = sortByPrice(items);
console.log(sorted.map(item => item.name).join(", "));
console.log(countAffordable(sorted, 800));
console.log(bestPair(sorted, 2000)?.join(" + "));
console.log(bestPair(sorted, 200));
=== solution
const items = [
  { name: "Mug", price: 800 },
  { name: "Pen", price: 150 },
  { name: "Lamp", price: 2500 },
  { name: "Book", price: 1200 },
  { name: "Cap", price: 800 },
];

function sortByPrice(items) {
  if (items.length < 2) return [...items];
  const mid = Math.floor(items.length / 2);
  const left = sortByPrice(items.slice(0, mid));
  const right = sortByPrice(items.slice(mid));
  const merged = [];
  let i = 0, j = 0;
  while (i < left.length && j < right.length) {
    merged.push(right[j].price < left[i].price ? right[j++] : left[i++]);
  }
  return merged.concat(left.slice(i), right.slice(j));
}

function countAffordable(sorted, budget) {
  let low = 0, high = sorted.length;
  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    if (sorted[mid].price <= budget) low = mid + 1;
    else high = mid;
  }
  return low;
}

function bestPair(sorted, budget) {
  let left = 0, right = sorted.length - 1, best = null, bestSum = -Infinity;
  while (left < right) {
    const sum = sorted[left].price + sorted[right].price;
    if (sum <= budget) {
      if (sum > bestSum) {
        bestSum = sum;
        best = [sorted[left].name, sorted[right].name];
      }
      left++;
    } else {
      right--;
    }
  }
  return best;
}

const sorted = sortByPrice(items);
console.log(sorted.map(item => item.name).join(", "));
console.log(countAffordable(sorted, 800));
console.log(bestPair(sorted, 2000)?.join(" + "));
console.log(bestPair(sorted, 200));
=== tests
nocode | Sorts without built-in sorting | /[.](sort|toSorted)[(]/
output | Prints the sorted catalog, count and best pair | Pen, Mug, Cap, Book, Lamp\n3\nMug + Book\nnull
expr | Sorts stably without mutating | (()=>{const a=[{name:"a",price:5},{name:"b",price:1},{name:"c",price:5},{name:"d",price:0}];const s=sortByPrice(a);return s.map(x=>x.name).join("")==="dbac"&&a[0].name==="a"&&s!==a&&sortByPrice([]).length===0;})()
expr | Counts affordable items at the boundaries | (()=>{const s=[100,200,200,300].map((price,i)=>({name:"i"+i,price}));return countAffordable(s,200)===3&&countAffordable(s,99)===0&&countAffordable(s,300)===4&&countAffordable([],5)===0;})()
expr | Uses logarithmic reads when counting | (()=>{let reads=0;const data=Array.from({length:4096},(_,i)=>({name:"n"+i,price:i}));const p=new Proxy(data,{get(t,k){if(/^\d+$/.test(String(k)))reads++;return t[k];}});return countAffordable(p,3000)===3001&&reads<80;})()
expr | Picks the best distinct pair | (()=>{const s=[100,300,300,900].map((price,i)=>({name:"i"+i,price}));return bestPair(s,600).join()==="i1,i2"&&bestPair(s,1000).join()==="i0,i3"&&bestPair([{name:"solo",price:1}],5)===null;})()
