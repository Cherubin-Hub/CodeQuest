---
title: Recap: Support Ticket Domain Model
kind: mastery
xp: 20
gems: 4
---
=== theory
Unite PHP 8 **Enums**, **Interfaces**, **Promoted Properties**, and `match` into a clean OOP domain model.
=== task
1. Define `enum TicketState { case Open; case Closed; }`.
2. Define `interface Summarizable { public function summary(): string; }`.
3. Define `class Ticket implements Summarizable` with promoted `public readonly int $id`, `public string $title`, and `public TicketState $state = TicketState::Open`.
4. Add `public function close(): void` setting `$this->state = TicketState::Closed;`, and implement `summary()` returning `"#{$this->id} [{$this->state->name}] {$this->title}"`.
5. Create `$t = new Ticket(7, "Fix login");`, call `$t->close()`, and echo `$t->summary()`.
=== hint
Check exact format: `"#7 [Closed] Fix login"`.
=== starter
<?php
enum TicketState {
  case Open;
  case Closed;
}

interface Summarizable {
  public function summary(): string;
}

// Implement class Ticket implements Summarizable

$t = new Ticket(7, "Fix login");
$t->close();
echo $t->summary();
=== solution
<?php
enum TicketState {
  case Open;
  case Closed;
}

interface Summarizable {
  public function summary(): string;
}

class Ticket implements Summarizable {
  public function __construct(
    public readonly int $id,
    public string $title,
    public TicketState $state = TicketState::Open,
  ) {}

  public function close(): void {
    $this->state = TicketState::Closed;
  }

  public function summary(): string {
    return "#{$this->id} [{$this->state->name}] {$this->title}";
  }
}

$t = new Ticket(7, "Fix login");
$t->close();
echo $t->summary();
=== tests
output | Prints closed ticket summary | #7 [Closed] Fix login
expr | Ticket implements Summarizable and tracks Open -> Closed state | $evalPhp('$n = new Ticket(1, "API bug"); return $n instanceof Summarizable && $n->summary() === "#1 [Open] API bug";')
