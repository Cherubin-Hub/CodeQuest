---
title: Where Links Go
kind: theory_practice
---
=== theory
Links can do more than open another page:

```html
<a href="https://example.com/ferries" target="_blank" rel="noopener">Ferry timetable</a>
<a href="#food">Skip to local food</a>
<a href="mailto:hello@example.com">Email us</a>

<h2 id="food">Local food</h2>
```

- `target="_blank"` opens the link in a **new tab**. Always add `rel="noopener"` with it: this stops the new page from getting any control over yours. Use new tabs sparingly, since visitors can choose to open one themselves.
- An `href` starting with `#` is a **jump link**. It scrolls to the element whose `id` attribute matches, on the same page. Each `id` must be unique on a page.
- `mailto:` opens the visitor's email app with the address already filled in.
=== task
1. Give the `Packing tips` heading the attribute `id="packing"`.
2. In the first paragraph, after `Short on time?`, add a link with the text `Jump to packing tips` and `href="#packing"`.
3. Make the existing `Book a train` link open in a new tab with `target="_blank"` and `rel="noopener"`.
4. In the last paragraph, add a link with the text `Email the guide` and `href="mailto:guide@example.com"`.
=== hint
The heading becomes `<h2 id="packing">Packing tips</h2>`, and the jump link points at it with `href="#packing"`.
=== starter
<h1>Lisbon in Three Days</h1>
<!-- Task 2: add the jump link inside this paragraph -->
<p>Short on time? </p>
<p>Start your trip the easy way. <a href="https://example.com/trains">Book a train</a></p>
<!-- Task 1: give this heading an id -->
<h2>Packing tips</h2>
<p>Bring comfy shoes: the city is built on seven hills.</p>
<!-- Task 4: add the email link inside this paragraph -->
<p>Questions? </p>
=== solution
<h1>Lisbon in Three Days</h1>
<p>Short on time? <a href="#packing">Jump to packing tips</a></p>
<p>Start your trip the easy way. <a href="https://example.com/trains" target="_blank" rel="noopener">Book a train</a></p>
<h2 id="packing">Packing tips</h2>
<p>Bring comfy shoes: the city is built on seven hills.</p>
<p>Questions? <a href="mailto:guide@example.com">Email the guide</a></p>
=== tests
expr | The Packing tips heading has id="packing" | text("h2#packing") === "Packing tips"
expr | A link with the text Jump to packing tips points to #packing | text('a[href="#packing"]') === "Jump to packing tips"
expr | The train link opens in a new tab with rel="noopener" | attr('a[href="https://example.com/trains"]', "target") === "_blank" && /\bnoopener\b/.test(attr('a[href="https://example.com/trains"]', "rel") || "")
expr | A link with the text Email the guide uses mailto:guide@example.com | text('a[href="mailto:guide@example.com"]') === "Email the guide"
