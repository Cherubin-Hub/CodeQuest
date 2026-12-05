## Passing and reading props
```jsx
function Quest(props) {
  return <li>{props.goal}</li>;
}

<Quest goal="Rescue the cat" />
```

## Destructuring
```jsx
function Planet({ name, moons }) {
  return <p>{name} has {moons} moons</p>;
}
```

## Default values
```jsx
function Smoothie({ flavor, size = "Medium" }) {
  return <p>{size} {flavor}</p>;
}

<Smoothie flavor="Berry" />   // Medium Berry
```
Used only when the prop is missing.

## Prop types
| Value | Write it as |
|---|---|
| String | `name="Fern"` |
| Number | `height={120}` |
| Boolean | `indoor={true}` |
| Array | `tags={["leafy", "easy"]}` |
| Object | `care={{ water: "weekly" }}` |
| Variable | `name={plantName}` |

## children
```jsx
function Panel({ children }) {
  return <div className="panel">{children}</div>;
}

<Panel>
  <h3>Inventory</h3>
  <p>3 potions</p>
</Panel>
```
Whatever goes between the tags arrives as `children`.
