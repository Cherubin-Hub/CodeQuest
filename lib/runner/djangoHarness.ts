/**
 * Python source defining `__cq_dj_run(files_json, source, tests_json) -> json`.
 * Runs inside Pyodide (both browser worker lib/runner/runDjango.ts and scripts/verify-content.ts).
 *
 * Provides an authentic, zero-network in-memory Django runtime:
 *   django.http, django.urls, django.shortcuts, django.db.models, django.forms,
 *   django.template, django.views.generic, django.contrib.auth.hashers, django.test.Client
 */
export const DJANGO_RUNNER = String.raw`
import sys, os, io, re, json, types, shutil, html as _html, builtins, hashlib
from urllib.parse import urlparse, parse_qs

def __cq_regex(value):
    m = re.match(r"^/(.*)/([a-z]*)$", value, re.S)
    if not m:
        return re.compile(value)
    flags = 0
    for f in m.group(2):
        flags |= {"i": re.I, "m": re.M, "s": re.S}.get(f, 0)
    return re.compile(m.group(1), flags)

def __cq_build_django(app_dir):
    # Remove any previous django modules so state resets cleanly between runs
    for k in list(sys.modules.keys()):
        if k == "django" or k.startswith("django."):
            del sys.modules[k]

    django_mod = types.ModuleType("django")
    http_mod = types.ModuleType("django.http")
    urls_mod = types.ModuleType("django.urls")
    shortcuts_mod = types.ModuleType("django.shortcuts")
    db_mod = types.ModuleType("django.db")
    models_mod = types.ModuleType("django.db.models")
    forms_mod = types.ModuleType("django.forms")
    template_mod = types.ModuleType("django.template")
    views_mod = types.ModuleType("django.views")
    generic_mod = types.ModuleType("django.views.generic")
    test_mod = types.ModuleType("django.test")
    contrib_mod = types.ModuleType("django.contrib")
    auth_mod = types.ModuleType("django.contrib.auth")
    hashers_mod = types.ModuleType("django.contrib.auth.hashers")
    decorators_mod = types.ModuleType("django.views.decorators")
    decor_http_mod = types.ModuleType("django.views.decorators.http")
    utils_mod = types.ModuleType("django.utils")
    timezone_mod = types.ModuleType("django.utils.timezone")

    # ---- django.http ----
    class Http404(Exception):
        pass

    class QueryDict(dict):
        def getlist(self, k, default=None):
            v = super().get(k)
            if v is None:
                return [] if default is None else default
            return v if isinstance(v, list) else [v]

    class HttpRequest:
        def __init__(self, method="GET", path="/", body=b"", GET=None, POST=None, headers=None, session=None, COOKIES=None):
            self.method = method.upper()
            self.path = path
            self.body = body if isinstance(body, (bytes, bytearray)) else str(body).encode("utf-8")
            self.GET = QueryDict(GET or {})
            self.POST = QueryDict(POST or {})
            self.headers = {str(k).lower(): v for k, v in (headers or {}).items()}
            self.META = {"REQUEST_METHOD": self.method, "PATH_INFO": self.path}
            self.session = session if session is not None else {}
            self.COOKIES = COOKIES if COOKIES is not None else {}
            self.user = None

    class HttpResponse:
        def __init__(self, content="", content_type="text/html; charset=utf-8", status=200, headers=None):
            if isinstance(content, (bytes, bytearray)):
                self._bytes = bytes(content)
            else:
                self._bytes = str(content).encode("utf-8")
            self.status_code = int(status)
            self.content_type = content_type
            self.headers = dict(headers or {})
            self.headers.setdefault("Content-Type", content_type)
            self.cookies = {}

        @property
        def content(self):
            return self._bytes

        @property
        def text(self):
            return self._bytes.decode("utf-8")

        def json(self):
            return json.loads(self.text)

        def set_cookie(self, key, value="", max_age=None):
            self.cookies[key] = str(value)

        def delete_cookie(self, key):
            self.cookies[key] = ""

    class JsonResponse(HttpResponse):
        def __init__(self, data, status=200, safe=True, **kwargs):
            if safe and not isinstance(data, dict):
                raise TypeError("In order to allow non-dict objects to be serialized set the safe parameter to False.")
            super().__init__(json.dumps(data), content_type="application/json", status=status)

    class HttpResponseRedirect(HttpResponse):
        def __init__(self, redirect_to, status=302):
            super().__init__("", status=status)
            self.url = redirect_to
            self.headers["Location"] = redirect_to

    class HttpResponseNotFound(HttpResponse):
        def __init__(self, content="Not Found"):
            super().__init__(content, status=404)

    class HttpResponseBadRequest(HttpResponse):
        def __init__(self, content="Bad Request"):
            super().__init__(content, status=400)

    http_mod.HttpRequest = HttpRequest
    http_mod.HttpResponse = HttpResponse
    http_mod.JsonResponse = JsonResponse
    http_mod.HttpResponseRedirect = HttpResponseRedirect
    http_mod.HttpResponseNotFound = HttpResponseNotFound
    http_mod.HttpResponseBadRequest = HttpResponseBadRequest
    http_mod.Http404 = Http404

    # ---- django.urls ----
    CONVERTERS = {
        "int": (r"[0-9]+", int),
        "str": (r"[^/]+", str),
        "slug": (r"[-a-zA-Z0-9_]+", str),
        "path": (r".+", str),
    }

    def _compile_route(route):
        if not route:
            return re.compile(r"^$"), []
        converters = []
        pattern = "^"
        pos = 0
        for m in re.finditer(r"<(?:([a-z]+):)?([a-zA-Z_]\w*)>", route):
            pattern += re.escape(route[pos:m.start()])
            conv_name = m.group(1) or "str"
            param_name = m.group(2)
            rgx, fn = CONVERTERS.get(conv_name, (r"[^/]+", str))
            pattern += f"(?P<{param_name}>{rgx})"
            converters.append((param_name, fn))
            pos = m.end()
        pattern += re.escape(route[pos:]) + "$"
        return re.compile(pattern), converters

    class URLPattern:
        def __init__(self, route, view, kwargs=None, name=None):
            self.route = route.lstrip("/")
            self.regex, self.converters = _compile_route(self.route)
            self.view = view
            self.kwargs = dict(kwargs or {})
            self.name = name

    class URLResolver:
        def __init__(self, prefix, patterns):
            self.prefix = prefix.lstrip("/")
            self.patterns = patterns

    def include(arg):
        if isinstance(arg, str):
            import importlib
            mod = importlib.import_module(arg)
            return getattr(mod, "urlpatterns", [])
        if isinstance(arg, (list, tuple)):
            if len(arg) > 0 and isinstance(arg[0], (list, tuple)):
                return list(arg[0])
            return list(arg)
        return getattr(arg, "urlpatterns", [])

    def path(route, view, kwargs=None, name=None):
        if isinstance(view, list):
            return URLResolver(route, view)
        return URLPattern(route, view, kwargs=kwargs, name=name)

    def _iter_named(patterns, prefix=""):
        for p in patterns:
            if isinstance(p, URLResolver):
                yield from _iter_named(p.patterns, prefix + p.prefix)
            elif isinstance(p, URLPattern) and p.name:
                yield p.name, prefix + p.route

    def _get_root_patterns():
        if "urls" in sys.modules:
            return getattr(sys.modules["urls"], "urlpatterns", [])
        return []

    def reverse(viewname, args=None, kwargs=None):
        args = list(args or [])
        kwargs = dict(kwargs or {})
        for name, full_route in _iter_named(_get_root_patterns()):
            if name == viewname:
                out = full_route
                def _sub(m):
                    pname = m.group(1)
                    if pname in kwargs:
                        return str(kwargs[pname])
                    if args:
                        return str(args.pop(0))
                    return ""
                out = re.sub(r"<(?:[a-z]+:)?([a-zA-Z_]\w*)>", _sub, out)
                return "/" + out.lstrip("/")
        raise ValueError(f"Reverse for '{viewname}' not found.")

    urls_mod.path = path
    urls_mod.re_path = path
    urls_mod.include = include
    urls_mod.reverse = reverse
    urls_mod.URLPattern = URLPattern
    urls_mod.URLResolver = URLResolver

    # ---- django.template ----
    def _resolve_var(expr, ctx):
        expr = expr.strip()
        if (expr.startswith('"') and expr.endswith('"')) or (expr.startswith("'") and expr.endswith("'")):
            return expr[1:-1]
        if expr == "True":
            return True
        if expr == "False":
            return False
        if expr == "None":
            return None
        if re.fullmatch(r"-?\d+", expr):
            return int(expr)
        parts = expr.split(".")
        cur = ctx.get(parts[0], None)
        for p in parts[1:]:
            if cur is None:
                return ""
            if isinstance(cur, dict):
                cur = cur.get(p, "")
            elif isinstance(cur, (list, tuple)) and p.isdigit():
                idx = int(p)
                cur = cur[idx] if 0 <= idx < len(cur) else ""
            else:
                cur = getattr(cur, p, "")
                if callable(cur):
                    try:
                        cur = cur()
                    except TypeError:
                        pass
        return cur

    def _apply_filters(val, filters, ctx):
        for f in filters:
            name, _, arg = f.partition(":")
            arg_val = arg[1:-1] if len(arg) >= 2 and arg[0] in "\"'" and arg[-1] == arg[0] else arg
            if name == "upper":
                val = str(val).upper()
            elif name == "lower":
                val = str(val).lower()
            elif name == "title":
                val = str(val).title()
            elif name == "length":
                val = len(val) if val is not None else 0
            elif name == "default":
                if not val:
                    val = arg_val
            elif name == "join":
                val = arg_val.join(str(x) for x in (val or []))
            elif name == "escape":
                val = _html.escape(str(val))
        return val

    def _eval_if(cond_str, ctx):
        tokens = cond_str.strip()
        if tokens.startswith("not "):
            return not _eval_if(tokens[4:], ctx)
        if " or " in tokens:
            return any(_eval_if(p, ctx) for p in tokens.split(" or "))
        if " and " in tokens:
            return all(_eval_if(p, ctx) for p in tokens.split(" and "))
        for op in ("==", "!=", ">=", "<=", ">", "<", " in "):
            if op in tokens:
                l, r = tokens.split(op, 1)
                lv, rv = _resolve_var(l, ctx), _resolve_var(r, ctx)
                if op == "==": return lv == rv
                if op == "!=": return lv != rv
                if op == ">=": return lv >= rv
                if op == "<=": return lv <= rv
                if op == ">": return lv > rv
                if op == "<": return lv < rv
                if op == " in ": return lv in rv
        v = _resolve_var(tokens, ctx)
        return bool(v)

    def _find_template(name):
        candidates = [os.path.join(app_dir, "templates", name), os.path.join(app_dir, name)]
        for root, dirs, _ in os.walk(app_dir):
            if "templates" in dirs:
                candidates.append(os.path.join(root, "templates", name))
        for c in candidates:
            if os.path.isfile(c):
                with open(c, "r", encoding="utf-8") as fh:
                    return fh.read()
        raise FileNotFoundError(f"Template '{name}' not found")

    def _render_nodes(tpl, ctx):
        # Tokenize {% ... %} and {{ ... }}
        toks = re.split(r"(\{%[\s\S]*?%\}|\{\{[\s\S]*?\}\})", tpl)
        def render_slice(idx, stop_tags):
            out = []
            while idx < len(toks):
                tk = toks[idx]
                if tk.startswith("{%") and tk.endswith("%}"):
                    inner = tk[2:-2].strip()
                    head = inner.split()[0] if inner else ""
                    if head in stop_tags:
                        return "".join(out), idx, inner
                    if head == "if":
                        cond = inner[2:].strip()
                        branches = [(cond, None)]
                        # Collect until endif
                        cur_cond = cond
                        cur_idx = idx + 1
                        matched_done = False
                        res_html = ""
                        while True:
                            body_html, next_idx, tag = render_slice(cur_idx, {"elif", "else", "endif"})
                            if cur_cond is not None:
                                if not matched_done and _eval_if(cur_cond, ctx):
                                    res_html = body_html
                                    matched_done = True
                            elif not matched_done:
                                res_html = body_html
                                matched_done = True
                            if tag.startswith("elif "):
                                cur_cond = tag[5:].strip()
                                cur_idx = next_idx + 1
                            elif tag == "else":
                                cur_cond = None
                                cur_idx = next_idx + 1
                            else:
                                idx = next_idx + 1
                                break
                        out.append(res_html)
                        continue
                    elif head == "for":
                        m = re.match(r"for\s+([a-zA-Z_]\w*)\s+in\s+(.+)", inner)
                        var_name, seq_expr = m.group(1), m.group(2)
                        seq = _resolve_var(seq_expr, ctx) or []
                        seq_list = list(seq)
                        # Check for empty/endfor
                        start_body = idx + 1
                        # Collect raw token range for re-running per iteration
                        depth = 1
                        p = start_body
                        empty_idx = -1
                        end_idx = len(toks)
                        while p < len(toks):
                            if toks[p].startswith("{%") and toks[p].endswith("%}"):
                                h = toks[p][2:-2].strip().split()[0]
                                if h == "for": depth += 1
                                elif h == "endfor":
                                    depth -= 1
                                    if depth == 0:
                                        end_idx = p
                                        break
                                elif h == "empty" and depth == 1:
                                    empty_idx = p
                            p += 1
                        body_end = empty_idx if empty_idx != -1 else end_idx
                        if seq_list:
                            sub_tpl = "".join(toks[start_body:body_end])
                            for item in seq_list:
                                sub_ctx = dict(ctx)
                                sub_ctx[var_name] = item
                                out.append(_render_nodes(sub_tpl, sub_ctx))
                        elif empty_idx != -1:
                            empty_tpl = "".join(toks[empty_idx + 1:end_idx])
                            out.append(_render_nodes(empty_tpl, ctx))
                        idx = end_idx + 1
                        continue
                    elif head == "csrf_token":
                        out.append('<input type="hidden" name="csrfmiddlewaretoken" value="cq-csrf-token">')
                        idx += 1
                        continue
                    elif head == "url":
                        um = re.match(r"url\s+['\"]([^'\"]+)['\"](.*)", inner)
                        if um:
                            uargs = [_resolve_var(a, ctx) for a in um.group(2).split() if a]
                            out.append(reverse(um.group(1), args=uargs))
                        idx += 1
                        continue
                    elif head == "block":
                        idx += 1
                        continue
                    elif head == "endblock":
                        idx += 1
                        continue
                    else:
                        idx += 1
                        continue
                elif tk.startswith("{{") and tk.endswith("}}"):
                    expr = tk[2:-2].strip()
                    parts = expr.split("|")
                    val = _resolve_var(parts[0], ctx)
                    if len(parts) > 1:
                        val = _apply_filters(val, parts[1:], ctx)
                    out.append("" if val is None else str(val))
                    idx += 1
                else:
                    out.append(tk)
                    idx += 1
            return "".join(out), idx, ""
        rendered, _, _ = render_slice(0, set())
        return rendered

    def render_template_string(tpl, ctx):
        # Resolve {% extends "..." %} and {% block name %}...{% endblock %}
        m = re.match(r"\s*\{%\s*extends\s+['\"]([^'\"]+)['\"]\s*%\}", tpl)
        if m:
            parent_tpl = _find_template(m.group(1))
            blocks = {}
            for bm in re.finditer(r"\{%\s*block\s+([a-zA-Z_]\w*)\s*%\}([\s\S]*?)\{%\s*endblock\s*%\}", tpl):
                blocks[bm.group(1)] = bm.group(2)
            def _rep_block(pbm):
                bname = pbm.group(1)
                return blocks.get(bname, pbm.group(2))
            tpl = re.sub(r"\{%\s*block\s+([a-zA-Z_]\w*)\s*%\}([\s\S]*?)\{%\s*endblock\s*%\}", _rep_block, parent_tpl)
        return _render_nodes(tpl, ctx)

    template_mod.render_template_string = render_template_string

    # ---- django.shortcuts ----
    def render(request, template_name, context=None, status=200):
        raw = _find_template(template_name)
        return HttpResponse(render_template_string(raw, dict(context or {})), status=status)

    def redirect(to, *args, **kwargs):
        if isinstance(to, str) and not to.startswith("/") and not to.startswith("http"):
            try:
                to = reverse(to, args=args, kwargs=kwargs)
            except Exception:
                pass
        return HttpResponseRedirect(to)

    def get_object_or_404(klass, **kwargs):
        try:
            if hasattr(klass, "objects"):
                return klass.objects.get(**kwargs)
            return klass.get(**kwargs)
        except Exception:
            raise Http404(f"No {getattr(klass, '__name__', 'object')} matches the given query.")

    shortcuts_mod.render = render
    shortcuts_mod.redirect = redirect
    shortcuts_mod.get_object_or_404 = get_object_or_404

    # ---- django.db.models ----
    CASCADE = "CASCADE"
    _STORES = {}

    class Q:
        def __init__(self, **kwargs):
            self.kwargs = kwargs
            self.children = []
            self.op = "AND"
            self.negated = False
        def __or__(self, other):
            q = Q(); q.op = "OR"; q.children = [self, other]; return q
        def __and__(self, other):
            q = Q(); q.op = "AND"; q.children = [self, other]; return q
        def __invert__(self):
            q = Q(**self.kwargs); q.children = list(self.children); q.op = self.op; q.negated = not self.negated; return q
        def matches(self, obj):
            if self.children:
                res = any(c.matches(obj) for c in self.children) if self.op == "OR" else all(c.matches(obj) for c in self.children)
            else:
                res = all(_match_lookup(obj, k, v) for k, v in self.kwargs.items())
            return not res if self.negated else res

    class Field:
        def __init__(self, default=None, null=False, blank=False, max_length=None, auto_now_add=False, **kwargs):
            self.default = default
            self.null = null
            self.blank = blank
            self.max_length = max_length
            self.auto_now_add = auto_now_add

    class CharField(Field): pass
    class TextField(Field): pass
    class IntegerField(Field): pass
    class FloatField(Field): pass
    class BooleanField(Field):
        def __init__(self, default=False, **kwargs):
            super().__init__(default=default, **kwargs)
    class DateTimeField(Field): pass
    class SlugField(Field): pass
    class EmailField(Field): pass
    class ForeignKey(Field):
        def __init__(self, to, on_delete=CASCADE, related_name=None, **kwargs):
            super().__init__(**kwargs)
            self.to = to
            self.on_delete = on_delete
            self.related_name = related_name

    def _match_lookup(obj, key, expected):
        parts = key.split("__")
        field_name = parts[0]
        lookup = parts[1] if len(parts) > 1 else "exact"
        val = getattr(obj, field_name, None)
        if hasattr(val, "pk") and hasattr(expected, "pk"):
            return val.pk == expected.pk
        if hasattr(val, "pk") and isinstance(expected, int):
            val = val.pk
        if lookup == "exact": return val == expected
        if lookup == "iexact": return str(val or "").lower() == str(expected or "").lower()
        if lookup == "contains": return str(expected) in str(val or "")
        if lookup == "icontains": return str(expected).lower() in str(val or "").lower()
        if lookup == "gt": return val is not None and val > expected
        if lookup == "gte": return val is not None and val >= expected
        if lookup == "lt": return val is not None and val < expected
        if lookup == "lte": return val is not None and val <= expected
        if lookup == "in": return val in expected
        if lookup == "isnull": return (val is None) is bool(expected)
        return val == expected

    class QuerySet:
        def __init__(self, model, items=None):
            self.model = model
            self._items = list(items) if items is not None else list(_STORES[model.__name__]["rows"])
        def all(self):
            return QuerySet(self.model, self._items)
        def filter(self, *q_objs, **kwargs):
            out = [o for o in self._items if all(q.matches(o) for q in q_objs) and all(_match_lookup(o, k, v) for k, v in kwargs.items())]
            return QuerySet(self.model, out)
        def exclude(self, *q_objs, **kwargs):
            out = [o for o in self._items if not (all(q.matches(o) for q in q_objs) and all(_match_lookup(o, k, v) for k, v in kwargs.items()))]
            return QuerySet(self.model, out)
        def order_by(self, *fields):
            items = list(self._items)
            for f in reversed(fields):
                rev = f.startswith("-")
                fname = f[1:] if rev else f
                items.sort(key=lambda o: getattr(o, fname, ""), reverse=rev)
            return QuerySet(self.model, items)
        def get(self, **kwargs):
            res = self.filter(**kwargs)._items
            if not res:
                raise self.model.DoesNotExist(f"{self.model.__name__} matching query does not exist.")
            if len(res) > 1:
                raise self.model.MultipleObjectsReturned(f"get() returned more than one {self.model.__name__}.")
            return res[0]
        def count(self): return len(self._items)
        def exists(self): return len(self._items) > 0
        def first(self): return self._items[0] if self._items else None
        def last(self): return self._items[-1] if self._items else None
        def values(self, *fields):
            if not fields:
                fields = tuple(self.model._fields.keys())
            return [{f: getattr(o, f, None) for f in fields} for o in self._items]
        def delete(self):
            cnt = len(self._items)
            for o in list(self._items):
                o.delete()
            return cnt, {self.model.__name__: cnt}
        def __iter__(self): return iter(self._items)
        def __len__(self): return len(self._items)
        def __getitem__(self, idx): return self._items[idx]
        def __bool__(self): return bool(self._items)

    class Manager:
        def __init__(self, model):
            self.model = model
        def all(self): return QuerySet(self.model)
        def filter(self, *a, **kw): return QuerySet(self.model).filter(*a, **kw)
        def exclude(self, *a, **kw): return QuerySet(self.model).exclude(*a, **kw)
        def order_by(self, *a): return QuerySet(self.model).order_by(*a)
        def get(self, **kw): return QuerySet(self.model).get(**kw)
        def count(self): return QuerySet(self.model).count()
        def exists(self): return QuerySet(self.model).exists()
        def first(self): return QuerySet(self.model).first()
        def last(self): return QuerySet(self.model).last()
        def values(self, *a): return QuerySet(self.model).values(*a)
        def create(self, **kw):
            obj = self.model(**kw)
            obj.save()
            return obj

    class ModelMeta(type):
        def __new__(mcs, name, bases, attrs):
            cls = super().__new__(mcs, name, bases, attrs)
            if name != "Model":
                fields = {}
                for b in bases:
                    fields.update(getattr(b, "_fields", {}))
                for k, v in attrs.items():
                    if isinstance(v, Field):
                        fields[k] = v
                cls._fields = fields
                cls.objects = Manager(cls)
                cls.DoesNotExist = type("DoesNotExist", (Exception,), {})
                cls.MultipleObjectsReturned = type("MultipleObjectsReturned", (Exception,), {})
                _STORES[name] = {"next_id": 1, "rows": []}
            return cls

    class Model(metaclass=ModelMeta):
        def __init__(self, **kwargs):
            self.id = kwargs.pop("id", kwargs.pop("pk", None))
            for fname, fobj in self._fields.items():
                if fname in kwargs:
                    val = kwargs[fname]
                elif isinstance(fobj, ForeignKey) and (fname + "_id") in kwargs:
                    rel_id = kwargs[fname + "_id"]
                    rel_cls = fobj.to
                    val = rel_cls.objects.get(id=rel_id) if isinstance(rel_cls, type) else None
                else:
                    val = fobj.default() if callable(fobj.default) else fobj.default
                    if val is None and fobj.auto_now_add:
                        val = "2026-12-06T00:00:00Z"
                setattr(self, fname, val)
                if isinstance(fobj, ForeignKey):
                    setattr(self, fname + "_id", val.id if hasattr(val, "id") else kwargs.get(fname + "_id"))

        @property
        def pk(self):
            return self.id

        def save(self):
            store = _STORES[type(self).__name__]
            if self.id is None:
                self.id = store["next_id"]
                store["next_id"] += 1
                store["rows"].append(self)
            elif self not in store["rows"]:
                store["rows"].append(self)
            return self

        def delete(self):
            rows = _STORES[type(self).__name__]["rows"]
            if self in rows:
                rows.remove(self)

    models_mod.Model = Model
    models_mod.Manager = Manager
    models_mod.QuerySet = QuerySet
    models_mod.Q = Q
    models_mod.CASCADE = CASCADE
    models_mod.CharField = CharField
    models_mod.TextField = TextField
    models_mod.IntegerField = IntegerField
    models_mod.FloatField = FloatField
    models_mod.BooleanField = BooleanField
    models_mod.DateTimeField = DateTimeField
    models_mod.SlugField = SlugField
    models_mod.EmailField = EmailField
    models_mod.ForeignKey = ForeignKey
    db_mod.models = models_mod

    # ---- django.forms ----
    class ValidationError(Exception):
        def __init__(self, message):
            super().__init__(message)
            self.message = str(message)

    class FormField:
        def __init__(self, required=True, initial=None):
            self.required = required
            self.initial = initial
        def clean(self, value):
            is_empty = value is None or (isinstance(value, str) and value.strip() == "")
            if self.required and is_empty:
                raise ValidationError("This field is required.")
            return value

    class FormCharField(FormField):
        def __init__(self, max_length=None, min_length=None, **kw):
            super().__init__(**kw)
            self.max_length = max_length
            self.min_length = min_length
        def clean(self, value):
            v = super().clean(value)
            if v is None:
                return ""
            s = str(v).strip()
            if self.required and not s:
                raise ValidationError("This field is required.")
            if self.min_length is not None and len(s) < self.min_length:
                raise ValidationError(f"Ensure this value has at least {self.min_length} characters.")
            if self.max_length is not None and len(s) > self.max_length:
                raise ValidationError(f"Ensure this value has at most {self.max_length} characters.")
            return s

    class FormEmailField(FormCharField):
        def clean(self, value):
            s = super().clean(value)
            if s and ("@" not in s or "." not in s.split("@")[-1]):
                raise ValidationError("Enter a valid email address.")
            return s

    class FormIntegerField(FormField):
        def __init__(self, min_value=None, max_value=None, **kw):
            super().__init__(**kw)
            self.min_value = min_value
            self.max_value = max_value
        def clean(self, value):
            v = super().clean(value)
            if v is None or v == "":
                return None
            try:
                iv = int(v)
            except (TypeError, ValueError):
                raise ValidationError("Enter a whole number.")
            if self.min_value is not None and iv < self.min_value:
                raise ValidationError(f"Ensure this value is greater than or equal to {self.min_value}.")
            if self.max_value is not None and iv > self.max_value:
                raise ValidationError(f"Ensure this value is less than or equal to {self.max_value}.")
            return iv

    class FormBooleanField(FormField):
        def __init__(self, required=False, **kw):
            super().__init__(required=required, **kw)
        def clean(self, value):
            b = str(value).lower() in ("true", "1", "on", "yes") if isinstance(value, str) else bool(value)
            if self.required and not b:
                raise ValidationError("This field is required.")
            return b

    class FormMeta(type):
        def __new__(mcs, name, bases, attrs):
            cls = super().__new__(mcs, name, bases, attrs)
            if name not in ("Form", "ModelForm"):
                fields = {}
                for b in bases:
                    fields.update(getattr(b, "_form_fields", {}))
                for k, v in attrs.items():
                    if isinstance(v, FormField):
                        fields[k] = v
                meta = attrs.get("Meta")
                if not fields and meta and hasattr(meta, "model"):
                    m_fields = getattr(meta, "fields", None)
                    model_cls = meta.model
                    for fn, mf in getattr(model_cls, "_fields", {}).items():
                        if m_fields is None or fn in m_fields:
                            if isinstance(mf, IntegerField): fields[fn] = FormIntegerField(required=not mf.null)
                            elif isinstance(mf, BooleanField): fields[fn] = FormBooleanField(required=False)
                            elif isinstance(mf, EmailField): fields[fn] = FormEmailField(max_length=mf.max_length, required=not mf.blank)
                            else: fields[fn] = FormCharField(max_length=mf.max_length, required=not mf.blank)
                cls._form_fields = fields
            return cls

    class Form(metaclass=FormMeta):
        def __init__(self, data=None, initial=None):
            self.data = data
            self.is_bound = data is not None
            self.initial = initial or {}
            self.cleaned_data = {}
            self.errors = {}

        def clean(self):
            return self.cleaned_data

        def is_valid(self):
            if not self.is_bound:
                return False
            self.cleaned_data = {}
            self.errors = {}
            for fname, fobj in self._form_fields.items():
                raw = self.data.get(fname)
                try:
                    val = fobj.clean(raw)
                    self.cleaned_data[fname] = val
                    cleaner = getattr(self, f"clean_{fname}", None)
                    if cleaner:
                        self.cleaned_data[fname] = cleaner()
                except ValidationError as ve:
                    self.errors[fname] = [ve.message]
            if not self.errors:
                try:
                    self.clean()
                except ValidationError as ve:
                    self.errors["__all__"] = [ve.message]
            return len(self.errors) == 0

    class ModelForm(Form):
        def save(self, commit=True):
            if not self.is_valid():
                raise ValueError("Cannot save invalid form.")
            model_cls = self.Meta.model
            inst = model_cls(**self.cleaned_data)
            if commit:
                inst.save()
            return inst

    forms_mod.Form = Form
    forms_mod.ModelForm = ModelForm
    forms_mod.CharField = FormCharField
    forms_mod.IntegerField = FormIntegerField
    forms_mod.EmailField = FormEmailField
    forms_mod.BooleanField = FormBooleanField
    forms_mod.ValidationError = ValidationError

    # ---- django.views.generic & decorators ----
    class View:
        @classmethod
        def as_view(cls, **initkwargs):
            def view(request, *args, **kwargs):
                self = cls(**initkwargs)
                self.request = request
                handler = getattr(self, request.method.lower(), None)
                if not handler:
                    return HttpResponse("Method Not Allowed", status=405)
                return handler(request, *args, **kwargs)
            return view

    class TemplateView(View):
        template_name = None
        def get_context_data(self, **kwargs):
            return dict(kwargs)
        def get(self, request, *args, **kwargs):
            return render(request, self.template_name, self.get_context_data(**kwargs))

    class ListView(View):
        model = None
        template_name = None
        context_object_name = "object_list"
        def get_queryset(self):
            return self.model.objects.all()
        def get(self, request, *args, **kwargs):
            qs = self.get_queryset()
            ctx = {"object_list": qs, self.context_object_name: qs}
            return render(request, self.template_name, ctx)

    class DetailView(View):
        model = None
        template_name = None
        context_object_name = "object"
        def get(self, request, pk=None, id=None, slug=None, **kwargs):
            if slug is not None:
                obj = get_object_or_404(self.model, slug=slug)
            else:
                obj = get_object_or_404(self.model, id=pk if pk is not None else id)
            ctx = {"object": obj, self.context_object_name: obj}
            return render(request, self.template_name, ctx)

    def require_http_methods(methods):
        allowed = {m.upper() for m in methods}
        def deco(fn):
            def wrapper(request, *a, **kw):
                if request.method.upper() not in allowed:
                    return HttpResponse("Method Not Allowed", status=405)
                return fn(request, *a, **kw)
            return wrapper
        return deco

    views_mod.View = View
    generic_mod.View = View
    generic_mod.TemplateView = TemplateView
    generic_mod.ListView = ListView
    generic_mod.DetailView = DetailView
    views_mod.generic = generic_mod
    decor_http_mod.require_http_methods = require_http_methods
    decorators_mod.http = decor_http_mod
    views_mod.decorators = decorators_mod

    # ---- django.contrib.auth.hashers ----
    def make_password(password):
        salt = "cq2026"
        digest = hashlib.sha256((salt + str(password)).encode("utf-8")).hexdigest()
        return "pbkdf2_sha256$600000$" + salt + "$" + digest

    def check_password(password, encoded):
        return make_password(password) == encoded

    hashers_mod.make_password = make_password
    hashers_mod.check_password = check_password
    auth_mod.hashers = hashers_mod
    contrib_mod.auth = auth_mod

    # ---- django.test.Client ----
    def _resolve_in_patterns(rel_path, patterns):
        for p in patterns:
            if isinstance(p, URLResolver):
                if rel_path.startswith(p.prefix):
                    hit = _resolve_in_patterns(rel_path[len(p.prefix):], p.patterns)
                    if hit:
                        return hit
            elif isinstance(p, URLPattern):
                m = p.regex.match(rel_path)
                if m:
                    kw = dict(p.kwargs)
                    gd = m.groupdict()
                    for k, fn in p.converters:
                        if k in gd:
                            kw[k] = fn(gd[k])
                    return p.view, kw
        return None

    class Client:
        def __init__(self):
            self.session = {}
            self.cookies = {}

        def _dispatch(self, method, raw_url, data=None, content_type=None, headers=None):
            parsed = urlparse(raw_url)
            q = {k: v[0] if len(v) == 1 else v for k, v in parse_qs(parsed.query).items()}
            post_data = {}
            body_bytes = b""
            if data is not None:
                if content_type == "application/json" or isinstance(data, str):
                    body_bytes = data.encode("utf-8") if isinstance(data, str) else json.dumps(data).encode("utf-8")
                elif isinstance(data, dict):
                    post_data = dict(data)
                    body_bytes = json.dumps(data).encode("utf-8")
            req = HttpRequest(method=method, path=parsed.path, body=body_bytes, GET=q, POST=post_data, headers=headers, session=self.session, COOKIES=self.cookies)

            def core_handler(r):
                patterns = _get_root_patterns()
                rel = r.path.lstrip("/")
                hit = _resolve_in_patterns(rel, patterns)
                if not hit:
                    return HttpResponseNotFound("Not Found")
                view_fn, kw = hit
                try:
                    return view_fn(r, **kw)
                except Http404:
                    return HttpResponseNotFound("Not Found")

            handler = core_handler
            # Wrap configured middleware from settings.MIDDLEWARE if present
            if "settings" in sys.modules:
                mw_list = getattr(sys.modules["settings"], "MIDDLEWARE", [])
                for mw in reversed(mw_list):
                    if isinstance(mw, str):
                        mod_path, cls_name = mw.rsplit(".", 1)
                        import importlib
                        mw_cls = getattr(importlib.import_module(mod_path), cls_name)
                        handler = mw_cls(handler)
                    elif callable(mw):
                        handler = mw(handler)

            resp = handler(req)
            if getattr(resp, "cookies", None):
                self.cookies.update(resp.cookies)
            return resp

        def get(self, url, data=None, **kw): return self._dispatch("GET", url, headers=kw.get("headers"))
        def post(self, url, data=None, content_type=None, **kw): return self._dispatch("POST", url, data=data, content_type=content_type, headers=kw.get("headers"))
        def put(self, url, data=None, content_type="application/json", **kw): return self._dispatch("PUT", url, data=data, content_type=content_type, headers=kw.get("headers"))
        def delete(self, url, data=None, **kw): return self._dispatch("DELETE", url, data=data, headers=kw.get("headers"))

    test_mod.Client = Client

    django_mod.http = http_mod
    django_mod.urls = urls_mod
    django_mod.shortcuts = shortcuts_mod
    django_mod.db = db_mod
    django_mod.forms = forms_mod
    django_mod.template = template_mod
    django_mod.views = views_mod
    django_mod.test = test_mod
    django_mod.contrib = contrib_mod
    django_mod.utils = utils_mod
    utils_mod.timezone = timezone_mod

    for name, mod in [
        ("django", django_mod),
        ("django.http", http_mod),
        ("django.urls", urls_mod),
        ("django.shortcuts", shortcuts_mod),
        ("django.db", db_mod),
        ("django.db.models", models_mod),
        ("django.forms", forms_mod),
        ("django.template", template_mod),
        ("django.views", views_mod),
        ("django.views.generic", generic_mod),
        ("django.views.decorators", decorators_mod),
        ("django.views.decorators.http", decor_http_mod),
        ("django.test", test_mod),
        ("django.contrib", contrib_mod),
        ("django.contrib.auth", auth_mod),
        ("django.contrib.auth.hashers", hashers_mod),
        ("django.utils", utils_mod),
        ("django.utils.timezone", timezone_mod),
    ]:
        sys.modules[name] = mod

    return Client

def __cq_dj_run(files_json, source, tests_json):
    files = json.loads(files_json)
    tests = json.loads(tests_json)
    app_dir = "/tmp/cq_dj_app"
    if os.path.exists(app_dir):
        shutil.rmtree(app_dir)
    os.makedirs(app_dir, exist_ok=True)

    file_names = []
    for f in files:
        rel = f["name"].lstrip("/")
        file_names.append(rel)
        full = os.path.join(app_dir, rel)
        os.makedirs(os.path.dirname(full), exist_ok=True)
        with open(full, "w", encoding="utf-8") as fh:
            fh.write(f["content"])
        # Auto-create __init__.py for subdirectories so nested packages import cleanly
        parts = rel.split("/")[:-1]
        cur = app_dir
        for p in parts:
            cur = os.path.join(cur, p)
            init_f = os.path.join(cur, "__init__.py")
            if not os.path.exists(init_f):
                open(init_f, "w").close()

    # Clear user modules from sys.modules
    if app_dir not in sys.path:
        sys.path.insert(0, app_dir)
    for rel in file_names:
        if rel.endswith(".py"):
            mod_name = rel[:-3].replace("/", ".")
            sys.modules.pop(mod_name, None)
            pkg = mod_name.split(".")[0]
            sys.modules.pop(pkg, None)

    Client = __cq_build_django(app_dir)

    buf = io.StringIO()
    real_stdout = sys.stdout
    sys.stdout = buf
    error = None
    g = {"__name__": "__main__", "__builtins__": builtins}

    try:
        # Load core modules in natural dependency order: settings -> models -> forms -> views -> urls
        import importlib
        for core in ("settings", "models", "forms", "views", "urls"):
            if (core + ".py") in file_names and core != file_names[0][:-3]:
                g[core] = importlib.import_module(core)
        # Execute primary entry file (first tab)
        entry = file_names[0]
        if entry.endswith(".py"):
            entry_mod = entry[:-3].replace("/", ".")
            if entry_mod in ("settings", "models", "forms", "views", "urls"):
                m = importlib.import_module(entry_mod)
                g[entry_mod] = m
                for k, v in vars(m).items():
                    if not k.startswith("__"):
                        g[k] = v
            else:
                with open(os.path.join(app_dir, entry), "r", encoding="utf-8") as fh:
                    exec(compile(fh.read(), entry, "exec"), g)
        # Re-bind any loaded project modules into eval scope for expr tests
        for core in ("settings", "models", "forms", "views", "urls"):
            if core in sys.modules:
                g[core] = sys.modules[core]
    except BaseException as e:
        error = type(e).__name__ + ": " + str(e)
    finally:
        sys.stdout = real_stdout

    printed = buf.getvalue()
    out = "\n".join(l.rstrip() for l in printed.split("\n")).strip()
    client = Client()
    g["client"] = client
    def req(method, url, data=None, content_type=None):
        return client._dispatch(method, url, data=data, content_type=content_type)
    g["req"] = req

    results = []
    for t in tests:
        kind, name, value = t["type"], t["name"], t["value"]
        if kind == "code":
            results.append({"name": name, "passed": bool(__cq_regex(value).search(source))})
            continue
        if kind == "nocode":
            results.append({"name": name, "passed": not __cq_regex(value).search(source)})
            continue
        if error:
            results.append({"name": name, "passed": False, "message": error})
            continue
        if kind == "expr":
            sys.stdout = io.StringIO()
            try:
                results.append({"name": name, "passed": bool(eval(value, g))})
            except BaseException as e:
                results.append({"name": name, "passed": False, "message": type(e).__name__ + ": " + str(e)})
            finally:
                sys.stdout = real_stdout
            continue
        expected = value.replace("\\n", "\n").strip()
        if kind == "output":
            ok = out == expected
            results.append({"name": name, "passed": ok, "message": None if ok else "Expected output:\n" + expected})
        elif kind == "includes":
            results.append({"name": name, "passed": expected in out})
        else:
            results.append({"name": name, "passed": False, "message": "Unknown test type"})

    logs = printed.rstrip("\n").split("\n") if printed else []
    return json.dumps({"logs": logs, "error": error, "results": results})
`;
