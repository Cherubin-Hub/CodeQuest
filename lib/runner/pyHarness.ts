/**
 * Python source defining `__cq_run(code, tests_json) -> json`. Runs inside Pyodide,
 * both in the browser worker (lib/runner/runPython.ts) and in the content checker
 * (scripts/verify-content.ts), so lessons are graded the same way everywhere.
 *
 * Test semantics mirror the JavaScript runner (lib/runner/harness.ts):
 *   output   — whole printed output (trailing spaces trimmed) equals the value
 *   includes — printed output contains the value
 *   expr     — Python expression, evaluated in the learner's globals, must be truthy
 *   code     — /regex/flags must match the source
 *   nocode   — /regex/flags must NOT match the source
 *
 * A lesson's setup (optional) is Python run in the same globals just before the learner's code,
 * with its output hidden, e.g. to prepare data or script a stand-in module.
 */
export const PY_RUNNER = String.raw`
import sys, io, re, json, builtins

def __cq_regex(value):
    m = re.match(r"^/(.*)/([a-z]*)$", value, re.S)
    if not m:
        return re.compile(value)
    flags = 0
    for f in m.group(2):
        flags |= {"i": re.I, "m": re.M, "s": re.S}.get(f, 0)
    return re.compile(m.group(1), flags)

def __cq_no_input(*args, **kwargs):
    raise RuntimeError("input() isn't available in lessons. Use the values given in the code.")

def __cq_error(e):
    return type(e).__name__ + ": " + str(e)

# Built-in stand-in modules (see lib/runner/pyModules.ts), imported on demand like real
# packages. Each run gets fresh copies, so state never leaks from one run to the next.
import importlib.abc, importlib.util
_cq_module_sources = {}

class __CqModuleFinder(importlib.abc.MetaPathFinder, importlib.abc.Loader):
    def find_spec(self, name, path=None, target=None):
        if name not in _cq_module_sources:
            return None
        is_pkg = any(k.startswith(name + ".") for k in _cq_module_sources)
        return importlib.util.spec_from_loader(name, self, is_package=is_pkg)
    def create_module(self, spec):
        return None
    def exec_module(self, module):
        exec(compile(_cq_module_sources[module.__name__], "<" + module.__name__ + ">", "exec"), module.__dict__)

sys.meta_path.insert(0, __CqModuleFinder())

def __cq_define_modules(modules_json):
    _cq_module_sources.update(json.loads(modules_json))

def __cq_run(code, tests_json, setup=""):
    tests = json.loads(tests_json)
    for _name in list(sys.modules):
        if _name in _cq_module_sources:
            del sys.modules[_name]
    buf = io.StringIO()
    g = {"__name__": "__main__", "__builtins__": builtins}
    real_stdout, real_input = sys.stdout, builtins.input
    sys.stdout = buf
    builtins.input = __cq_no_input
    error = None
    try:
        if setup.strip():
            exec(compile(setup, "setup.py", "exec"), g)
            buf.seek(0)
            buf.truncate()
        exec(compile(code, "main.py", "exec"), g)
    except SystemExit:
        pass
    except BaseException as e:
        line = None
        tb = e.__traceback__
        while tb is not None:
            if tb.tb_frame.f_code.co_filename == "main.py":
                line = tb.tb_lineno
            tb = tb.tb_next
        if isinstance(e, SyntaxError):
            error = type(e).__name__ + ": " + str(e.msg) + (" (line %d)" % e.lineno if e.lineno else "")
        else:
            error = __cq_error(e) + (" (line %d)" % line if line else "")
    finally:
        sys.stdout = real_stdout

    printed = buf.getvalue()
    out = "\n".join(l.rstrip() for l in printed.split("\n")).strip()

    results = []
    for t in tests:
        kind, name, value = t["type"], t["name"], t["value"]
        if kind == "code":
            results.append({"name": name, "passed": bool(__cq_regex(value).search(code))})
            continue
        if kind == "nocode":
            results.append({"name": name, "passed": not __cq_regex(value).search(code)})
            continue
        if error:
            results.append({"name": name, "passed": False, "message": "Your code raised an error"})
            continue
        if kind == "expr":
            sys.stdout = io.StringIO()
            try:
                results.append({"name": name, "passed": bool(eval(value, g))})
            except BaseException as e:
                results.append({"name": name, "passed": False, "message": __cq_error(e)})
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

    builtins.input = real_input
    logs = printed.rstrip("\n").split("\n") if printed else []
    return json.dumps({"logs": logs, "error": error, "results": results})
`;
