## Readable article
```css
body {
  font-family: Georgia, serif;
}

article {
  max-width: 40rem;
  margin: 0 auto;
  line-height: 1.6;
}
```

## Quotes and figures
```html
<blockquote>
  <p>Good bread can't be rushed.</p>
</blockquote>

<figure>
  <img src="loaf.jpg" alt="A round sourdough loaf">
  <figcaption>Saturday's bake</figcaption>
</figure>
```

## Side-by-side plans
```css
.plans {
  display: flex;
  gap: 24px;
}

.plan {
  flex: 1;
}

.featured {
  border-color: #f97316;
  transform: scale(1.05);
}
```

## Responsive gallery
```css
.gallery {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}

.gallery img {
  width: 100%;
  height: 180px;
  object-fit: cover;
}

@media (max-width: 800px) {
  .gallery {
    grid-template-columns: repeat(2, 1fr);
  }
}
```

## Hover zoom
```css
figure {
  transition: transform 0.3s ease;
}

figure:hover {
  transform: scale(1.03);
}
```
| Need | Reach for |
|---|---|
| one row of cards | flexbox |
| rows and columns | grid |
| smaller screens | `@media` |
| smooth change | `transition` |
