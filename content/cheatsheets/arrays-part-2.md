## Looping
```js
for (let i = 0; i < arr.length; i++) {
  console.log(i, arr[i]);       // index + item
}

arr.forEach((item, index) => {
  console.log(index, item);
});

for (const item of arr) {
  console.log(item);            // just the values
}
```

## slice (copy, original unchanged)
```js
arr.slice(1, 3); // items at index 1 and 2
arr.slice(2);    // from index 2 to the end
arr.slice(-2);   // last two items
arr.slice();     // full copy
```

## splice (changes the original)
```js
arr.splice(2, 1);         // remove 1 item at index 2
arr.splice(1, 0, "new");  // insert at index 1
arr.splice(3, 1, "swap"); // replace item at index 3
// returns an array of the removed items
```

## sort & reverse (both change the original)
```js
words.sort();               // alphabetical
nums.sort((a, b) => a - b); // smallest first
nums.sort((a, b) => b - a); // largest first
arr.reverse();              // flip the order
```
Without a compare function, numbers sort as text: `[100, 25, 9]`.
