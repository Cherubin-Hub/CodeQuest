## Structs, Pointers, and Methods
- Define structs with `type User struct { Name string; Age int }`; omitted fields receive zero values.
- Take a variable's address with `&x` (`*T`) and read/mutate through a pointer with `*p`.
- Go automatically dereferences struct pointers for field access (`p.Name`) and method calls (`p.Update()`).
- Use value receivers `func (u User) Info() string` for read-only methods and pointer receivers `func (u *User) Rename(n string)` to mutate state.
- Implement `String() string` on a type so `fmt.Println` and `%v` format it automatically.
- Embed structs (`type Admin struct { User; Role string }`) to promote fields and methods directly onto the outer struct.
