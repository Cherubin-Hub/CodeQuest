---
title: Template Inheritance ({% extends %})
kind: theory_practice
xp: 10
---
=== theory
Avoid repeating `<header>`, navigation, and `<footer>` in every page by defining a parent layout `base.html` with `{% block name %}` slots and inheriting it via `{% extends "base.html" %}`!
=== task
1. In `templates/base.html`, define `<nav>CodeQuest</nav>` and `<main>{% block content %}{% endblock %}</main>`.
2. In `templates/feed.html`, extend `"base.html"` (`{% extends "base.html" %}`) and override `{% block content %}<h2>Latest Posts</h2>{% endblock %}`.
=== hint
`{% extends "base.html" %}` must be the first tag in `templates/feed.html`!
=== starter
==> views.py <==
from django.shortcuts import render

def feed(request):
    return render(request, "feed.html")

==> urls.py <==
from django.urls import path
import views

urlpatterns = [
    path("feed/", views.feed),
]

==> templates/base.html <==
<nav>CodeQuest</nav>
<main>{% block content %}{% endblock %}</main>

==> templates/feed.html <==
<h2>Latest Posts</h2>
=== solution
==> views.py <==
from django.shortcuts import render

def feed(request):
    return render(request, "feed.html")

==> urls.py <==
from django.urls import path
import views

urlpatterns = [
    path("feed/", views.feed),
]

==> templates/base.html <==
<nav>CodeQuest</nav>
<main>{% block content %}{% endblock %}</main>

==> templates/feed.html <==
{% extends "base.html" %}
{% block content %}<h2>Latest Posts</h2>{% endblock %}
=== tests
expr | Rendered feed includes shared nav and overridden block content | "<nav>CodeQuest</nav>" in client.get("/feed/").text and "<main><h2>Latest Posts</h2></main>" in client.get("/feed/").text
code | Uses {% extends "base.html" %} | /\{%\s*extends\s+["']base\.html["']\s*%\}/
