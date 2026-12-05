## A table
```html
<table>
  <caption>Opening Hours</caption>
  <thead>
    <tr>
      <th scope="col">Day</th>
      <th scope="col">Hours</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Monday</td>
      <td>9–5</td>
    </tr>
  </tbody>
</table>
```
| Tag | Meaning |
|---|---|
| `tr` | table row |
| `td` | data cell |
| `th` | header cell (`scope="col"` or `scope="row"`) |
| `caption` | table title, first inside `table` |

Tables are for data, never for page layout.

## Inputs
```html
<form>
  <input type="text" name="city" placeholder="Where to?">
  <input type="email" name="email" required>
  <input type="number" name="guests">
  <input type="password" name="secret">
</form>
```
| Attribute | Does |
|---|---|
| `name` | what the value is called when sent |
| `placeholder` | grey hint text |
| `required` | can't be left empty |

## Labels
```html
<label for="nickname">Nickname</label>
<input type="text" id="nickname" name="nickname">

<label><input type="checkbox" name="news"> Send me news</label>
```
`for` matches the input's `id`, or wrap the input inside the label.

## More controls
```html
<select name="size">
  <option value="s">Small</option>
  <option value="l">Large</option>
</select>
<label><input type="radio" name="crust" value="thin"> Thin</label>
<label><input type="radio" name="crust" value="deep"> Deep</label>
<textarea name="notes"></textarea>
<button type="submit">Send</button>
```
Radios in one group share a `name`; only one can be picked.
