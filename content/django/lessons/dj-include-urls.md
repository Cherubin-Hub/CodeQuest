---
title: Splitting Routes With include()
kind: theory_practice
xp: 10
---
=== theory
Large Django projects split URLs per app (`blog/urls.py`, `shop/urls.py`) and mount them in root `urls.py` using `include()`:
```python
path("blog/", include("blog.urls"))
```
=== task
1. In `blog/urls.py`, define `urlpatterns` mapping `""` to `list_posts` and `"<slug:slug>/"` to `post_detail`.
2. In root `urls.py`, mount `blog/urls.py` cleanly under `"blog/"` via `include("blog.urls")`.
=== hint
Notice inside `blog/urls.py` the patterns do NOT repeat `"blog/"` — the prefix comes from root `urls.py`!
=== starter
==> urls.py <==
from django.urls import path, include

urlpatterns = [
    # Include blog.urls under "blog/"
]

==> blog/urls.py <==
from django.urls import path
from django.http import HttpResponse

def list_posts(request):
    return HttpResponse("All Blog Posts")

def post_detail(request, slug):
    return HttpResponse(f"Post: {slug}")

urlpatterns = [
    # Add "" and "<slug:slug>/"
]
=== solution
==> urls.py <==
from django.urls import path, include

urlpatterns = [
    path("blog/", include("blog.urls")),
]

==> blog/urls.py <==
from django.urls import path
from django.http import HttpResponse

def list_posts(request):
    return HttpResponse("All Blog Posts")

def post_detail(request, slug):
    return HttpResponse(f"Post: {slug}")

urlpatterns = [
    path("", list_posts, name="blog-list"),
    path("<slug:slug>/", post_detail, name="blog-detail"),
]
=== tests
expr | Included /blog/ and /blog/hello-django/ resolve cleanly | client.get("/blog/").text == "All Blog Posts" and client.get("/blog/hello-django/").text == "Post: hello-django"
code | Uses include("blog.urls") | /include\s*\(\s*["']blog\.urls["']\s*\)/
