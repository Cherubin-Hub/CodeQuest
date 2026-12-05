---
title: Article, Section and Aside
kind: theory_practice
---
=== theory
Inside `<main>`, three elements help you organise content:

- `<article>` is a complete, self-contained piece that would still make sense on its own: a blog post, a recipe, a product review.
- `<section>` is a themed part of something bigger, and it usually starts with a heading. A recipe might have one section for ingredients and one for the method.
- `<aside>` holds content that is related but not essential, like a tip box or a "you might also like" list.

```html
<main>
  <article>
    <h2>Rainy Day Pancakes</h2>
    <section>
      <h3>You will need</h3>
      <ul><li>Flour</li><li>Milk</li></ul>
    </section>
  </article>
  <aside>
    <h3>Did you know?</h3>
    <p>Pancake races date back hundreds of years.</p>
  </aside>
</main>
```

A quick test: if you could share it as its own page, it is an article. If it is one part of a whole, it is a section.
=== task
Organise the recipe inside `main`:

1. Wrap the `h2`, both `h3`s and both lists in one `article`.
2. Inside the article, wrap the `Ingredients` heading and its `ul` in a `section`, and the `Method` heading and its `ol` in a second `section`.
3. Wrap the `Baker's tip` heading and its paragraph in an `aside`, inside `main` but after the article.
=== hint
The structure is `main > article > (h2, section, section)`, followed by `main > aside`.
=== starter
<main>
  <!-- Add an article, two sections and an aside -->
  <h2>Lemon Drizzle Loaf</h2>
  <h3>Ingredients</h3>
  <ul>
    <li>2 lemons</li>
    <li>200g self-raising flour</li>
    <li>150g sugar</li>
  </ul>
  <h3>Method</h3>
  <ol>
    <li>Mix everything into a smooth batter.</li>
    <li>Bake for 45 minutes.</li>
    <li>Pour lemon syrup over the warm loaf.</li>
  </ol>
  <h3>Baker's tip</h3>
  <p>Poke holes in the top so the syrup soaks right in.</p>
</main>
=== solution
<main>
  <article>
    <h2>Lemon Drizzle Loaf</h2>
    <section>
      <h3>Ingredients</h3>
      <ul>
        <li>2 lemons</li>
        <li>200g self-raising flour</li>
        <li>150g sugar</li>
      </ul>
    </section>
    <section>
      <h3>Method</h3>
      <ol>
        <li>Mix everything into a smooth batter.</li>
        <li>Bake for 45 minutes.</li>
        <li>Pour lemon syrup over the warm loaf.</li>
      </ol>
    </section>
  </article>
  <aside>
    <h3>Baker's tip</h3>
    <p>Poke holes in the top so the syrup soaks right in.</p>
  </aside>
</main>
=== tests
expr | main contains one article with the recipe title | count("main > article") === 1 && text("article > h2") === "Lemon Drizzle Loaf"
expr | The article has two sections: Ingredients and Method | $$("article > section > h3").map((e) => e.textContent.trim()).join("|") === "Ingredients|Method"
expr | The ul and ol are inside their sections | !!$("article > section > h3 + ul") && !!$("article > section > h3 + ol")
expr | The tip is an aside after the article, inside main | !!$("main > article + aside") && text("aside > h3") === "Baker's tip" && !$("article aside")
