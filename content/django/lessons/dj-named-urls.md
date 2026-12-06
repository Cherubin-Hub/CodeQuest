---
title: Named URLs & reverse()
kind: theory_practice
xp: 10
---
=== theory
Hardcoding URLs like `"/articles/5/"` everywhere makes route refactoring brittle. Give patterns a `name=` and compute URLs dynamically with `reverse()`:
```python
path("articles/<int:id>/", views.detail, name="article-detail")
reverse("article-detail", kwargs={"id": 5})  # "/articles/5/"
```
=== task
1. In `urls.py`, name `"articles/<int:id>/"` as `name="article-detail"` and `""` as `name="home"`.
2. In `views.py`, implement `go_article(request, id)` returning `JsonResponse({"url": reverse("article-detail", kwargs={"id": id})})`.
=== hint
Import `reverse` from `django.urls` in `views.py`!
=== starter
==> views.py <==
from django.http import HttpResponse, JsonResponse
from django.urls import reverse

def home(request):
    return HttpResponse("Home")

def article_detail(request, id):
    return HttpResponse(f"Article {id}")

def go_article(request, id):
    return JsonResponse({})

==> urls.py <==
from django.urls import path
import views

urlpatterns = [
    path("", views.home),
    path("articles/<int:id>/", views.article_detail),
    path("go/<int:id>/", views.go_article),
]
=== solution
==> views.py <==
from django.http import HttpResponse, JsonResponse
from django.urls import reverse

def home(request):
    return HttpResponse("Home")

def article_detail(request, id):
    return HttpResponse(f"Article {id}")

def go_article(request, id):
    return JsonResponse({"url": reverse("article-detail", kwargs={"id": id})})

==> urls.py <==
from django.urls import path
import views

urlpatterns = [
    path("", views.home, name="home"),
    path("articles/<int:id>/", views.article_detail, name="article-detail"),
    path("go/<int:id>/", views.go_article),
]
=== tests
expr | reverse resolves home and parameterized article-detail URL | client.get("/go/7/").json()["url"] == "/articles/7/" and views.reverse("home") == "/"
