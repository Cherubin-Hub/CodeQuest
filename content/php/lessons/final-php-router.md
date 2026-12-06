---
title: Challenge: Closure-Based Router Class
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine OOP methods, associative arrays, closures, and `$_SERVER` superglobals into a reusable `Router` class.
=== task
In `index.php`:
1. Build `class Router`:
   - `private array $routes = [];`
   - `public function get(string $path, callable $handler): void` storing `$this->routes["GET $path"] = $handler;`
   - `public function post(string $path, callable $handler): void` storing `$this->routes["POST $path"] = $handler;`
   - `public function dispatch(string $method, string $path): void`: finds matching handler in `$this->routes` (`?? null`); if missing sets `http_response_code(404)` and echoes `json_encode(["error" => "Not Found"])`; otherwise invokes `$handler()`.
2. Register `GET /` returning `["ok" => true]`, `GET /ping` returning `["pong" => 1]`, and `POST /echo` returning decoded JSON body (`echo json_encode(...)`), then call `$router->dispatch($_SERVER["REQUEST_METHOD"] ?? "GET", $_SERVER["PATH_INFO"] ?? "/")`.
=== hint
Remember closures inside `Router` handlers can be invoked directly with `$handler()`.
=== starter
<?php
header("Content-Type: application/json");

class Router {
  private array $routes = [];

  public function get(string $path, callable $handler): void {}
  public function post(string $path, callable $handler): void {}
  public function dispatch(string $method, string $path): void {}
}

$router = new Router();
// Register GET /, GET /ping, POST /echo and dispatch
=== solution
<?php
header("Content-Type: application/json");

class Router {
  private array $routes = [];

  public function get(string $path, callable $handler): void {
    $this->routes["GET $path"] = $handler;
  }

  public function post(string $path, callable $handler): void {
    $this->routes["POST $path"] = $handler;
  }

  public function dispatch(string $method, string $path): void {
    $handler = $this->routes["$method $path"] ?? null;
    if ($handler === null) {
      http_response_code(404);
      echo json_encode(["error" => "Not Found"]);
      return;
    }
    $handler();
  }
}

$router = new Router();
$router->get("/", fn() => print json_encode(["ok" => true]));
$router->get("/ping", fn() => print json_encode(["pong" => 1]));
$router->post("/echo", function () {
  $data = json_decode(file_get_contents("php://input"), true) ?? [];
  echo json_encode($data);
});

$router->dispatch($_SERVER["REQUEST_METHOD"] ?? "GET", $_SERVER["PATH_INFO"] ?? "/");
=== tests
expr | GET / and GET /ping dispatch registered closures | $req("GET", "/").json().ok === true && $req("GET", "/ping").json().pong === 1
expr | POST /echo returns payload JSON and unknown routes return 404 | $req("POST", "/echo", { msg: "hi" }).json().msg === "hi" && $req("GET", "/missing").status === 404
