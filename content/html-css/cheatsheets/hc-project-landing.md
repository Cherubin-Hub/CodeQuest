## Landing page skeleton
```html
<header>
  <a class="logo" href="#top">Brand</a>
  <nav>...</nav>
</header>
<main>
  <section class="hero" id="top">...</section>
  <section class="features" id="features">...</section>
</main>
<footer id="buy">...</footer>
```

## Centered hero with flexbox
```css
.hero {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 60vh;
  text-align: center;
}
```

## Pill button
```css
.cta {
  background-color: var(--brand);
  color: white;
  padding: 12px 24px;
  border-radius: 999px;
  text-decoration: none;
  transition: background-color 0.3s ease;
}
```

## Card grid
```css
.feature-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
}

.card {
  border: 1px solid #cbd5e1;
  border-radius: 12px;
  padding: 20px;
}
```

## Stack on small screens
```css
@media (max-width: 700px) {
  .feature-grid {
    grid-template-columns: 1fr;
  }
}
```
| Step | Focus |
|---|---|
| 1 | semantic HTML |
| 2 | hero with flexbox |
| 3 | features grid |
| 4 | media query, variables, hover |
