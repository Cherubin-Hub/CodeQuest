## Views & Shortcuts
- Use `get_object_or_404(Article, id=pk)` to raise `Http404` automatically instead of manual `try/except DoesNotExist`.
- Return redirects cleanly via `redirect("route-name")` or `redirect("/target/")`.
- Organize method handlers cleanly with class-based views (`View`, `ListView`, `DetailView`) wired via `.as_view()`.
