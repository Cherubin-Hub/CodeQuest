---
title: JSON Collection Endpoint
kind: theory_practice
xp: 10
---
=== theory
Django serves lightweight JSON APIs cleanly directly from `Model.objects` using `.values(...)` inside `JsonResponse({"items": list(...)})`.
=== task
In `views.py`, build `api_todos(request)` mapped to `"api/todos/"`:
1. Filter `Todo.objects.all()` (plus optional `?done=true` or `?done=false` query parameter).
2. Return `JsonResponse({"todos": list(qs.values("id", "title", "done"))})`.
=== hint
Notice `list(qs.values("id", "title", "done"))` turns a QuerySet directly into a JSON-serializable list of dicts!
=== starter
==> models.py <==
from django.db import models

class Todo(models.Model):
    title = models.CharField(max_length=120)
    done = models.BooleanField(default=False)

Todo.objects.create(title="Write URLs", done=True)
Todo.objects.create(title="Add API", done=False)

==> views.py <==
from django.http import JsonResponse
from models import Todo

def api_todos(request):
    return JsonResponse({"todos": []})

==> urls.py <==
from django.urls import path
import views

urlpatterns = [
    path("api/todos/", views.api_todos),
]
=== solution
==> models.py <==
from django.db import models

class Todo(models.Model):
    title = models.CharField(max_length=120)
    done = models.BooleanField(default=False)

Todo.objects.create(title="Write URLs", done=True)
Todo.objects.create(title="Add API", done=False)

==> views.py <==
from django.http import JsonResponse
from models import Todo

def api_todos(request):
    qs = Todo.objects.all()
    done_param = request.GET.get("done")
    if done_param == "true":
        qs = qs.filter(done=True)
    elif done_param == "false":
        qs = qs.filter(done=False)
    return JsonResponse({"todos": list(qs.values("id", "title", "done"))})

==> urls.py <==
from django.urls import path
import views

urlpatterns = [
    path("api/todos/", views.api_todos),
]
=== tests
expr | Lists all todos and filters ?done=true cleanly | len(client.get("/api/todos/").json()["todos"]) == 2 and client.get("/api/todos/?done=true").json()["todos"][0]["title"] == "Write URLs"
