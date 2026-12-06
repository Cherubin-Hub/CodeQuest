---
title: Template Tags ({% for %} & {% if %})
kind: theory_practice
xp: 10
---
=== theory
Django templates support looping and branching with `{% ... %}` tags:
- Loop over lists with an empty fallback:
  `{% for item in items %} ... {% empty %} No items {% endfor %}`
- Conditional blocks:
  `{% if user.is_pro %} Pro {% else %} Free {% endif %}`
=== task
Complete `templates/tasks.html` to render `tasks` (`[{"title": "Deploy", "done": True}, {"title": "Docs", "done": False}]`):
1. Loop with `{% for t in tasks %}` rendering `<li>{{ t.title }} - {% if t.done %}Done{% else %}Open{% endif %}</li>`.
2. Add an `{% empty %}<p>No tasks yet</p>{% endfor %}` fallback.
=== hint
Close both `{% endif %}` and `{% endfor %}` carefully inside `<ul>`.
=== starter
==> views.py <==
from django.shortcuts import render

def task_list(request):
    tasks = [
        {"title": "Deploy", "done": True},
        {"title": "Docs", "done": False},
    ]
    return render(request, "tasks.html", {"tasks": tasks})

==> urls.py <==
from django.urls import path
import views

urlpatterns = [
    path("tasks/", views.task_list),
]

==> templates/tasks.html <==
<h1>Tasks</h1>
<ul>
  <!-- Loop over tasks with if/else and empty -->
</ul>
=== solution
==> views.py <==
from django.shortcuts import render

def task_list(request):
    tasks = [
        {"title": "Deploy", "done": True},
        {"title": "Docs", "done": False},
    ]
    return render(request, "tasks.html", {"tasks": tasks})

==> urls.py <==
from django.urls import path
import views

urlpatterns = [
    path("tasks/", views.task_list),
]

==> templates/tasks.html <==
<h1>Tasks</h1>
<ul>
{% for t in tasks %}
  <li>{{ t.title }} - {% if t.done %}Done{% else %}Open{% endif %}</li>
{% empty %}
  <p>No tasks yet</p>
{% endfor %}
</ul>
=== tests
expr | Renders each task with Done/Open badge | "<li>Deploy - Done</li>" in client.get("/tasks/").text and "<li>Docs - Open</li>" in client.get("/tasks/").text
expr | Empty tag uses {% empty %} | "{% empty %}" in client.get("/tasks/").text or "{% empty %}" in open("/tmp/cq_dj_app/templates/tasks.html").read()
