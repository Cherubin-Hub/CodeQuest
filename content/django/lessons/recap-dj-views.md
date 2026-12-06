---
title: Recap: Bookshop View Suite
kind: mastery
xp: 20
gems: 4
---
=== theory
Combine `View.as_view()`, `get_object_or_404`, `redirect`, and `JsonResponse` inside a clean multi-view suite.
=== task
In `views.py`:
1. Implement `BooksView(View)` with `.get(self, request)` returning `JsonResponse({"titles": [b.title for b in Book.objects.all()]})` and `.post(self, request)` creating `Book.objects.create(title=request.POST.get("title", "Untitled"))` and returning `JsonResponse({"id": b.id, "title": b.title}, status=201)`.
2. Implement `book_detail(request, id)` using `get_object_or_404(Book, id=id)` returning `JsonResponse({"id": b.id, "title": b.title})`.
3. Wire `"books/"` to `BooksView.as_view()` and `"books/<int:id>/"` to `views.book_detail` in `urls.py`.
=== hint
Subclass `from django.views import View` so `get` and `post` handle separate HTTP verbs cleanly!
=== starter
==> models.py <==
from django.db import models

class Book(models.Model):
    title = models.CharField(max_length=120)

Book.objects.create(title="Django Design")

==> views.py <==
from django.http import JsonResponse
from django.shortcuts import get_object_or_404
from django.views import View
from models import Book

# Implement BooksView(View) and book_detail

==> urls.py <==
from django.urls import path
import views

urlpatterns = []
=== solution
==> models.py <==
from django.db import models

class Book(models.Model):
    title = models.CharField(max_length=120)

Book.objects.create(title="Django Design")

==> views.py <==
from django.http import JsonResponse
from django.shortcuts import get_object_or_404
from django.views import View
from models import Book

class BooksView(View):
    def get(self, request):
        return JsonResponse({"titles": [b.title for b in Book.objects.all()]})

    def post(self, request):
        b = Book.objects.create(title=request.POST.get("title", "Untitled"))
        return JsonResponse({"id": b.id, "title": b.title}, status=201)

def book_detail(request, id):
    b = get_object_or_404(Book, id=id)
    return JsonResponse({"id": b.id, "title": b.title})

==> urls.py <==
from django.urls import path
import views

urlpatterns = [
    path("books/", views.BooksView.as_view()),
    path("books/<int:id>/", views.book_detail),
]
=== tests
expr | GET/POST /books/ and /books/2/ + 404 work end-to-end | client.get("/books/").json() == {"titles": ["Django Design"]} and client.post("/books/", {"title": "Python Mastery"}).status_code == 201 and client.get("/books/2/").json()["title"] == "Python Mastery" and client.get("/books/99/").status_code == 404
