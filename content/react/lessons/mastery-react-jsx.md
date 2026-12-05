---
title: Mastery Challenge
kind: mastery
---
=== theory
Time to put every JSX skill together: braces, attributes, `className`, inline styles, self-closing tags and comments. You're building the profile card for an arcade champion. Read the task carefully, because every text has to match exactly.
=== task
The starter defines `player`, `score`, `lives` and `avatar`. Make `App` return a `<div>` with `className` `profile-card` and the inline style `border` `2px solid purple`, containing:

1. an `<h2>` showing `player` in upper case, using `player.toUpperCase()` (`PIXEL PIRATE`)
2. an `<img />` with `src` set to `avatar` and `alt` set to `player`
3. a `<p>` with `className` `score` that reads `Score: 4200`, using `score`
4. a `<p>` that reads `Bonus: 420`, computing `score / 10` in braces
5. a `<p>` that reads `Lives: 3`, using `lives`, styled with `color` `red`
6. a JSX comment anywhere inside the card
=== hint
Remember `style={{ ... }}` with camelCase names, and close the `<img />` tag.
=== starter
function App() {
  const player = "Pixel Pirate";
  const score = 4200;
  const lives = 3;
  const avatar = "https://example.com/pirate.png";
  // Build the profile card here
  return null;
}
=== solution
function App() {
  const player = "Pixel Pirate";
  const score = 4200;
  const lives = 3;
  const avatar = "https://example.com/pirate.png";
  return (
    <div className="profile-card" style={{ border: "2px solid purple" }}>
      {/* Arcade champion card */}
      <h2>{player.toUpperCase()}</h2>
      <img src={avatar} alt={player} />
      <p className="score">Score: {score}</p>
      <p>Bonus: {score / 10}</p>
      <p style={{ color: "red" }}>Lives: {lives}</p>
    </div>
  );
}
=== tests
expr | Card has className and border | $("div.profile-card") !== null && $("div.profile-card").style.border === "2px solid purple"
expr | Heading is the player in upper case | text("h2") === "PIXEL PIRATE"
expr | Image uses avatar and player | $("img") !== null && $("img").getAttribute("src") === "https://example.com/pirate.png" && $("img").getAttribute("alt") === "Pixel Pirate"
expr | Score and bonus are shown | text("p.score") === "Score: 4200" && $$("p").some(p => text(p) === "Bonus: 420")
expr | Lives are red | $$("p").some(p => text(p) === "Lives: 3" && p.style.color === "red")
code | Uses toUpperCase and a JSX comment | /^(?=[\s\S]*toUpperCase\(\))(?=[\s\S]*\{\s*\/\*[\s\S]*?\*\/\s*\})/
