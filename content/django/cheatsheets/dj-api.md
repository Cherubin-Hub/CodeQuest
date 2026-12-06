## JSON Endpoints With Django
- Return `JsonResponse({"items": ...})` (or `JsonResponse(list_data, safe=False)`).
- Enforce allowed methods cleanly with `@require_http_methods(["GET", "POST"])` or `if request.method == "POST":`.
- Parse JSON request bodies with `json.loads(request.body.decode("utf-8"))`.
