---
title: Challenge: Docs Portal Router
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine `include()`, typed path converters, named URLs, `reverse()`, and `JsonResponse` into a modular **Docs Portal Router**.
=== task
1. In `docs/urls.py`:
   - Wire `""` (`name="docs-home"`) returning `JsonResponse({"section": "docs"})`.
   - Wire `"<slug:topic>/<int:step>/"` (`name="docs-step"`) returning `JsonResponse({"topic": topic, "step": step, "self": reverse("docs-step", kwargs={"topic": topic, "step": step})})`.
2. In root `urls.py`: include `docs.urls` at `"docs/"` cleanly.
=== hint
Notice how `reverse("docs-step", ...)` automatically includes the mounted `"docs/"` prefix!
=== starter
==> urls.py <==
from django.urls import path, include

urlpatterns = [
    # Mount docs.urls under "docs/"
]

==> docs/urls.py <==
from django.urls import path, reverse
from django.http import JsonResponse

def docs_home(request):
    return JsonResponse({})

def docs_step(request, topic, step):
    return JsonResponse({})

urlpatterns = []
=== solution
==> urls.py <==
from django.urls import path, include

urlpatterns = [
    path("docs/", include("docs.urls")),
]

==> docs/urls.py <==
from django.urls import path, reverse
from django.http import JsonResponse

def docs_home(request):
    return JsonResponse({"section": "docs"})

def docs_step(request, topic, step):
    return JsonResponse({
        "topic": topic,
        "step": step,
        "self": reverse("docs-step", kwargs={"topic": topic, "step": step}),
    })

urlpatterns = [
    path("", docs_home, name="docs-home"),
    path("<slug:topic>/<int:step>/", docs_step, name="docs-step"),
]
=== tests
expr | Docs home and nested topic step resolve with integer type & reverse self link | client.get("/docs/").json() == {"section": "docs"} and client.get("/docs/models/3/").json() == {"topic": "models", "step": 3, "self": "/docs/models/3/"} and client.get("/docs/models/abc/").status_code == 404
