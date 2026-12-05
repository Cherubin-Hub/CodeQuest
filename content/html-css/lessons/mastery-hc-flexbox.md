---
title: Mastery Challenge
kind: mastery
---
=== theory
Almost every website has one: a **navigation bar** with the logo on the left and the links on the right. With flexbox it takes just a few rules, and now you know all of them.

You'll need two flex containers: the bar itself (to push the logo and the menu apart) and the list of links (to line them up in a row). Show off what you learned!
=== task
Style the Pixel Pantry top bar:

1. `.topbar`: `display: flex`, `justify-content: space-between`, `align-items: center`, `padding: 12px 24px` and `background-color: #1e1b4b`.
2. `.nav-links`: `display: flex`, `gap: 20px`, `list-style: none`, `margin: 0` and `padding: 0`.
3. `.topbar a`: `color: #ffffff` and `text-decoration: none`.
=== hint
`.topbar` spreads out the logo and the `nav`; `.nav-links` lines up the `li` items inside the `nav`.
=== starter
<style>
  .logo {
    font-weight: bold;
    font-size: 1.25rem;
  }

  /* Build the nav bar here */
</style>

<header class="topbar">
  <a class="logo" href="#home">Pixel Pantry</a>
  <nav>
    <ul class="nav-links">
      <li><a href="#games">Games</a></li>
      <li><a href="#deals">Deals</a></li>
      <li><a href="#forum">Forum</a></li>
    </ul>
  </nav>
</header>
=== solution
<style>
  .logo {
    font-weight: bold;
    font-size: 1.25rem;
  }

  .topbar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px 24px;
    background-color: #1e1b4b;
  }

  .nav-links {
    display: flex;
    gap: 20px;
    list-style: none;
    margin: 0;
    padding: 0;
  }

  .topbar a {
    color: #ffffff;
    text-decoration: none;
  }
</style>

<header class="topbar">
  <a class="logo" href="#home">Pixel Pantry</a>
  <nav>
    <ul class="nav-links">
      <li><a href="#games">Games</a></li>
      <li><a href="#deals">Deals</a></li>
      <li><a href="#forum">Forum</a></li>
    </ul>
  </nav>
</header>
=== tests
expr | .topbar is flex with space-between and centered items | css(".topbar", "display") === "flex" && css(".topbar", "justify-content") === "space-between" && css(".topbar", "align-items") === "center"
expr | .topbar has padding 12px 24px and a #1e1b4b background | css(".topbar", "padding") === "12px 24px" && color(css(".topbar", "background-color")) === "#1e1b4b"
expr | .nav-links is flex with gap: 20px | css(".nav-links", "display") === "flex" && css(".nav-links", "gap") === "20px"
expr | .nav-links has no bullets, margin or padding | css(".nav-links", "list-style") === "none" && ["0", "0px"].includes(css(".nav-links", "margin")) && ["0", "0px"].includes(css(".nav-links", "padding"))
expr | .topbar a links are white with no underline | color(css(".topbar a", "color")) === "#ffffff" && css(".topbar a", "text-decoration") === "none"
