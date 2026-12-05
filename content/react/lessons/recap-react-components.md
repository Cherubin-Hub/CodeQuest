---
title: Recap: Components
kind: mastery
---
=== theory
Quick recap of this chapter:

- A component is a function with a **capital** name that returns JSX.
- You use it like a tag: `<Banner />`.
- Components can render other components, forming a **tree**.
- The same component can be used many times, and every copy updates when you change it.

Let's combine all three ideas in one small page.
=== task
Build a weekend playlist page:

1. `Song` returns an `<li>` with the text `Lo-fi Rainy Day`
2. `Playlist` returns a `<ul>` with `className` `playlist` containing **three** `<Song />` components
3. `Header` returns an `<h2>` with the text `Weekend Mix`
4. `App` returns a `<section>` that renders `<Header />` and then `<Playlist />`
=== hint
`Playlist` reuses `Song` three times; `App` only needs `Header` and `Playlist`.
=== starter
// Create Song, Playlist and Header here

function App() {
  return (
    <section>
      {/* Use Header and Playlist */}
    </section>
  );
}
=== solution
function Song() {
  return <li>Lo-fi Rainy Day</li>;
}

function Playlist() {
  return (
    <ul className="playlist">
      <Song />
      <Song />
      <Song />
    </ul>
  );
}

function Header() {
  return <h2>Weekend Mix</h2>;
}

function App() {
  return (
    <section>
      <Header />
      <Playlist />
    </section>
  );
}
=== tests
expr | Song returns the list item | typeof Song === "function" && (await render(Song), text("li") === "Lo-fi Rainy Day")
expr | Playlist has three songs | typeof Playlist === "function" && (await render(Playlist), $$("ul.playlist > li").length === 3)
expr | Header shows the title | typeof Header === "function" && (await render(Header), text("h2") === "Weekend Mix")
expr | App shows the header and playlist | text("section > h2") === "Weekend Mix" && $$("section > ul.playlist > li").length === 3
code | App uses Header and Playlist | /function App[\s\S]*<Header\s*\/>[\s\S]*<Playlist\s*\/>/
