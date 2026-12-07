---
title: Final Project: Task Engine Package
kind: project
xp: 100
gems: 25
---
=== theory
Unite everything from **Lua Fundamentals** into a multi-file **Task Engine Package** across `models.lua`, `store.lua`, and `main.lua`:
- `models.lua`: `PRIORITY` lookup table (`LOW = 1`, `MEDIUM = 2`, `HIGH = 3`), closure ID generator `make_id_gen`, and OOP `Task` metatable prototype (`Task.__index = Task`, `:new`, `:start`, `:complete`, `:is_done`, `__tostring`).
- `store.lua`: `TaskStore` metatable requiring `models`, validating input with `assert`/`error`, managing stateful tasks in 1-based array tables, and counting statuses via `pairs`/`ipairs`.
- `main.lua`: Loads `models` and `store` with `require`, tests error handling with `pcall`, transitions task states, and prints the summary report and formatted tasks.
=== task
Complete all three Lua files:
1. `models.lua` (returns `M`):
   - `M.PRIORITY = { LOW = 1, MEDIUM = 2, HIGH = 3 }`.
   - `M.make_id_gen(start)`: closure returning incrementing integers starting at `start or 1` (`1`, `2`, `3`...).
   - `Task = {}` with `Task.__index = Task`:
     - `Task:new(id, title, priority)`: sets `{ id = id, title = title, priority = priority or M.PRIORITY.MEDIUM, status = "todo" }`.
     - `Task:start()`: sets `self.status = "in_progress"` and returns `self`.
     - `Task:complete()`: sets `self.status = "done"` and returns `self`.
     - `Task:is_done()`: returns `self.status == "done"`.
     - `Task:__tostring()`: returns `string.format("[#%d] %s (P%d) - %s", self.id, self.title, self.priority, self.status)`.
   - Export `M.Task = Task`.
2. `store.lua` (requires `models`, returns `TaskStore`):
   - `TaskStore.__index = TaskStore`.
   - `TaskStore:new()`: returns `setmetatable({ tasks = {}, next_id = models.make_id_gen(1) }, self)`.
   - `TaskStore:add(title, priority)`:
     - Validate `assert(type(title) == "string" and string.match(title, "%S"), "Title cannot be empty")`.
     - Create `models.Task:new(self.next_id(), title, priority)`, `table.insert(self.tasks, task)`, and return `task`.
   - `TaskStore:find(id)`: loops `ipairs(self.tasks)` and returns matching task, or calls `error("Task not found")`.
   - `TaskStore:start(id)` and `TaskStore:complete(id)`: look up via `self:find(id)` and call `:start()` or `:complete()`.
   - `TaskStore:pending()`: returns array table of tasks where `not task:is_done()`.
   - `TaskStore:status_counts()`: builds a dictionary `{ todo = 0, in_progress = 0, done = 0 }`, increments each task's `status` via `ipairs(self.tasks)`, and formats sorted `"key=count"` pairs using `pairs` + `table.sort`.
   - `TaskStore:report()`: returns `string.format("Total: %d, Pending: %d (%s)", #self.tasks, #self:pending(), self:status_counts())`.
3. `main.lua`:
   - Require `models` and `store`, create global `appStore = TaskStore:new()`.
   - Add `"Design schema"` (`models.PRIORITY.HIGH`), `"Write parser"` (`models.PRIORITY.MEDIUM`), and `"Polish docs"` (`models.PRIORITY.LOW`).
   - Call `appStore:add("   ")` inside `pcall` and print `"Caught: " .. tostring(err)`.
   - Call `appStore:start(2)` and `appStore:complete(1)`.
   - Print `appStore:report()`, then print `tostring(task)` for every task in `ipairs(appStore.tasks)`.
=== hint
Notice `appStore` is global in `main.lua` so tests can inspect it, while `models.lua` and `store.lua` return clean local module tables (`return M` / `return TaskStore`) loaded via `require(...)`.
=== starter
==> main.lua <==
local models = require("models")
local TaskStore = require("store")

appStore = TaskStore:new()

-- Add 3 tasks, trap empty title with pcall, start task 2, complete task 1, and print report + tasks

==> models.lua <==
local M = {}

M.PRIORITY = { LOW = 1, MEDIUM = 2, HIGH = 3 }

function M.make_id_gen(start)
  -- Return a closure generating 1, 2, 3...
end

local Task = {}
Task.__index = Task

-- Implement Task:new, Task:start, Task:complete, Task:is_done, and Task:__tostring

M.Task = Task
return M

==> store.lua <==
local models = require("models")

local TaskStore = {}
TaskStore.__index = TaskStore

-- Implement TaskStore:new, :add, :find, :start, :complete, :pending, :status_counts, and :report

return TaskStore
=== solution
==> main.lua <==
local models = require("models")
local TaskStore = require("store")

appStore = TaskStore:new()

appStore:add("Design schema", models.PRIORITY.HIGH)
appStore:add("Write parser", models.PRIORITY.MEDIUM)
appStore:add("Polish docs", models.PRIORITY.LOW)

local ok, err = pcall(function()
  appStore:add("   ")
end)
if not ok then
  print("Caught: " .. tostring(err))
end

appStore:start(2)
appStore:complete(1)

print(appStore:report())
for _, task in ipairs(appStore.tasks) do
  print(tostring(task))
end

==> models.lua <==
local M = {}

M.PRIORITY = { LOW = 1, MEDIUM = 2, HIGH = 3 }

function M.make_id_gen(start)
  local current = (start or 1) - 1
  return function()
    current = current + 1
    return current
  end
end

local Task = {}
Task.__index = Task

function Task:new(id, title, priority)
  return setmetatable({
    id = id,
    title = title,
    priority = priority or M.PRIORITY.MEDIUM,
    status = "todo"
  }, self)
end

function Task:start()
  self.status = "in_progress"
  return self
end

function Task:complete()
  self.status = "done"
  return self
end

function Task:is_done()
  return self.status == "done"
end

function Task:__tostring()
  return string.format("[#%d] %s (P%d) - %s", self.id, self.title, self.priority, self.status)
end

M.Task = Task
return M

==> store.lua <==
local models = require("models")

local TaskStore = {}
TaskStore.__index = TaskStore

function TaskStore:new()
  return setmetatable({
    tasks = {},
    next_id = models.make_id_gen(1)
  }, self)
end

function TaskStore:add(title, priority)
  assert(type(title) == "string" and string.match(title, "%S"), "Title cannot be empty")
  local task = models.Task:new(self.next_id(), title, priority)
  table.insert(self.tasks, task)
  return task
end

function TaskStore:find(id)
  for _, task in ipairs(self.tasks) do
    if task.id == id then
      return task
    end
  end
  error("Task not found")
end

function TaskStore:start(id)
  return self:find(id):start()
end

function TaskStore:complete(id)
  return self:find(id):complete()
end

function TaskStore:pending()
  local out = {}
  for _, task in ipairs(self.tasks) do
    if not task:is_done() then
      table.insert(out, task)
    end
  end
  return out
end

function TaskStore:status_counts()
  local counts = { todo = 0, in_progress = 0, done = 0 }
  for _, task in ipairs(self.tasks) do
    counts[task.status] = (counts[task.status] or 0) + 1
  end
  local keys = {}
  for k, _ in pairs(counts) do
    table.insert(keys, k)
  end
  table.sort(keys)
  local parts = {}
  for _, k in ipairs(keys) do
    table.insert(parts, k .. "=" .. counts[k])
  end
  return table.concat(parts, " ")
end

function TaskStore:report()
  return string.format("Total: %d, Pending: %d (%s)", #self.tasks, #self:pending(), self:status_counts())
end

return TaskStore
=== tests
output | Traps blank title, updates statuses, and prints full report | Caught: Title cannot be empty\nTotal: 3, Pending: 2 (done=1 in_progress=1 todo=1)\n[#1] Design schema (P3) - done\n[#2] Write parser (P2) - in_progress\n[#3] Polish docs (P1) - todo
expr | Stores 3 tasks with correct statuses | $var("appStore").tasks.length === 3 && $var("appStore").tasks[0].status === "done" && $var("appStore").tasks[1].status === "in_progress"
code | Uses require for models and store | /require\s*\(\s*["']models["']\s*\)[\s\S]*require\s*\(\s*["']store["']\s*\)/
code | Uses metatables __index and __tostring | /__index[\s\S]*__tostring/
code | Uses assert, error, pcall, pairs, and ipairs | /(?=[\s\S]*\bassert\b)(?=[\s\S]*\berror\b)(?=[\s\S]*\bpcall\b)(?=[\s\S]*\bpairs\b)(?=[\s\S]*\bipairs\b)/
