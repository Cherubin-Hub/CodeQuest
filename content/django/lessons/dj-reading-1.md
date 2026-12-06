---
title: Reading a Multi-File Blog App
kind: theory_practice
xp: 10
---
=== theory
Explore an existing Django project across `models.py`, `views.py`, `urls.py`, and `templates/post.html`. Read how each piece connects before wiring the missing detail view.
=== task
In `views.py` and `urls.py`, wire `post_detail(request, id)` so `GET /posts/<int:id>/` fetches `post = get_object_or_404(Post, id=id)` and renders `"post.html"` with `{"post": post}`.
=== hint
Notice `templates/post.html` already reads `{{ post.title }}` and `{{ post.body }}`!
=== starter
==> models.py <==
from django.db import models

class Post(models.Model):
    title = models.CharField(max_length=120)
    body = models.TextField()

Post.objects.create(title="Django Architecture", body="Clean separation of models, views, and templates.")

==> views.py <==
from django.shortcuts import render, get_object_or_404
from models import Post

def post_list(request):
    return render(request, "list.html", {"posts": Post.objects.all()})

# Add post_detail(request, id)

==> urls.py <==
from django.urls import path
import views

urlpatterns = [
    path("posts/", views.post_list),
    # Wire posts/<int:id>/
]

==> templates/list.html <==
<ul>{% for p in posts %}<li>{{ p.title }}</li>{% endfor %}</ul>

==> templates/post.html <==
<h1>{{ post.title }}</h1><p>{{ post.body }}</p>
=== solution
==> models.py <==
from django.db import models

class Post(models.Model):
    title = models.CharField(max_length=120)
    body = models.TextField()

Post.objects.create(title="Django Architecture", body="Clean separation of models, views, and templates.")

==> views.py <==
from django.shortcuts import render, get_object_or_404
from models import Post

def post_list(request):
    return render(request, "list.html", {"posts": Post.objects.all()})

def post_detail(request, id):
    post = get_object_or_404(Post, id=id)
    return render(request, "post.html", {"post": post})

==> urls.py <==
from django.urls import path
import views

urlpatterns = [
    path("posts/", views.post_list),
    path("posts/<int:id>/", views.post_detail),
]

==> templates/list.html <==
<ul>{% for p in posts %}<li>{{ p.title }}</li>{% endfor %}</ul>

==> templates/post.html <==
<h1>{{ post.title }}</h1><p>{{ post.body }}</p>
=== tests
expr | /posts/1/ renders detail page and /posts/99/ returns 404 | "<h1>Django Architecture</h1>" in client.get("/posts/1/").text and client.get("/posts/99/").status_code == 404
