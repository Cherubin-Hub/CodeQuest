---
title: Read Shared Values with Context
kind: theory_practice
xp: 20
gems: 5
---
=== theory
Context supplies a value to descendants without passing it through every intermediate component. A consumer reads the closest provider above it. The createContext default applies only when no provider exists. Prefer props when the relationship is local; context is useful for values needed across a subtree.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
Create ThemeContext with default "light". ThemeLabel reads it and displays #theme. App supplies theme state through ThemeContext.Provider and #toggle switches light/dark. ThemeLabel must also work alone with its default.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React, { useState, createContext } from "react";
const ThemeContext = createContext("light");
function ThemeLabel() {
  return <p id="theme">light</p>;
}
function App() {
  const [theme, setTheme] = useState("light");
  return (
    <ThemeContext.Provider value={theme}>
      <ThemeLabel />
      <button
        id="toggle"
        onClick={() => setTheme((t) => (t === "light" ? "dark" : "light"))}
      >
        Toggle
      </button>
    </ThemeContext.Provider>
  );
}
=== solution
import React, { useState, createContext, useContext } from "react";
const ThemeContext = createContext("light");
function ThemeLabel() {
  const theme = useContext(ThemeContext);
  return <p id="theme">{theme}</p>;
}
function App() {
  const [theme, setTheme] = useState("light");
  return (
    <ThemeContext.Provider value={theme}>
      <ThemeLabel />
      <button
        id="toggle"
        onClick={() => setTheme((t) => (t === "light" ? "dark" : "light"))}
      >
        Toggle
      </button>
    </ThemeContext.Provider>
  );
}
=== tests
expr | Provider value updates consumers | text("#theme")==="light" && (await click("#toggle"),text("#theme")==="dark")
expr | No provider uses default | (await render(ThemeLabel),text("#theme")==="light")
