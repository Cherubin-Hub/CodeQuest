---
title: Input Validation & Type Checks
kind: theory_practice
xp: 10
---
=== theory
Before using untrusted array payloads, validate keys and types safely with:
- `isset($data['email'])` — exists and is not `null`
- `empty($val)` — `""`, `0`, `"0"`, `null`, `[]`, or `false`
- `is_string()`, `is_int()`, `is_numeric()`, `intval()`
=== task
Implement `validateSignup(array $data): array` returning `$errors` (an indexed list of error strings):
1. If `empty(trim($data["name"] ?? ""))`, add `"Name required"`.
2. If `!str_contains($data["email"] ?? "", "@")`, add `"Valid email required"`.
3. If `!is_numeric($data["age"] ?? "") || intval($data["age"]) < 13`, add `"Must be 13+"`.
Echo `json_encode(validateSignup(["name" => "", "email" => "bad", "age" => "10"]))`.
=== hint
Notice `$data["name"] ?? ""` prevents missing-key errors cleanly before `trim(...)`.
=== starter
<?php
function validateSignup(array $data): array {
  $errors = [];
  // Validate name, email, and age
  return $errors;
}

echo json_encode(validateSignup(["name" => "", "email" => "bad", "age" => "10"]));
=== solution
<?php
function validateSignup(array $data): array {
  $errors = [];
  if (empty(trim($data["name"] ?? ""))) {
    $errors[] = "Name required";
  }
  if (!str_contains($data["email"] ?? "", "@")) {
    $errors[] = "Valid email required";
  }
  if (!is_numeric($data["age"] ?? "") || intval($data["age"]) < 13) {
    $errors[] = "Must be 13+";
  }
  return $errors;
}

echo json_encode(validateSignup(["name" => "", "email" => "bad", "age" => "10"]));
=== tests
expr | Invalid payload produces all 3 validation messages | JSON.stringify($call("validateSignup", { name: "", email: "bad", age: "10" })) === '["Name required","Valid email required","Must be 13+"]'
expr | Valid signup returns empty error array | $call("validateSignup", { name: "Ada", email: "ada@php.net", age: "22" }).length === 0
