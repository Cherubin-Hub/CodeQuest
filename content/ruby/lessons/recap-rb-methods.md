---
title: Recap: Configurable Pipeline Builder
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine **default & keyword parameters**, `?`/`!` methods, `yield` + `block_given?`, and **lambdas** into a reusable data pipeline helper.
=== task
1. Define `def blank?(str)` returning `str.nil? || str.strip.empty?`.
2. Define `def clean_tags!(tags)` that strips whitespace from every item in place (or mutates `tags` with `.map!(&:strip)` and `.reject! { |t| blank?(t) }`), returning `tags`.
3. Define `def run_pipeline(items, prefix: "TAG", mapper: nil)`:
   - Copy `working = items.dup` and call `clean_tags!(working)`.
   - Transform each item using `mapper.call(t)` if `mapper` is provided, else `t.upcase`.
   - If `block_given?`, yield the transformed array (`yield(transformed)`). Otherwise return `transformed.map { |t| "#{prefix}:#{t}" }`.
4. Given `raw = ["  ruby ", " ", "rails  "]` and `slugify = ->(s) { s.downcase.gsub(" ", "-") }`:
   - Print `run_pipeline(raw).join(",")`
   - Print `run_pipeline(["  web api ", ""], mapper: slugify) { |arr| arr.join("|") }`
=== hint
Remember `clean_tags!` mutates its array in place (`tags.map!(&:strip); tags.reject! { |t| blank?(t) }; tags`).
=== starter
def blank?(str)
  # Return true if nil or whitespace-only
end

def clean_tags!(tags)
  # Strip and reject blank strings in place
end

def run_pipeline(items, prefix: "TAG", mapper: nil)
  # Clean copy, transform with mapper or upcase, and yield if block_given?
end

raw = ["  ruby ", " ", "rails  "]
slugify = ->(s) { s.downcase.gsub(" ", "-") }
# Print both pipeline runs
=== solution
def blank?(str)
  str.nil? || str.strip.empty?
end

def clean_tags!(tags)
  tags.map!(&:strip)
  tags.reject! { |t| blank?(t) }
  tags
end

def run_pipeline(items, prefix: "TAG", mapper: nil)
  working = items.dup
  clean_tags!(working)
  transformed = working.map { |t| mapper ? mapper.call(t) : t.upcase }
  return yield(transformed) if block_given?
  transformed.map { |t| "#{prefix}:#{t}" }
end

raw = ["  ruby ", " ", "rails  "]
slugify = ->(s) { s.downcase.gsub(" ", "-") }

puts run_pipeline(raw).join(",")
puts run_pipeline(["  web api ", ""], mapper: slugify) { |arr| arr.join("|") }
=== tests
output | Prints default pipeline and lambda + yield pipeline | TAG:RUBY,TAG:RAILS\nweb-api
expr | Handles empty entries and custom prefix | $call("run_pipeline", [" ", "go"], { prefix: "LANG" }).join(",") === "LANG:GO"
code | Uses yield and block_given? | /\byield\b[\s\S]*\bblock_given\?|\bblock_given\?[\s\S]*\byield\b/
code | Uses stabby lambda -> | /->\s*\(/
