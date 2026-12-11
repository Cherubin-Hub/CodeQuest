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
useEffect(() => { /* ... */ }, []);      // after mounting; cleanup runs on unmount
useEffect(() => { /* ... */ }, [song]);  // first render + when song changes
```

| Second argument | Runs |
| --- | --- |
| none | after every render |
| `[]` | setup on mount, cleanup on unmount |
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

Development Strict Mode can run an extra setup → cleanup → setup cycle to check that synchronization is reversible. Empty dependencies do not guarantee that setup runs only once for the lifetime of an application. List every reactive dependency; calculate derived render values without an effect.
