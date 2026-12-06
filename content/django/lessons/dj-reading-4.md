---
title: Add Search Filtering to a Working Endpoint
kind: theory_practice
xp: 15
---
=== theory
Extending an existing view cleanly means reading optional query parameters (`request.GET.get("q", "").strip()`) and chaining `.filter(...)` on the base QuerySet only when present.
=== task
In `views.py`, extend `job_board(request)` so:
1. If `?q=` is provided, filter `jobs` with `title__icontains=q`.
2. If `?remote=true`, filter `jobs` with `remote=True`.
3. Return `JsonResponse({"jobs": list(jobs.values("id", "title", "remote"))})`.
=== hint
Chain `if q: jobs = jobs.filter(title__icontains=q)` and `if request.GET.get("remote") == "true": jobs = jobs.filter(remote=True)` cleanly!
=== starter
==> models.py <==
from django.db import models

class Job(models.Model):
    title = models.CharField(max_length=120)
    remote = models.BooleanField(default=True)

Job.objects.create(title="Backend Django Engineer", remote=True)
Job.objects.create(title="Frontend UI Lead", remote=False)
Job.objects.create(title="Django Platform Dev", remote=False)

==> views.py <==
from django.http import JsonResponse
from models import Job

def job_board(request):
    jobs = Job.objects.all()
    # Filter by ?q= and ?remote=true
    return JsonResponse({"jobs": list(jobs.values("id", "title", "remote"))})

==> urls.py <==
from django.urls import path
import views

urlpatterns = [
    path("jobs/", views.job_board),
]
=== solution
==> models.py <==
from django.db import models

class Job(models.Model):
    title = models.CharField(max_length=120)
    remote = models.BooleanField(default=True)

Job.objects.create(title="Backend Django Engineer", remote=True)
Job.objects.create(title="Frontend UI Lead", remote=False)
Job.objects.create(title="Django Platform Dev", remote=False)

==> views.py <==
from django.http import JsonResponse
from models import Job

def job_board(request):
    jobs = Job.objects.all()
    q = request.GET.get("q", "").strip()
    if q:
        jobs = jobs.filter(title__icontains=q)
    if request.GET.get("remote") == "true":
        jobs = jobs.filter(remote=True)
    return JsonResponse({"jobs": list(jobs.values("id", "title", "remote"))})

==> urls.py <==
from django.urls import path
import views

urlpatterns = [
    path("jobs/", views.job_board),
]
=== tests
expr | Combines ?q=django and ?remote=true filters accurately | len(client.get("/jobs/?q=django").json()["jobs"]) == 2 and len(client.get("/jobs/?q=django&remote=true").json()["jobs"]) == 1 and client.get("/jobs/?q=django&remote=true").json()["jobs"][0]["title"] == "Backend Django Engineer"
