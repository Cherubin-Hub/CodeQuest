---
title: Final Project: Portfolio Page
kind: project
xp: 100
gems: 25
---
=== theory
This is the **final project of the Beginner level**. Pass it and the whole level is complete!

You'll build a one-page **personal portfolio** from an almost empty editor. It's the kind of page a developer sends to show who they are and what they've made:

- a **header** with your name and a **nav** that links to each section
- an **about** section with a photo and a short intro
- a **projects** section with a **grid of cards**
- a **contact form** with labelled fields and a send button
- a **footer**

Then you'll style it: brand colors in **CSS variables**, a **flexbox** header, a **grid** of project cards, a smooth **hover transition** on the cards, and a **media query** that stacks everything on small screens.

This project pulls together almost everything from the Beginner level: semantic structure, links and images, forms and labels, CSS basics, the box model, selectors, flexbox, grid, responsive design and transitions.

A few tips:

- **Build the HTML first**, section by section, and check the Preview before writing any CSS.
- **Use the ids and classes exactly as written** in the task. The tests look for them by name.
- **Put the media query last** in your `<style>` block, so its rules win on small screens.
=== task
Build the page in the editor. The tests check these requirements:

1. A `<header>` that contains an `<h1>` with your name and a `<nav>` with links to `#about`, `#projects` and `#contact`.
2. A `<main>` holding three sections: `<section id="about">`, `<section id="projects">` and `<section id="contact">`.
3. Inside `#about`: an `<img>` with a non-empty `alt` and a `<p>` introducing yourself.
4. Inside `#projects`: a `<div class="project-grid">` containing **at least three** `<article class="card">` elements, each with an `<h3>` and a `<p>`.
5. Inside `#contact`: a `<form>` with an `<input id="name">` and an `<input type="email" id="email">` (each with a matching `<label for="...">`), a `<textarea id="message">`, and a `<button type="submit">`.
6. A `<footer>` after `<main>` with a short line of text.

In the `<style>` block:

7. A `:root` rule declaring `--accent: #7c3aed;` and `--bg: #faf5ff;`. Use them: `body` gets `background-color: var(--bg);` and `header` gets `background-color: var(--accent);`.
8. `header` with `display: flex;`, `justify-content: space-between;` and `align-items: center;`.
9. `.project-grid` with `display: grid;`, `grid-template-columns: repeat(3, 1fr);` and `gap: 24px;`.
10. `.card` with `border-radius: 12px;`, `padding: 20px;` and `transition: transform 0.3s ease;`, plus a `.card:hover` rule with `transform: translateY(-4px);`. Finish with `@media (max-width: 700px)` setting `.project-grid` to `grid-template-columns: 1fr;` and `header` to `flex-direction: column;`.
=== hint
Start with the skeleton: `header`, `main` with its three `section`s, then `footer`. Fill each section with its content, then move on to CSS.

For the form, a `<label>`'s `for` must match the `id` of its input. For the styles, write `:root` first, then `body` and `header`, then the grid and the cards, and put `@media (max-width: 700px) { ... }` at the very end with the two small-screen rules inside it.
=== starter
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>My Portfolio</title>
  <style>
    /* :root variables, body, header, .project-grid, .card, .card:hover */

    /* the media query goes last */
  </style>
</head>
<body>
  <!-- header: your name and a nav with links to #about, #projects, #contact -->

  <!-- main: sections #about (image + intro), #projects (grid of cards), #contact (form) -->

  <!-- footer -->
</body>
</html>
=== solution
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Sam Rivera | Portfolio</title>
  <style>
    :root {
      --accent: #7c3aed;
      --bg: #faf5ff;
    }

    body {
      margin: 0;
      font-family: Arial, sans-serif;
      line-height: 1.6;
      background-color: var(--bg);
      color: #1f2937;
    }

    header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px 32px;
      background-color: var(--accent);
      color: white;
    }

    header h1 {
      margin: 0;
      font-size: 1.5rem;
    }

    nav a {
      color: white;
      margin-left: 16px;
      text-decoration: none;
    }

    section {
      max-width: 960px;
      margin: 0 auto;
      padding: 40px 24px;
    }

    #about img {
      width: 160px;
      border-radius: 50%;
    }

    .project-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 24px;
    }

    .card {
      background-color: white;
      border: 1px solid #e9d5ff;
      border-radius: 12px;
      padding: 20px;
      transition: transform 0.3s ease;
    }

    .card:hover {
      transform: translateY(-4px);
    }

    form {
      display: flex;
      flex-direction: column;
      gap: 8px;
      max-width: 400px;
    }

    button {
      background-color: var(--accent);
      color: white;
      border: none;
      border-radius: 8px;
      padding: 10px 20px;
    }

    footer {
      text-align: center;
      padding: 24px;
    }

    @media (max-width: 700px) {
      .project-grid {
        grid-template-columns: 1fr;
      }

      header {
        flex-direction: column;
      }
    }
  </style>
</head>
<body>
  <header>
    <h1>Sam Rivera</h1>
    <nav>
      <a href="#about">About</a>
      <a href="#projects">Projects</a>
      <a href="#contact">Contact</a>
    </nav>
  </header>
  <main>
    <section id="about">
      <h2>About me</h2>
      <img src="https://picsum.photos/200" alt="Portrait of Sam Rivera">
      <p>Hi, I'm Sam! I build small, friendly websites and I'm learning something new every day.</p>
    </section>
    <section id="projects">
      <h2>Projects</h2>
      <div class="project-grid">
        <article class="card">
          <h3>Recipe Box</h3>
          <p>A page that keeps my favourite recipes in one place.</p>
        </article>
        <article class="card">
          <h3>Pebble Weather</h3>
          <p>A landing page for a tiny window weather station.</p>
        </article>
        <article class="card">
          <h3>Climbing Gym</h3>
          <p>A pricing table with a highlighted plan.</p>
        </article>
      </div>
    </section>
    <section id="contact">
      <h2>Contact</h2>
      <form>
        <label for="name">Name</label>
        <input type="text" id="name" name="name">
        <label for="email">Email</label>
        <input type="email" id="email" name="email">
        <label for="message">Message</label>
        <textarea id="message" name="message"></textarea>
        <button type="submit">Send</button>
      </form>
    </section>
  </main>
  <footer>
    <p>&copy; 2026 Sam Rivera</p>
  </footer>
</body>
</html>
=== tests
expr | The header has an h1 and a nav linking to #about, #projects and #contact | count("header h1") >= 1 && ["#about", "#projects", "#contact"].every(function (h) { return count('header nav a[href="' + h + '"]') >= 1; })
expr | main holds the sections #about, #projects and #contact | count("main > section#about") === 1 && count("main > section#projects") === 1 && count("main > section#contact") === 1
expr | #about has an image with alt text and an intro paragraph | !!$("#about img") && (attr("#about img", "alt") || "").trim() !== "" && text("#about p") !== ""
expr | #projects has a .project-grid with at least three cards, each with an h3 and a p | count("#projects .project-grid > article.card") >= 3 && $$("#projects .project-grid > article.card").every(function (c) { return c.querySelector("h3") && c.querySelector("p"); })
expr | The contact form has labelled name and email inputs, a message textarea and a submit button | !!$("#contact form input#name") && !!$('#contact form input#email[type="email"]') && !!$('label[for="name"]') && !!$('label[for="email"]') && !!$("#contact form textarea#message") && !!$('#contact form button[type="submit"]')
expr | A footer with text comes after main | !!$("footer") && text("footer") !== "" && !!$("main") && !!($("main").compareDocumentPosition($("footer")) & 4)
expr | :root declares --accent #7c3aed and --bg #faf5ff | color(cssVar("--accent")) === "#7c3aed" && color(cssVar("--bg")) === "#faf5ff"
expr | body uses var(--bg) and header uses var(--accent) | css("body", "background-color") === "var(--bg)" && css("header", "background-color") === "var(--accent)"
expr | The header is a flex row with space-between and centered items | css("header", "display") === "flex" && css("header", "justify-content") === "space-between" && css("header", "align-items") === "center"
expr | .project-grid is a 3-column grid with a 24px gap | css(".project-grid", "display") === "grid" && css(".project-grid", "grid-template-columns") === "repeat(3, 1fr)" && css(".project-grid", "gap") === "24px"
expr | .card has a 12px radius and 20px padding | css(".card", "border-radius") === "12px" && css(".card", "padding") === "20px"
expr | .card has a transform transition and lifts by 4px on hover | (css(".card", "transition") === "transform 0.3s ease" || css(".card", "transition") === "transform 300ms ease") && css(".card:hover", "transform") === "translatey(-4px)"
expr | Below 700px the grid has one column and the header stacks | css(".project-grid", "grid-template-columns", "max-width: 700px") === "1fr" && css("header", "flex-direction", "max-width: 700px") === "column"
