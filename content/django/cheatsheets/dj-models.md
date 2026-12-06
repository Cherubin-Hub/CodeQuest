## Models & QuerySets
- Define database models by subclassing `models.Model` (`CharField`, `TextField`, `IntegerField`, `BooleanField`, `ForeignKey`).
- Query via `<Model>.objects`: `.create(...)`, `.all()`, `.filter(...)`, `.exclude(...)`, `.order_by("-id")`, `.get(...)`, `.count()`, `.exists()`.
- Use lookup suffixes like `title__icontains="django"` or `price__gte=20`.
