## The five REST routes
| Route | Success | Problem |
|---|---|---|
| `GET /items` | 200 + list | |
| `GET /items/:id` | 200 + item | 404 |
| `POST /items` | 201 + new item | 400 |
| `PUT` / `PATCH /items/:id` | 200 + item | 404 / 400 |
| `DELETE /items/:id` | 204, empty | 404 |

## Read one (or 404)
```js
app.get("/items/:id", (req, res) => {
  const item = items.find((i) => i.id === Number(req.params.id));
  if (!item) {
    return res.status(404).json({ error: "Item not found" });
  }
  res.json(item);
});
```
`req.params.id` is a string: convert it with `Number()`.

## Create with a new id
```js
let nextId = 4;

app.post("/items", (req, res) => {
  if (!req.body.name) {
    return res.status(400).json({ error: "name is required" });
  }
  const item = { id: nextId++, name: req.body.name };
  items.push(item);
  res.status(201).json(item);
});
```

## PUT vs PATCH
```js
item.name = req.body.name;      // PUT: set every field
item.price = req.body.price;

Object.assign(item, req.body);  // PATCH: only the fields sent
```

## Delete
```js
const index = items.findIndex((i) => i.id === Number(req.params.id));
if (index === -1) {
  return res.status(404).json({ error: "Item not found" });
}
items.splice(index, 1);
res.sendStatus(204);
```

## Filter, sort, paginate
```js
let results = items;
if (req.query.type) results = results.filter((i) => i.type === req.query.type);
if (req.query.sort === "name") results = results.toSorted((a, b) => a.name.localeCompare(b.name));
const limit = Number(req.query.limit) || 10;
const page = Number(req.query.page) || 1;
const start = (page - 1) * limit;
res.json({ total: results.length, page, items: results.slice(start, start + limit) });
```
| Request | Means |
|---|---|
| `?type=tea` | filter |
| `?sort=name` | sort |
| `?limit=5&page=2` | items 6 to 10 |
