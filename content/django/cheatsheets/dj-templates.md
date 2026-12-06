## Templates & Context
- Render templates with `render(request, "home.html", {"title": "News"})`.
- Output variables with `{{ var }}` and chain filters like `{{ name|upper }}`, `{{ items|length }}`, `{{ bio|default:"N/A" }}`.
- Loop and branch safely with `{% for item in items %} ... {% empty %} ... {% endfor %}` and `{% if %} ... {% else %} ... {% endif %}`.
- Reuse layouts cleanly using `{% extends "base.html" %}` + `{% block content %}{% endblock %}`.
