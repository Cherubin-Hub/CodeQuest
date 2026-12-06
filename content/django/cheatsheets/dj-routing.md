## URLs & Routing
- Define routes in `urls.py` using `urlpatterns = [path(...)]`.
- Capture typed segments with `<int:id>`, `<str:name>`, or `<slug:slug>`.
- Name routes (`name="detail"`) to resolve URLs dynamically via `reverse("detail", kwargs={"id": 5})`.
- Mount sub-app routes cleanly via `path("blog/", include("blog.urls"))`.
