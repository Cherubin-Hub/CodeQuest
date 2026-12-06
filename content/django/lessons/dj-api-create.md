---
title: JSON POST Creation Endpoint
kind: theory_practice
xp: 10
---
=== theory
In a JSON API, `POST` requests deliver a JSON body via `request.body`. Parse it with `json.loads(request.body.decode("utf-8"))`, validate required fields, save a Model row, and return HTTP `201 Created`.
=== task
In `views.py`, finish `todos_endpoint(request)`:
- On `GET`: return `JsonResponse({"todos": list(Todo.objects.values("id", "title", "done"))})`.
- On `POST`: parse JSON body (`json.loads(request.body.decode("utf-8") or "{}")`). If `title` stripped is empty, return `400`; otherwise create `Todo.objects.create(title=title)` and return `JsonResponse({"id": t.id, "title": t.title, "done": t.done}, status=201)`.
=== hint
Handle both invalid JSON (`try/except`) and empty `title` safely!
=== starter
==> models.py <==
from django.db import models

class Todo(models.Model):
    title = models.CharField(max_length=120)
    done = models.BooleanField(default=False)

==> views.py <==
import json
from django.http import JsonResponse
from models import Todo

def todos_endpoint(request):
    return JsonResponse({})

==> urls.py <==
from django.urls import path
import views

urlpatterns = [
    path("api/todos/", views.todos_endpoint),
]
=== solution
==> models.py <==
from django.db import models

class Todo(models.Model):
    title = models.CharField(max_length=120)
    done = models.BooleanField(default=False)

==> views.py <==
import json
from django.http import JsonResponse
from models import Todo

def todos_endpoint(request):
    if request.method == "POST":
        try:
            payload = json.loads(request.body.decode("utf-8") or "{}")
        except json.JSONDecodeError:
            return JsonResponse({"error": "Invalid JSON"}, status=400)
        title = str(payload.get("title", "")).strip()
        if not title:
            return JsonResponse({"error": "Title required"}, status=400)
        t = Todo.objects.create(title=title)
        return JsonResponse({"id": t.id, "title": t.title, "done": t.done}, status=201)
    return JsonResponse({"todos": list(Todo.objects.values("id", "title", "done"))})

==> urls.py <==
from django.urls import path
import views

urlpatterns = [
    path("api/todos/", views.todos_endpoint),
]
=== tests
expr | POST creates todo (201) and GET includes it | client.post("/api/todos/", {"title": ""}, content_type="application/json").status_code == 400 and client.post("/api/todos/", {"title": "Deploy API"}, content_type="application/json").status_code == 201 and client.get("/api/todos/").json()["todos"][0]["title"] == "Deploy API"
