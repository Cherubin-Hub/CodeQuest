---
title: Derived State
kind: theory_practice
---
=== theory
Not every value needs its own `useState`. If you can **calculate** something from state you already have, just calculate it during render:

```jsx
const [message, setMessage] = useState("");
const charsLeft = 40 - message.length;   // derived, not stored
```

Every time `message` changes, the component runs again and `charsLeft` is worked out fresh. It can never be out of date.

Storing it in a second state is a classic bug: you have to remember to update both every time, and when you forget, the screen shows two values that disagree. Rule of thumb: **keep the smallest state you need, and derive the rest.**
=== task
You're writing a postcard from space, limited to 40 characters. The starter stores `charsLeft` in its own state and forgets to update it. Fix it:

1. Remove the `charsLeft` state and compute `charsLeft` as `40 - message.length`.
2. Also derive `tooLong` (true when `charsLeft` is below 0).
3. The `<p className="left">` shows `X characters left` normally, or `Too long by N characters` when the message is too long (e.g. 45 characters → `Too long by 5 characters`).
4. The **Send** button is `disabled` when the message is empty or too long.
=== hint
`<button disabled={message === "" || tooLong}>Send</button>`, and use a ternary for the paragraph. `-charsLeft` turns a negative number positive.
=== starter
import { useState } from "react";

function App() {
  const [message, setMessage] = useState("");
  const [charsLeft, setCharsLeft] = useState(40);

  return (
    <div>
      <h2>Postcard from Space</h2>
      <input value={message} onChange={(e) => setMessage(e.target.value)} />
      <p className="left">{charsLeft} characters left</p>
      <button>Send</button>
    </div>
  );
}
=== solution
import { useState } from "react";

function App() {
  const [message, setMessage] = useState("");
  const charsLeft = 40 - message.length;
  const tooLong = charsLeft < 0;

  return (
    <div>
      <h2>Postcard from Space</h2>
      <input value={message} onChange={(e) => setMessage(e.target.value)} />
      <p className="left">
        {tooLong ? `Too long by ${-charsLeft} characters` : `${charsLeft} characters left`}
      </p>
      <button disabled={message === "" || tooLong}>Send</button>
    </div>
  );
}
=== tests
expr | Counts down as you type | (await type("input", "Hi from Mars"), text(".left") === "28 characters left") && (await type("input", "Hi"), text(".left") === "38 characters left")
expr | Shows how much too long the message is | (await type("input", "x".repeat(45)), text(".left") === "Too long by 5 characters")
expr | Send is disabled when empty or too long | $("button").disabled === true && (await type("input", "x".repeat(41)), $("button").disabled === true)
expr | Send is enabled for a normal message | (await type("input", "Greetings, Earth!"), $("button").disabled === false)
nocode | No extra state for charsLeft | /setCharsLeft/
