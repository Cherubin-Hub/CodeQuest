## HTTP Requests & Routing
- Read method & path from `$_SERVER['REQUEST_METHOD']` and `$_SERVER['REQUEST_URI']` (`PATH_INFO`).
- Read query parameters from `$_GET` and form fields from `$_POST`; read JSON request bodies via `json_decode(file_get_contents('php://input'), true)`.
- Set status code with `http_response_code(404)` and response headers with `header('Content-Type: application/json')`.
