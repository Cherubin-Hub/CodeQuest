## Introduction to Django
- Django views take an `HttpRequest` (`request`) and return an `HttpResponse` or `JsonResponse`.
- Import response classes from `django.http`:
  ```python
  from django.http import HttpResponse, JsonResponse
  ```
- Inspect `request.method`, `request.path`, `request.GET`, `request.POST`, and `request.body`.
