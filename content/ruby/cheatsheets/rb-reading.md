## Project Reading
- Multi-file Ruby projects split models, stores/services, and entry points into separate `.rb` files.
- Load sibling files from `main.rb` using `require_relative "models"`.
- Read module/class files first to discover `attr_reader`/`attr_accessor` attributes, mixins, and custom errors before wiring `main.rb`.
