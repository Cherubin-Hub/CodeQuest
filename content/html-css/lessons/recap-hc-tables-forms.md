---
title: Recap: Tables and Forms
kind: mastery
---
=== theory
Quick recap before CSS arrives:

- Tables hold **data**: `table` > `tr` > `td`. Add a `caption`, put header cells (`th` with `scope="col"`) in a `thead`, and data rows in a `tbody`.
- Forms collect answers: `input` types like `text` and `email`, plus `select`, `textarea` and `button type="submit"`.
- Every input gets a `label`, linked with `for` and a matching `id`.
=== task
Finish the animal shelter page.

**Table:**
1. Add a `caption` that says `Pets Ready for Adoption`.
2. In the `thead`, add one row with three `th` cells, each with `scope="col"`: `Name`, `Species`, `Age`.

**Form:**
3. Add a `label` with `for="visitor"` that says `Your name`, and a text input with `id="visitor"`, `name="visitor"` and `required`.
4. Add a `button` with `type="submit"` that says `Arrange a visit`.
=== hint
The caption goes first inside `<table>`. The header row is `<tr>` with three `<th scope="col">` cells inside `<thead>`.
=== starter
<h2>Whisker Haven Shelter</h2>
<table>
  <!-- Add the caption here -->
  <thead>
    <!-- Add the header row here -->
  </thead>
  <tbody>
    <tr>
      <td>Biscuit</td>
      <td>Dog</td>
      <td>3</td>
    </tr>
    <tr>
      <td>Pepper</td>
      <td>Cat</td>
      <td>1</td>
    </tr>
  </tbody>
</table>

<form>
  <!-- Add the label, the input and the button here -->
</form>
=== solution
<h2>Whisker Haven Shelter</h2>
<table>
  <caption>Pets Ready for Adoption</caption>
  <thead>
    <tr>
      <th scope="col">Name</th>
      <th scope="col">Species</th>
      <th scope="col">Age</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Biscuit</td>
      <td>Dog</td>
      <td>3</td>
    </tr>
    <tr>
      <td>Pepper</td>
      <td>Cat</td>
      <td>1</td>
    </tr>
  </tbody>
</table>

<form>
  <label for="visitor">Your name</label>
  <input type="text" id="visitor" name="visitor" required>
  <button type="submit">Arrange a visit</button>
</form>
=== tests
expr | The caption says Pets Ready for Adoption | text("table > caption") === "Pets Ready for Adoption"
expr | The thead has Name, Species and Age headers with scope="col" | count("thead th[scope=col]") === 3 && text("thead th:nth-child(1)") === "Name" && text("thead th:nth-child(2)") === "Species" && text("thead th:nth-child(3)") === "Age"
expr | The tbody still has the 2 pets | count("tbody tr") === 2
expr | A Your name label linked to a required text input | text("label[for=visitor]") === "Your name" && attr("#visitor", "type") === "text" && attr("#visitor", "name") === "visitor" && $("#visitor").hasAttribute("required")
expr | A submit button that says Arrange a visit | attr("form button", "type") === "submit" && text("form button") === "Arrange a visit"
