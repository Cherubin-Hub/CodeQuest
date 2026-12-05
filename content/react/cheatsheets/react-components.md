## Define and use
```jsx
function Logo() {
  return <h1>Rocket Burgers</h1>;
}

function App() {
  return <Logo />;   // use it like a tag
}
```
- Name starts with a capital letter: `<Logo />` is yours, `<p>` is HTML.
- Define components at the top level, never inside another component.

## Nesting (composition)
```jsx
function Price() {
  return <p>$89</p>;
}

function ShoeCard() {
  return (
    <div>
      <h3>Trail Blazer</h3>
      <Price />
    </div>
  );
}

function App() {
  return <ShoeCard />;
}
```
`App` → `ShoeCard` → `Price` forms a component tree.

## Reuse
```jsx
function Star() {
  return <span>⭐</span>;
}

<p>
  <Star />
  <Star />
  <Star />
</p>
```
Change `Star` once and every copy updates.
