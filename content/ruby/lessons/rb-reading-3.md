---
title: Reading Exception Flows
kind: theory_practice
xp: 10
---
=== theory
When reading service modules, look for custom `StandardError` subclasses and see which helper methods `raise` them so the caller can `rescue` gracefully.
=== task
Read `validator.rb` and `main.rb`, then complete `main.rb`:
1. Iterate over `inputs = ["", "ada", "bob_admin"]`.
2. Inside `begin`, call `user = Auth.register(name)` and print `"OK:#{user}"`.
3. Rescue `Auth::ReservedNameError => e` and print `"RESERVED:#{e.message}"`.
4. Rescue `Auth::InvalidNameError => e` and print `"INVALID:#{e.message}"`.
=== hint
Notice `Auth.register` raises `Auth::InvalidNameError` for blank names and `Auth::ReservedNameError` if `"admin"` is in the name.
=== starter
==> validator.rb <==
module Auth
  class InvalidNameError < StandardError; end
  class ReservedNameError < StandardError; end

  def self.register(name)
    cleaned = name.to_s.strip
    raise InvalidNameError, "Empty name" if cleaned.empty?
    raise ReservedNameError, "Cannot use admin" if cleaned.include?("admin")
    cleaned.downcase
  end
end

==> main.rb <==
require_relative "validator"

inputs = ["", "ada", "bob_admin"]
# Iterate inputs, call Auth.register inside begin/rescue, and print status lines
=== solution
==> validator.rb <==
module Auth
  class InvalidNameError < StandardError; end
  class ReservedNameError < StandardError; end

  def self.register(name)
    cleaned = name.to_s.strip
    raise InvalidNameError, "Empty name" if cleaned.empty?
    raise ReservedNameError, "Cannot use admin" if cleaned.include?("admin")
    cleaned.downcase
  end
end

==> main.rb <==
require_relative "validator"

inputs = ["", "ada", "bob_admin"]
inputs.each do |name|
  begin
    user = Auth.register(name)
    puts "OK:#{user}"
  rescue Auth::ReservedNameError => e
    puts "RESERVED:#{e.message}"
  rescue Auth::InvalidNameError => e
    puts "INVALID:#{e.message}"
  end
end
=== tests
output | Prints INVALID, OK, and RESERVED outcomes | INVALID:Empty name\nOK:ada\nRESERVED:Cannot use admin
code | Rescues Auth::ReservedNameError and Auth::InvalidNameError | /rescue\s+Auth::ReservedNameError[\s\S]*rescue\s+Auth::InvalidNameError/
