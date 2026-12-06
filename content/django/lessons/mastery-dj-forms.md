---
title: Challenge: Ticket Submission Flow
kind: mastery
xp: 25
gems: 5
---
=== theory
Connect `models.py`, custom `forms.py`, and `views.py` together into a validated **Ticket Submission Flow**.
=== task
1. In `models.py`, `Issue(models.Model)` defines `subject` (`CharField`) and `severity` (`IntegerField`).
2. In `forms.py`, define `IssueForm(forms.Form)` with `subject = forms.CharField(min_length=4)` and `severity = forms.IntegerField(min_value=1, max_value=5)`. Add `clean_subject(self)` rejecting subjects containing `"test"` (case-insensitive) via `forms.ValidationError`.
3. In `views.py`, `submit_issue(request)` validates `IssueForm(request.POST)`; on success calls `Issue.objects.create(**form.cleaned_data)` and returns `JsonResponse({"id": item.id, "subject": item.subject}, status=201)`; on failure returns `JsonResponse({"errors": form.errors}, status=400)`.
=== hint
Pass `**form.cleaned_data` straight into `Issue.objects.create(...)` once `form.is_valid()` succeeds!
=== starter
==> models.py <==
from django.db import models

class Issue(models.Model):
    subject = models.CharField(max_length=120)
    severity = models.IntegerField(default=1)

==> forms.py <==
from django import forms

# Define IssueForm with subject, severity, and clean_subject

==> views.py <==
from django.http import JsonResponse
from models import Issue
from forms import IssueForm

def submit_issue(request):
    return JsonResponse({}, status=400)

==> urls.py <==
from django.urls import path
import views

urlpatterns = [
    path("issues/", views.submit_issue),
]
=== solution
==> models.py <==
from django.db import models

class Issue(models.Model):
    subject = models.CharField(max_length=120)
    severity = models.IntegerField(default=1)

==> forms.py <==
from django import forms

class IssueForm(forms.Form):
    subject = forms.CharField(min_length=4)
    severity = forms.IntegerField(min_value=1, max_value=5)

    def clean_subject(self):
        subj = self.cleaned_data["subject"]
        if "test" in subj.lower():
            raise forms.ValidationError("Subject cannot be a test placeholder.")
        return subj

==> views.py <==
from django.http import JsonResponse
from models import Issue
from forms import IssueForm

def submit_issue(request):
    form = IssueForm(request.POST)
    if form.is_valid():
        item = Issue.objects.create(**form.cleaned_data)
        return JsonResponse({"id": item.id, "subject": item.subject}, status=201)
    return JsonResponse({"errors": form.errors}, status=400)

==> urls.py <==
from django.urls import path
import views

urlpatterns = [
    path("issues/", views.submit_issue),
]
=== tests
expr | Blocks test placeholders and out-of-range severity with 400, saves valid issue with 201 | client.post("/issues/", {"subject": "Test bug", "severity": 3}).status_code == 400 and client.post("/issues/", {"subject": "Login fails", "severity": 9}).status_code == 400 and client.post("/issues/", {"subject": "Login fails", "severity": 4}).status_code == 201 and models.Issue.objects.count() == 1
