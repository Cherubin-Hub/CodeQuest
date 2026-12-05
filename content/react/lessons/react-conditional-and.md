---
title: Show It or Skip It with &&
kind: theory_practice
---
=== theory
Sometimes there's no "else": you either show something or show nothing. For that, use `&&`:

```jsx
function Backpack({ hasMap }) {
  return (
    <div>
      <h2>Backpack</h2>
      {hasMap && <p>You carry a treasure map.</p>}
    </div>
  );
}
```

If `hasMap` is `true`, the `<p>` appears. If it's `false`, React renders nothing there.

**Watch out for numbers!** React skips `false`, `null` and `undefined`, but it *does* print the number `0`. So this has a bug:

```jsx
{coins && <p>You have {coins} coins</p>}
```

When `coins` is `0`, the Preview shows a lonely `0`. Fix it by making the left side a real true/false comparison: `{coins > 0 && ...}`.
=== task
The `Inbox` component receives an `unread` prop (a number). Right now, with `unread={0}`, a stray `0` shows up in the Preview.

Fix it so that:

- the `<h2>Inbox</h2>` heading always shows
- a `<p>` with the text `You have N new messages` (N is the `unread` number) appears **only** when `unread` is greater than `0`
- when `unread` is `0`, nothing else is rendered (no `<p>`, no `0`)

Keep using `&&`.
=== hint
Change the left side of `&&` to a comparison: `unread > 0`.
=== starter
function Inbox({ unread }) {
  return (
    <div>
      <h2>Inbox</h2>
      {/* Fix this line so 0 doesn't appear */}
      {unread && <p>You have {unread} new messages</p>}
    </div>
  );
}

function App() {
  return <Inbox unread={0} />;
}
=== solution
function Inbox({ unread }) {
  return (
    <div>
      <h2>Inbox</h2>
      {unread > 0 && <p>You have {unread} new messages</p>}
    </div>
  );
}

function App() {
  return <Inbox unread={0} />;
}
=== tests
expr | 3 unread shows the message | (await render(Inbox, { unread: 3 }), text("p") === "You have 3 new messages")
expr | 12 unread shows the message | (await render(Inbox, { unread: 12 }), text("p") === "You have 12 new messages")
expr | 0 unread shows only the heading (no stray 0) | (await render(Inbox, { unread: 0 }), $("p") === null && text() === "Inbox")
code | Uses && | /&&/
