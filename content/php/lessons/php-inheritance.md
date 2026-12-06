---
title: Inheritance & parent:: Calls
kind: theory_practice
xp: 10
---
=== theory
Classes specialize behavior with `extends` and reuse parent logic via `parent::__construct(...)` or `parent::method()`:
```php
<?php
class Admin extends User {
  public function __construct(string $name, public string $department) {
    parent::__construct($name);
  }
}
```
=== task
Create a `Vehicle` base class and `ElectricCar` subclass:
1. `Vehicle` has `public function __construct(public string $make) {}` and `describe(): string` returning `$this->make`.
2. `ElectricCar extends Vehicle` adds `public int $rangeKm` in `__construct(string $make, public int $rangeKm)`, calls `parent::__construct($make)`, and overrides `describe(): string` returning `parent::describe() . " ({$this->rangeKm}km)"`.
Create `$ev = new ElectricCar("Polestar", 480);` and echo `$ev->describe()`.
=== hint
Call `parent::__construct($make);` as the first line in `ElectricCar::__construct`.
=== starter
<?php
class Vehicle {
  public function __construct(public string $make) {}

  public function describe(): string {
    return $this->make;
  }
}

class ElectricCar extends Vehicle {
  // Accept $make and promoted $rangeKm, call parent::__construct, override describe()
}

$ev = new ElectricCar("Polestar", 480);
echo $ev->describe();
=== solution
<?php
class Vehicle {
  public function __construct(public string $make) {}

  public function describe(): string {
    return $this->make;
  }
}

class ElectricCar extends Vehicle {
  public function __construct(string $make, public int $rangeKm) {
    parent::__construct($make);
  }

  public function describe(): string {
    return parent::describe() . " ({$this->rangeKm}km)";
  }
}

$ev = new ElectricCar("Polestar", 480);
echo $ev->describe();
=== tests
output | Prints Polestar (480km) | Polestar (480km)
expr | ElectricCar is an instance of Vehicle | $evalPhp('$e = new ElectricCar("Rivian", 510); return $e instanceof Vehicle && $e->describe() === "Rivian (510km)";')
