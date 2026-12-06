---
title: Item Detail, PUT & DELETE Endpoint
kind: theory_practice
xp: 15
---
=== theory
Combine `<int:id>` path parameters, `get_object_or_404`, and `request.method` to handle `GET`, `PUT`, and `DELETE` cleanly on `/api/todos/<int:id>/`.
=== task
In `views.py`, finish `todo_detail(request, id)`:
1. Look up `t = get_object_or_404(Todo, id=id)`.
2. On `GET`: return `JsonResponse({"id": t.id, "title": t.title, "done": t.done})`.
3. On `PUT`: parse JSON body, update `t.done` (`bool(...)`) and/or `t.title`, call `t.save()`, return `200` updated dict.
4. On `DELETE`: call `t.delete()` and return `JsonResponse({"deleted": id}, status=200)`.
=== hint
Calling `t.delete()` removes the row from `Todo.objects` so any later `GET` raises `Http404` (`404`) automatically!
=== starter
==> models.py <==
from django.db import models

class Todo(models.Model):
    title = models.CharField(max_length=120)
    done = models.BooleanField(default=False)

Todo.objects.create(title="Learn REST", done=False)

==> views.py <==
import json
from django.http import JsonResponse
from django.shortcuts import get_object_or_404
from models import Todo

def todo_detail(request, id):
    t = get_object_or_404(Todo, id=id)
    return JsonResponse({})

==> urls.py <==
from django.urls import path
import views

urlpatterns = [
    path("api/todos/<int:id>/", views.todo_detail),
]
=== solution
==> models.py <==
from django.db import models

class Todo(models.Model):
    title = models.CharField(max_length=120)
    done = models.BooleanField(default=False)

Todo.objects.create(title="Learn REST", done=False)

==> views.py <==
import json
from django.http import JsonResponse
from django.shortcuts import get_object_or_404
from models import Todo

def todo_detail(request, id):
    t = get_object_or_404(Todo, id=id)
    if request.method == "PUT":
        data = json.loads(request.body.decode("utf-8") or "{}")
        if "title" in data:
            t.title = str(data["title"]).strip()
        if "done" in data:
            t.done = bool(data["done"])
        t.save()
    elif request.method == "DELETE":
        t.delete()
        return JsonResponse({"deleted": id}, status=200)
    return JsonResponse({"id": t.id, "title": t.title, "done": t.done})

==> urls.py <==
from django.urls import path
import views

urlpatterns = [
    path("api/todos/<int:id>/", views.todo_detail),
]
=== tests
expr | GET, PUT toggle done=True, and DELETE -> 404 all succeed | client.get("/api/todos/1/").json()["done"] is False and client.put("/api/todos/1/", {"done": True}).json()["done"] is True and client.delete("/api/todos/1/").status_code == 200 and client.get("/api/todos/1/").status_code == 404
