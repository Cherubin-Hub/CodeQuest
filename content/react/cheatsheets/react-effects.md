## useEffect basics
```jsx
import { useState, useEffect } from "react";

useEffect(() => {
  document.title = `Coins: ${coins}`;   // runs after render
});
```

## Dependency array
```jsx
useEffect(() => { /* ... */ });          // after every render
useEffect(() => { /* ... */ }, []);      // once, after the first render
useEffect(() => { /* ... */ }, [song]);  // first render + when song changes
```

| Second argument | Runs |
| --- | --- |
| none | after every render |
| `[]` | once |
| `[a, b]` | when `a` or `b` changed |

## Cleanup
```jsx
useEffect(() => {
  const id = setInterval(() => {
    setSeconds((s) => s + 1);            // updater form: always the latest value
  }, 1000);
  return () => clearInterval(id);        // runs on unmount / before re-running
}, []);
```

## Effect that only sometimes starts work
```jsx
useEffect(() => {
  if (!running) return;                  // nothing to start, nothing to clean up
  const id = setInterval(tick, 1000);
  return () => clearInterval(id);
}, [running]);
```

## Refs
```jsx
import { useRef } from "react";

const inputRef = useRef(null);           // { current: null }
<input ref={inputRef} />
<button onClick={() => inputRef.current.focus()}>Edit</button>
```

| | State | Ref |
| --- | --- | --- |
| Changing it re-renders? | yes | no |
| Use for | what's on screen | DOM elements, behind-the-scenes values |
