---
title: Final Project: Task Engine
kind: project
xp: 100
gems: 25
---
=== theory
Unite everything from **Ruby Fundamentals** into a multi-file **Task Engine** across three `.rb` files:
- `models.rb`: Custom `TaskError < StandardError`, `Summarizable` mixin module, and `TaskItem` class using `attr_reader`, `attr_accessor`, `is_done?`, and `summary`.
- `task_store.rb`: `TaskStore` class managing `@tasks`, raising `TaskError` on invalid input or missing IDs, and querying with `Enumerable` (`select`, `reject`, `find`, `&:is_done?`).
- `main.rb`: Loads `models` and `task_store` with `require_relative`, rescues `TaskError`, transitions task statuses, and prints the report and task summaries.
=== task
Complete the three Ruby files:
1. `models.rb`:
   - `class TaskError < StandardError; end`
   - `module Summarizable` with `def summary`: `"[##{id}] #{title} (P#{priority}) - #{status}"`
   - `class TaskItem`:
     - `include Summarizable`
     - `attr_reader :id, :title, :priority`
     - `attr_accessor :status`
     - `def initialize(id, title, priority, status = :todo)`
     - `def is_done?` returning `@status == :done`
2. `task_store.rb`:
   - `class TaskStore`:
     - `attr_reader :tasks`
     - `def initialize`: `@tasks = []`, `@next_id = 1`
     - `def add(title, priority: 2)`:
       - `raise TaskError, "Title cannot be empty"` if `title.nil? || title.strip.empty?`
       - Create `TaskItem.new(@next_id, title.strip, priority, :todo)`, increment `@next_id += 1`, push to `@tasks`, and return the item.
     - `def start!(id)` and `def complete!(id)`:
       - Find task where `t.id == id`; if missing, `raise TaskError, "Task not found"`.
       - Update `task.status = :in_progress` (for `start!`) or `:done` (for `complete!`) and return `task`.
     - `def pending` returning `@tasks.reject(&:is_done?)`.
     - `def report` returning `"Total: #{@tasks.size}, Pending: #{pending.size}"`.
3. `main.rb`:
   - Require `models` and `task_store` via `require_relative`.
   - Create `store = TaskStore.new`.
   - Add `"Design schema"` (`priority: 3`), `"Write parser"` (`priority: 2`), and `"Polish docs"` (`priority: 1`).
   - Test `store.add("   ")` inside `begin ... rescue TaskError => e` and print `"Caught: #{e.message}"`.
   - Call `store.start!(2)` and `store.complete!(1)`.
   - Print `store.report`, then print `task.summary` for every task in `store.tasks`.
=== hint
In `task_store.rb`, use `@tasks.find { |t| t.id == id }` and `raise TaskError, "Task not found" unless task` before updating `task.status`.
=== starter
==> main.rb <==
require_relative "models"
require_relative "task_store"

store = TaskStore.new
# Add 3 tasks, rescue TaskError on blank title, start!(2), complete!(1), and print report + summaries

==> models.rb <==
class TaskError < StandardError; end

module Summarizable
  def summary
    "[##{id}] #{title} (P#{priority}) - #{status}"
  end
end

# Implement class TaskItem with include Summarizable, attr_reader, attr_accessor, initialize, and is_done?

==> task_store.rb <==
class TaskStore
  attr_reader :tasks

  def initialize
    @tasks = []
    @next_id = 1
  end

  # Implement add, start!, complete!, pending, and report
end
=== solution
==> main.rb <==
require_relative "models"
require_relative "task_store"

store = TaskStore.new
store.add("Design schema", priority: 3)
store.add("Write parser", priority: 2)
store.add("Polish docs", priority: 1)

begin
  store.add("   ")
rescue TaskError => e
  puts "Caught: #{e.message}"
end

store.start!(2)
store.complete!(1)

puts store.report
store.tasks.each { |task| puts task.summary }

==> models.rb <==
class TaskError < StandardError; end

module Summarizable
  def summary
    "[##{id}] #{title} (P#{priority}) - #{status}"
  end
end

class TaskItem
  include Summarizable
  attr_reader :id, :title, :priority
  attr_accessor :status

  def initialize(id, title, priority, status = :todo)
    @id = id
    @title = title
    @priority = priority
    @status = status
  end

  def is_done?
    @status == :done
  end
end

==> task_store.rb <==
class TaskStore
  attr_reader :tasks

  def initialize
    @tasks = []
    @next_id = 1
  end

  def add(title, priority: 2)
    raise TaskError, "Title cannot be empty" if title.nil? || title.strip.empty?
    item = TaskItem.new(@next_id, title.strip, priority, :todo)
    @next_id += 1
    @tasks << item
    item
  end

  def start!(id)
    task = @tasks.find { |t| t.id == id }
    raise TaskError, "Task not found" unless task
    task.status = :in_progress
    task
  end

  def complete!(id)
    task = @tasks.find { |t| t.id == id }
    raise TaskError, "Task not found" unless task
    task.status = :done
    task
  end

  def pending
    @tasks.reject(&:is_done?)
  end

  def report
    "Total: #{@tasks.size}, Pending: #{pending.size}"
  end
end
=== tests
output | Catches empty title, updates statuses, and prints full report | Caught: Title cannot be empty\nTotal: 3, Pending: 2\n[#1] Design schema (P3) - done\n[#2] Write parser (P2) - in_progress\n[#3] Polish docs (P1) - todo
expr | Stores 3 tasks with updated statuses | $var("store").tasks.length === 3 && $var("store").tasks[0].status === ":done" && $var("store").tasks[1].status === ":in_progress"
code | Mixes in Summarizable module | /\bmodule\s+Summarizable[\s\S]*\binclude\s+Summarizable/
code | Defines custom TaskError < StandardError | /class\s+TaskError\s*<\s*StandardError/
code | Uses require_relative and rescue TaskError | /require_relative\s+"models"[\s\S]*\brescue\s+TaskError/
code | Defines attr_accessor on TaskItem | /\battr_accessor\b/
