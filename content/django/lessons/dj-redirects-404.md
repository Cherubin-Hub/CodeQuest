---
title: get_object_or_404 & redirect()
kind: theory_practice
xp: 10
---
=== theory
Two shortcuts remove repetitive boilerplate inside Django views:
- `get_object_or_404(Article, id=pk)` returns the record or raises `Http404` automatically (`404` response)
- `redirect("route-name")` redirects cleanly via HTTP `302`
=== task
In `views.py`:
1. In `post_detail(request, id)`: use `get_object_or_404(Article, id=id)` and return `JsonResponse({"id": art.id, "title": art.title})`.
2. In `latest_redirect(request)`: return `redirect("article-detail", id=1)`.
=== hint
Both `get_object_or_404` and `redirect` live in `django.shortcuts`!
=== starter
==> models.py <==
from django.db import models

class Article(models.Model):
    title = models.CharField(max_length=120)

Article.objects.create(title="First Article")

==> views.py <==
from django.http import JsonResponse
from models import Article

def post_detail(request, id):
    return JsonResponse({})

def latest_redirect(request):
    return JsonResponse({})

==> urls.py <==
from django.urls import path
import views

urlpatterns = [
    path("articles/<int:id>/", views.post_detail, name="article-detail"),
    path("latest/", views.latest_redirect),
]
=== solution
==> models.py <==
from django.db import models

class Article(models.Model):
    title = models.CharField(max_length=120)

Article.objects.create(title="First Article")

==> views.py <==
from django.http import JsonResponse
from django.shortcuts import get_object_or_404, redirect
from models import Article

def post_detail(request, id):
    art = get_object_or_404(Article, id=id)
    return JsonResponse({"id": art.id, "title": art.title})

def latest_redirect(request):
    return redirect("article-detail", id=1)

==> urls.py <==
from django.urls import path
import views

urlpatterns = [
    path("articles/<int:id>/", views.post_detail, name="article-detail"),
    path("latest/", views.latest_redirect),
]
=== tests
expr | Valid ID returns article JSON and missing ID returns 404 | client.get("/articles/1/").json() == {"id": 1, "title": "First Article"} and client.get("/articles/99/").status_code == 404
expr | /latest/ redirects cleanly to /articles/1/ | client.get("/latest/").status_code == 302 and client.get("/latest/").url == "/articles/1/"
