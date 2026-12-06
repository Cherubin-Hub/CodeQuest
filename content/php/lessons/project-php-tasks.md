---
title: Final Project: Task Board App
kind: project
xp: 100
gems: 25
---
=== theory
Unite everything from **PHP Beginner** into a multi-file **Task Board** web application:
- `src/Task.php` defining `enum TaskStatus` (`Open`, `Done`) and `class Task` with promoted properties
- `src/TaskStore.php` managing session-persisted tasks cleanly
- `index.php` dispatching:
  - `GET /` → escaped HTML dashboard (`<h1>Task Board</h1>` + list of tasks via `htmlspecialchars`)
  - `GET /tasks` → JSON array of tasks
  - `POST /tasks` → creates validated task (`400` if blank title, `201` with created task array)
  - `POST /tasks/complete` → marks `{ "id": ... }` as `"Done"` (`404` if missing, `200` updated task)
=== task
Complete the three project files:
1. `src/Task.php`:
   - `enum TaskStatus { case Open; case Done; }`
   - `class Task` with promoted `public readonly int $id`, `public string $title`, and `public TaskStatus $status = TaskStatus::Open`, plus `toArray(): array` returning `["id" => $this->id, "title" => $this->title, "status" => $this->status->name]`.
2. `src/TaskStore.php`:
   - Uses `$_SESSION["tasks"]` to persist an array of task associative arrays, seeding `[["id" => 1, "title" => "Setup PHP", "status" => "Open"]]` if unset.
   - Implement `all(): array`, `add(string $title): array`, and `complete(int $id): ?array`.
3. `index.php`:
   - Calls `session_start();`, loads `src/Task.php` and `src/TaskStore.php` with `require_once`.
   - Routes `GET /` (escaped HTML), `GET /tasks` (JSON), `POST /tasks` (`201`/`400` JSON), and `POST /tasks/complete` (`200`/`404` JSON), returning `404` for unknown routes.
=== hint
Notice storing associative arrays from `$task->toArray()` in `$_SESSION["tasks"]` makes both JSON responses and HTML templates super clean!
=== starter
==> index.php <==
<?php
session_start();
require_once "src/Task.php";
require_once "src/TaskStore.php";

$store = new TaskStore();
$method = $_SERVER["REQUEST_METHOD"] ?? "GET";
$path = $_SERVER["PATH_INFO"] ?? "/";

// Route GET /, GET /tasks, POST /tasks, POST /tasks/complete

==> src/Task.php <==
<?php
enum TaskStatus {
  case Open;
  case Done;
}

class Task {
  // Promoted properties $id, $title, $status + toArray()
}

==> src/TaskStore.php <==
<?php
class TaskStore {
  public function __construct() {
    $_SESSION["tasks"] ??= [
      ["id" => 1, "title" => "Setup PHP", "status" => "Open"],
    ];
  }

  public function all(): array {
    return $_SESSION["tasks"];
  }

  public function add(string $title): array {
    return [];
  }

  public function complete(int $id): ?array {
    return null;
  }
}
=== solution
==> index.php <==
<?php
session_start();
require_once "src/Task.php";
require_once "src/TaskStore.php";

$store = new TaskStore();
$method = $_SERVER["REQUEST_METHOD"] ?? "GET";
$path = $_SERVER["PATH_INFO"] ?? "/";

if ($method === "GET" && $path === "/") {
  header("Content-Type: text/html; charset=utf-8");
  echo "<h1>Task Board</h1>\n<ul>\n";
  foreach ($store->all() as $t) {
    echo "  <li>" . htmlspecialchars($t["title"]) . " [" . htmlspecialchars($t["status"]) . "]</li>\n";
  }
  echo "</ul>";
} elseif ($method === "GET" && $path === "/tasks") {
  header("Content-Type: application/json");
  echo json_encode($store->all());
} elseif ($method === "POST" && $path === "/tasks") {
  header("Content-Type: application/json");
  $body = json_decode(file_get_contents("php://input"), true) ?? $_POST;
  $title = trim($body["title"] ?? "");
  if ($title === "") {
    http_response_code(400);
    echo json_encode(["error" => "Title required"]);
  } else {
    http_response_code(201);
    echo json_encode($store->add($title));
  }
} elseif ($method === "POST" && $path === "/tasks/complete") {
  header("Content-Type: application/json");
  $body = json_decode(file_get_contents("php://input"), true) ?? $_POST;
  $updated = $store->complete(intval($body["id"] ?? 0));
  if ($updated === null) {
    http_response_code(404);
    echo json_encode(["error" => "Task not found"]);
  } else {
    echo json_encode($updated);
  }
} else {
  header("Content-Type: application/json");
  http_response_code(404);
  echo json_encode(["error" => "Not Found"]);
}

==> src/Task.php <==
<?php
enum TaskStatus {
  case Open;
  case Done;
}

class Task {
  public function __construct(
    public readonly int $id,
    public string $title,
    public TaskStatus $status = TaskStatus::Open,
  ) {}

  public function toArray(): array {
    return [
      "id" => $this->id,
      "title" => $this->title,
      "status" => $this->status->name,
    ];
  }
}

==> src/TaskStore.php <==
<?php
class TaskStore {
  public function __construct() {
    $_SESSION["tasks"] ??= [
      ["id" => 1, "title" => "Setup PHP", "status" => "Open"],
    ];
  }

  public function all(): array {
    return $_SESSION["tasks"];
  }

  public function add(string $title): array {
    $id = count($_SESSION["tasks"]) + 1;
    $task = (new Task($id, $title))->toArray();
    $_SESSION["tasks"][] = $task;
    return $task;
  }

  public function complete(int $id): ?array {
    foreach ($_SESSION["tasks"] as $idx => $t) {
      if ($t["id"] === $id) {
        $_SESSION["tasks"][$idx]["status"] = TaskStatus::Done->name;
        return $_SESSION["tasks"][$idx];
      }
    }
    return null;
  }
}
=== tests
expr | GET /tasks seeds 1 initial Open task | (() => { const r = $req("GET", "/tasks"); return r.status === 200 && r.json().length === 1 && r.json()[0].status === "Open"; })()
expr | POST /tasks validates blank title (400) and creates new task (201) | $req("POST", "/tasks", { title: "" }).status === 400 && (() => { const r = $req("POST", "/tasks", { title: "<script>Ship</script>" }); return r.status === 201 && r.json().id === 2 && r.json().status === "Open"; })()
expr | POST /tasks/complete marks task Done and returns 404 for unknown ID | $req("POST", "/tasks/complete", { id: 99 }).status === 404 && (() => { const r = $req("POST", "/tasks/complete", { id: 2 }); return r.status === 200 && r.json().status === "Done"; })()
expr | GET / renders escaped HTML with updated task list | (() => { const html = $req("GET", "/").body; return html.includes("<h1>Task Board</h1>") && html.includes("&lt;script&gt;Ship&lt;/script&gt; [Done]") && !html.includes("<script>"); })()
