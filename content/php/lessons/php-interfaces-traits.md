---
title: Interfaces & Traits
kind: theory_practice
xp: 10
---
=== theory
- **Interfaces (`interface`)** define method contracts a class promises to provide (`implements`).
- **Traits (`trait`)** inject reusable methods directly into unrelated classes (`use TraitName;`) without needing single-parent inheritance.
=== task
1. Define `interface Exportable { public function toArray(): array; }`.
2. Define `trait Timestamped` with method `public function stamp(): string { return "2026-12-06"; }`.
3. Implement `class Article implements Exportable` with `use Timestamped;`, promoted `public string $title`, and `toArray(): array` returning `["title" => $this->title, "date" => $this->stamp()]`.
Create `$a = new Article("PHP 8 Traits");` and echo `json_encode($a->toArray())`.
=== hint
Remember `use Timestamped;` goes inside `class Article { ... }`.
=== starter
<?php
interface Exportable {
  public function toArray(): array;
}

trait Timestamped {
  // Add stamp() returning "2026-12-06"
}

class Article implements Exportable {
  // Use Timestamped, accept $title, implement toArray()
}

$a = new Article("PHP 8 Traits");
echo json_encode($a->toArray());
=== solution
<?php
interface Exportable {
  public function toArray(): array;
}

trait Timestamped {
  public function stamp(): string {
    return "2026-12-06";
  }
}

class Article implements Exportable {
  use Timestamped;

  public function __construct(public string $title) {}

  public function toArray(): array {
    return ["title" => $this->title, "date" => $this->stamp()];
  }
}

$a = new Article("PHP 8 Traits");
echo json_encode($a->toArray());
=== tests
expr | Prints serialized article with trait timestamp | (() => { const d = JSON.parse($out()); return d.title === "PHP 8 Traits" && d.date === "2026-12-06"; })()
expr | Article implements Exportable | $evalPhp('$x = new Article("Test"); return $x instanceof Exportable;')
