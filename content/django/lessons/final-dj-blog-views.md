---
title: Challenge: Multi-View Microblog
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine `models.py`, `templates/`, `render()`, `get_object_or_404`, and `urls.py` converters into a **Multi-View Microblog**.
=== task
Complete the microblog across its files:
1. `urls.py`: wire `""` (`name="post-list"`), `"posts/<slug:slug>/"` (`name="post-detail"`), and `"api/posts/"`.
2. `views.py`:
   - `post_list(request)`: renders `"feed.html"` with `posts = Post.objects.filter(published=True).order_by("-id")`.
   - `post_detail(request, slug)`: fetches `post = get_object_or_404(Post, slug=slug, published=True)` and renders `"detail.html"` with `{"post": post}`.
   - `api_posts(request)`: returns `JsonResponse({"posts": list(Post.objects.filter(published=True).values("title", "slug"))})`.
=== hint
Notice `Post.objects.filter(published=True)` ensures draft posts never leak onto public routes or JSON feeds!
=== starter
==> models.py <==
from django.db import models

class Post(models.Model):
    title = models.CharField(max_length=120)
    slug = models.SlugField()
    published = models.BooleanField(default=True)

Post.objects.create(title="Intro to Django", slug="intro-django", published=True)
Post.objects.create(title="Secret Draft", slug="secret-draft", published=False)

==> views.py <==
from django.http import JsonResponse
from django.shortcuts import render, get_object_or_404
from models import Post

def post_list(request):
    return render(request, "feed.html", {"posts": []})

def post_detail(request, slug):
    return JsonResponse({})

def api_posts(request):
    return JsonResponse({"posts": []})

==> urls.py <==
from django.urls import path
import views

urlpatterns = []

==> templates/feed.html <==
<ul>{% for p in posts %}<li>{{ p.title }}</li>{% endfor %}</ul>

==> templates/detail.html <==
<h1>{{ post.title }}</h1>
=== solution
==> models.py <==
from django.db import models

class Post(models.Model):
    title = models.CharField(max_length=120)
    slug = models.SlugField()
    published = models.BooleanField(default=True)

Post.objects.create(title="Intro to Django", slug="intro-django", published=True)
Post.objects.create(title="Secret Draft", slug="secret-draft", published=False)

==> views.py <==
from django.http import JsonResponse
from django.shortcuts import render, get_object_or_404
from models import Post

def post_list(request):
    posts = Post.objects.filter(published=True).order_by("-id")
    return render(request, "feed.html", {"posts": posts})

def post_detail(request, slug):
    post = get_object_or_404(Post, slug=slug, published=True)
    return render(request, "detail.html", {"post": post})

def api_posts(request):
    qs = Post.objects.filter(published=True)
    return JsonResponse({"posts": list(qs.values("title", "slug"))})

==> urls.py <==
from django.urls import path
import views

urlpatterns = [
    path("", views.post_list, name="post-list"),
    path("posts/<slug:slug>/", views.post_detail, name="post-detail"),
    path("api/posts/", views.api_posts),
]

==> templates/feed.html <==
<ul>{% for p in posts %}<li>{{ p.title }}</li>{% endfor %}</ul>

==> templates/detail.html <==
<h1>{{ post.title }}</h1>
=== tests
expr | Hides draft posts across feed HTML, detail 404, and JSON API | "Intro to Django" in client.get("/").text and "Secret Draft" not in client.get("/").text and client.get("/posts/intro-django/").status_code == 200 and client.get("/posts/secret-draft/").status_code == 404 and client.get("/api/posts/").json() == {"posts": [{"title": "Intro to Django", "slug": "intro-django"}]}
