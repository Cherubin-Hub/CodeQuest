## The data
```jsx
const pets = [
  { id: 1, name: "Biscuit", species: "Dog", age: 3, adopted: false },
  { id: 2, name: "Waffles", species: "Cat", age: 1, adopted: true },
];
```

## Step 1: list with map
```jsx
<ul>
  {pets.map((pet) => (
    <li key={pet.id}>{pet.name} the {pet.species}</li>
  ))}
</ul>
```

## Step 2: one component per item
```jsx
function PetCard({ name, species, age }) {
  return (
    <li className="pet">
      <h3>{name}</h3>
      <p>{species}, age {age}</p>
    </li>
  );
}

<PetCard key={pet.id} name={pet.name} species={pet.species} age={pet.age} />
```

## Step 3: conditional class and badge
```jsx
<li className={adopted ? "pet adopted" : "pet"}>
  ...
  {adopted && <span>Adopted!</span>}
</li>
```

## Step 4: a summary computed from data
```jsx
function Summary({ pets }) {
  const waiting = pets.filter((pet) => !pet.adopted);
  if (waiting.length === 0) {
    return <p className="summary">Every pet has a home!</p>;
  }
  return (
    <p className="summary">
      {waiting.length} of {pets.length} pets still need a home
    </p>
  );
}
```
Calculate counts while rendering instead of storing them separately.

## Pattern recap
| Job | Tool |
| --- | --- |
| Show every item | `map` + `key` |
| Draw one item | a small component with props |
| Mark some items | ternary / `&&` |
| Count or pick items | `filter` + `length` |
