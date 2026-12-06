---
title: Class-Based Views (View, ListView, DetailView)
kind: theory_practice
xp: 10
---
=== theory
Class-based views (`ListView`, `DetailView`, or base `View`) let you structure common CRUD pages declaratively and wire them in `urls.py` with `.as_view()`:
```python
class PostListView(ListView):
    model = Post
    template_name = "posts.html"
    context_object_name = "posts"
```
=== task
1. In `views.py`, build `CourseListView(ListView)` with `model = Course`, `template_name = "courses.html"`, and `context_object_name = "courses"`, plus `CourseDetailView(DetailView)` with `model = Course`, `template_name = "course_detail.html"`, and `context_object_name = "course"`.
2. Wire `"courses/"` to `views.CourseListView.as_view()` and `"courses/<int:pk>/"` to `views.CourseDetailView.as_view()` in `urls.py`.
=== hint
Notice `DetailView` expects `<int:pk>` (or `<int:id>`) cleanly in `urls.py`, and `.as_view()` converts the class into a Django view callable!
=== starter
==> models.py <==
from django.db import models

class Course(models.Model):
    title = models.CharField(max_length=100)

Course.objects.create(title="Django Views")
Course.objects.create(title="Django Models")

==> views.py <==
from django.views.generic import ListView, DetailView
from models import Course

# Define CourseListView and CourseDetailView

==> urls.py <==
from django.urls import path
import views

urlpatterns = [
    # Wire courses/ and courses/<int:pk>/ using .as_view()
]

==> templates/courses.html <==
<ul>{% for c in courses %}<li>{{ c.title }}</li>{% endfor %}</ul>

==> templates/course_detail.html <==
<h1>{{ course.title }}</h1>
=== solution
==> models.py <==
from django.db import models

class Course(models.Model):
    title = models.CharField(max_length=100)

Course.objects.create(title="Django Views")
Course.objects.create(title="Django Models")

==> views.py <==
from django.views.generic import ListView, DetailView
from models import Course

class CourseListView(ListView):
    model = Course
    template_name = "courses.html"
    context_object_name = "courses"

class CourseDetailView(DetailView):
    model = Course
    template_name = "course_detail.html"
    context_object_name = "course"

==> urls.py <==
from django.urls import path
import views

urlpatterns = [
    path("courses/", views.CourseListView.as_view()),
    path("courses/<int:pk>/", views.CourseDetailView.as_view()),
]

==> templates/courses.html <==
<ul>{% for c in courses %}<li>{{ c.title }}</li>{% endfor %}</ul>

==> templates/course_detail.html <==
<h1>{{ course.title }}</h1>
=== tests
expr | ListView and DetailView render courses and individual detail page | "<li>Django Views</li>" in client.get("/courses/").text and "<h1>Django Models</h1>" in client.get("/courses/2/").text and client.get("/courses/99/").status_code == 404
