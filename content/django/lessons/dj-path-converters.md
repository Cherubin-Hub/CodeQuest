---
title: Path Converters (<int:>, <slug:>)
kind: theory_practice
xp: 10
---
=== theory
Capture dynamic URL segments with typed path converters:
- `path("posts/<int:post_id>/", views.post_detail)` passes integer `post_id` directly to your view
- `<slug:slug>` matches URL-safe strings (`hello-world-2`)
=== task
1. In `urls.py`, add:
   - `"users/<int:user_id>/"` → `views.user_detail`
   - `"tags/<slug:tag>/"` → `views.tag_posts`
2. In `views.py`, implement `user_detail(request, user_id)` returning `HttpResponse(f"User #{user_id}")` and `tag_posts(request, tag)` returning `HttpResponse(f"Tag: {tag}")`.
=== hint
Parameter names in `views.py` (`user_id`, `tag`) must match the converter names inside `<...>` in `urls.py`!
=== starter
==> views.py <==
from django.http import HttpResponse

def user_detail(request, user_id):
    return HttpResponse("")

def tag_posts(request, tag):
    return HttpResponse("")

==> urls.py <==
from django.urls import path
import views

urlpatterns = [
    # Add users/<int:user_id>/ and tags/<slug:tag>/
]
=== solution
==> views.py <==
from django.http import HttpResponse

def user_detail(request, user_id):
    return HttpResponse(f"User #{user_id}")

def tag_posts(request, tag):
    return HttpResponse(f"Tag: {tag}")

==> urls.py <==
from django.urls import path
import views

urlpatterns = [
    path("users/<int:user_id>/", views.user_detail),
    path("tags/<slug:tag>/", views.tag_posts),
]
=== tests
expr | <int:user_id> resolves digits and rejects non-digits with 404 | client.get("/users/42/").text == "User #42" and client.get("/users/abc/").status_code == 404
expr | <slug:tag> resolves slug strings | client.get("/tags/python-web/").text == "Tag: python-web"
