/**
 * A small, pure-Python, single-machine stand-in for PySpark 3.5 (SparkSession, DataFrame, Column,
 * functions, Window, Row, types, RDD basics and a mini Spark SQL engine) so PySpark lessons run
 * offline in Pyodide. Learner code is real PySpark: the same code runs unchanged on a cluster.
 *
 * Keyed by module name; registered through lib/runner/pyModules.ts. Implementation lives in the
 * private modules "pyspark._types", "pyspark._cq" (engine) and "pyspark._functions"; the public
 * modules ("pyspark", "pyspark.sql", "pyspark.sql.functions", ...) re-export from them.
 *
 * Files for spark.read are ordinary files: a lesson's setup writes them with open(...).write(...).
 * Sources must not contain backticks or "${" (they live in String.raw template literals).
 */
export const PYSPARK_MODULES: Record<string, string> = {
  "pyspark._cq": String.raw`import builtins as _bi
import copy as _copy
import csv as _csv
import datetime as _dt
import functools as _ft
import glob as _glob
import io as _io
import itertools as _it
import json as _json
import math as _math
import os as _os
import re as _re
import shutil as _shutil
from decimal import Decimal as _Dec, ROUND_HALF_UP as _HALF_UP, ROUND_HALF_EVEN as _HALF_EVEN

from pyspark._types import *
from pyspark._types import _infer_type, _merge_type, _parse_datatype_string, _verify, _create_row

SPARK_VERSION = "3.5.1"
_ids = _it.count(1)


def _nid():
    return next(_ids)


class PySparkException(Exception):
    pass


class AnalysisException(PySparkException):
    pass


class ParseException(AnalysisException):
    pass


class PySparkTypeError(PySparkException, TypeError):
    pass


class PySparkValueError(PySparkException, ValueError):
    pass


def _bt(name):
    return "\x60" + name + "\x60"


# ======================================================================
# value helpers
# ======================================================================

_INTEGRAL = (ByteType, ShortType, IntegerType, LongType)
_FRACTIONAL = (FloatType, DoubleType, DecimalType)


def _is_int_t(t):
    return isinstance(t, _INTEGRAL)


def _is_num_t(t):
    return isinstance(t, _INTEGRAL + _FRACTIONAL)


_NUM_ORDER = [ByteType, ShortType, IntegerType, LongType, DecimalType, FloatType, DoubleType]


def _wider(a, b):
    if isinstance(a, NullType):
        return b
    if isinstance(b, NullType):
        return a
    if a == b:
        return a
    if _is_num_t(a) and _is_num_t(b):
        ia = _NUM_ORDER.index(type(a))
        ib = _NUM_ORDER.index(type(b))
        t = _NUM_ORDER[_bi.max(ia, ib)]
        if t is DecimalType:
            return DoubleType()
        if t is FloatType and (DecimalType in (type(a), type(b))):
            return DoubleType()
        return t()
    if isinstance(a, DateType) and isinstance(b, TimestampType) or isinstance(b, DateType) and isinstance(a, TimestampType):
        return TimestampType()
    if isinstance(a, ArrayType) and isinstance(b, ArrayType):
        return ArrayType(_wider(a.elementType, b.elementType), True)
    if isinstance(a, StringType) or isinstance(b, StringType):
        return StringType()
    raise AnalysisException("[DATATYPE_MISMATCH] Cannot resolve due to data type mismatch: %s and %s" % (a.simpleString(), b.simpleString()))


def _jdouble(d):
    if d != d:
        return "NaN"
    if d == _math.inf:
        return "Infinity"
    if d == -_math.inf:
        return "-Infinity"
    if d == 0:
        return "-0.0" if _math.copysign(1.0, d) < 0 else "0.0"
    a = _bi.abs(d)
    sign = "-" if d < 0 else ""
    if 1e-3 <= a < 1e7:
        s = repr(a)
        if "e" in s or "E" in s:
            s = format(_Dec(s), "f")
        if "." not in s:
            s += ".0"
        return sign + s
    dec = _Dec(repr(a))
    t = dec.as_tuple()
    digits = "".join(str(x) for x in t.digits).rstrip("0") or "0"
    exp = dec.adjusted()
    mant = digits[0] + "." + (digits[1:] or "0")
    return sign + mant + "E" + str(exp)


def _fmt_ts(v):
    s = v.strftime("%Y-%m-%d %H:%M:%S")
    if v.microsecond:
        s += ("." + "%06d" % v.microsecond).rstrip("0")
    return s


def _to_str(v, t=None):
    if v is None:
        return None
    if isinstance(v, bool):
        return "true" if v else "false"
    if isinstance(v, float):
        return _jdouble(v)
    if isinstance(v, _dt.datetime):
        return _fmt_ts(v)
    if isinstance(v, _dt.date):
        return v.isoformat()
    if isinstance(v, list):
        et = t.elementType if isinstance(t, ArrayType) else None
        return "[" + ", ".join("null" if x is None else _to_str(x, et) for x in v) + "]"
    if isinstance(v, Row):
        return "{" + ", ".join("null" if x is None else _to_str(x) for x in v) + "}"
    if isinstance(v, dict):
        return "{" + ", ".join("%s -> %s" % (_to_str(k), "null" if x is None else _to_str(x)) for k, x in v.items()) + "}"
    if isinstance(v, (bytes, bytearray)):
        return "[" + " ".join("%02X" % b for b in v) + "]"
    return str(v)


def _cell(v, t=None):
    return "null" if v is None else _to_str(v, t)


_DATE_RE = _re.compile(r"^\s*(\d{4})-(\d{1,2})(?:-(\d{1,2}))?(?:[ T].*)?\s*$")
_TS_RE = _re.compile(r"^\s*(\d{4})-(\d{1,2})-(\d{1,2})(?:[ T](\d{1,2}):(\d{1,2})(?::(\d{1,2})(?:\.(\d{1,9}))?)?)?\s*$")


def _parse_date(s):
    m = _DATE_RE.match(s)
    if not m:
        return None
    try:
        return _dt.date(int(m.group(1)), int(m.group(2)), int(m.group(3) or 1))
    except ValueError:
        return None


def _parse_ts(s):
    m = _TS_RE.match(s)
    if not m:
        return None
    try:
        frac = (m.group(7) or "0")[:6].ljust(6, "0")
        return _dt.datetime(int(m.group(1)), int(m.group(2)), int(m.group(3)), int(m.group(4) or 0),
                            int(m.group(5) or 0), int(m.group(6) or 0), int(frac))
    except ValueError:
        return None


def _cast(v, frm, to):
    if v is None:
        return None
    if isinstance(to, StringType):
        return _to_str(v, frm)
    if isinstance(to, _INTEGRAL):
        if isinstance(v, bool):
            return int(v)
        if isinstance(v, int):
            return v
        if isinstance(v, float):
            if v != v:
                return 0
            if v in (_math.inf, -_math.inf):
                return None
            return int(v)
        if isinstance(v, _Dec):
            return int(v)
        if isinstance(v, str):
            s = v.strip()
            try:
                return int(s)
            except ValueError:
                try:
                    d = _Dec(s)
                    if not d.is_finite():
                        return None
                    return int(d)
                except Exception:
                    return None
        return None
    if isinstance(to, (DoubleType, FloatType)):
        if isinstance(v, (bool, int, float, _Dec)):
            return float(v)
        if isinstance(v, str):
            s = v.strip()
            low = s.lower()
            if low in ("nan",):
                return float("nan")
            if low in ("infinity", "+infinity", "inf", "+inf"):
                return _math.inf
            if low in ("-infinity", "-inf"):
                return -_math.inf
            if not _re.match(r"^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?[dDfF]?$", s):
                return None
            return float(s.rstrip("dDfF"))
        return None
    if isinstance(to, DecimalType):
        try:
            return _Dec(str(v)).quantize(_Dec(1).scaleb(-to.scale), rounding=_HALF_UP)
        except Exception:
            return None
    if isinstance(to, BooleanType):
        if isinstance(v, bool):
            return v
        if isinstance(v, (int, float)):
            return v != 0
        if isinstance(v, str):
            s = v.strip().lower()
            if s in ("true", "t", "yes", "y", "1"):
                return True
            if s in ("false", "f", "no", "n", "0"):
                return False
        return None
    if isinstance(to, DateType):
        if isinstance(v, _dt.datetime):
            return v.date()
        if isinstance(v, _dt.date):
            return v
        if isinstance(v, str):
            return _parse_date(v)
        return None
    if isinstance(to, (TimestampType, TimestampNTZType)):
        if isinstance(v, _dt.datetime):
            return v
        if isinstance(v, _dt.date):
            return _dt.datetime(v.year, v.month, v.day)
        if isinstance(v, str):
            return _parse_ts(v)
        return None
    if isinstance(to, ArrayType) and isinstance(v, list):
        et = frm.elementType if isinstance(frm, ArrayType) else NullType()
        return [_cast(x, et, to.elementType) for x in v]
    return v


def _type_sql(t):
    if isinstance(t, (ArrayType, MapType, StructType, DecimalType)):
        return t.simpleString().upper()
    return t.simpleString().upper()


def _lit_type(v):
    if v is None:
        return NullType()
    if isinstance(v, bool):
        return BooleanType()
    if isinstance(v, int):
        return IntegerType() if -2147483648 <= v <= 2147483647 else LongType()
    if isinstance(v, float):
        return DoubleType()
    if isinstance(v, str):
        return StringType()
    if isinstance(v, _dt.datetime):
        return TimestampType()
    if isinstance(v, _dt.date):
        return DateType()
    if isinstance(v, _Dec):
        t = v.as_tuple()
        scale = _bi.max(0, -t.exponent)
        return DecimalType(_bi.max(len(t.digits), scale), scale)
    if isinstance(v, (list, tuple)):
        et = NullType()
        for x in v:
            et = _wider(et, _lit_type(x))
        return ArrayType(et, True)
    raise PySparkTypeError("[UNSUPPORTED_LITERAL] Unsupported Literal '%r'." % (v,))


def _lit_name(v):
    if v is None:
        return "NULL"
    if isinstance(v, bool):
        return "true" if v else "false"
    if isinstance(v, float):
        return _jdouble(v)
    if isinstance(v, _dt.datetime):
        return "TIMESTAMP '%s'" % _fmt_ts(v)
    if isinstance(v, _dt.date):
        return "DATE '%s'" % v.isoformat()
    if isinstance(v, (list, tuple)):
        return "array(" + ", ".join(_lit_name(x) for x in v) + ")"
    return str(v)


# ======================================================================
# attributes, binding context
# ======================================================================

class _Attr(object):
    __slots__ = ("name", "dtype", "nullable", "id", "qual")

    def __init__(self, name, dtype, nullable=True, id=None, qual=None):
        self.name = name
        self.dtype = dtype
        self.nullable = nullable
        self.id = _nid() if id is None else id
        self.qual = qual

    def copy(self, **kw):
        a = _Attr(self.name, self.dtype, self.nullable, self.id, self.qual)
        for k, v in kw.items():
            setattr(a, k, v)
        return a


class _B(object):
    __slots__ = ("fn", "dtype", "name", "nullable", "attr", "qual")

    def __init__(self, fn, dtype, name=None, nullable=True, attr=None, qual=None):
        self.fn = fn
        self.dtype = dtype
        self.name = name
        self.nullable = nullable
        self.attr = attr
        self.qual = qual


class _Ctx(object):
    def __init__(self, attrs, rows=None, group=False):
        self.attrs = attrs
        self.rows = rows
        self.group = group
        self.i = 0

    def row_ctx(self):
        c = _Ctx(self.attrs, self.rows, False)
        return c

    def resolve(self, name, attr_id=None, qual=None):
        if attr_id is not None:
            for i, a in enumerate(self.attrs):
                if a.id == attr_id:
                    return i
        low = name.lower()
        cands = [i for i, a in enumerate(self.attrs) if a.name.lower() == low and
                 (qual is None or (a.qual or "").lower() == qual.lower())]
        if not cands and qual is None and "." in name:
            q, n = name.split(".", 1)
            cands = [i for i, a in enumerate(self.attrs) if a.name.lower() == n.lower() and (a.qual or "").lower() == q.lower()]
        if len(cands) > 1:
            exact = [i for i in cands if self.attrs[i].name == name]
            ids = set(self.attrs[i].id for i in cands)
            if len(ids) == 1:
                return cands[0]
            raise AnalysisException("[AMBIGUOUS_REFERENCE] Reference %s is ambiguous, could be: [%s]." % (
                _bt(name), ", ".join(_bt((self.attrs[i].qual + "." if self.attrs[i].qual else "") + self.attrs[i].name) for i in cands)))
        if not cands:
            full = (qual + "." + name) if qual else name
            raise AnalysisException(
                "[UNRESOLVED_COLUMN.WITH_SUGGESTION] A column or function parameter with name %s cannot be resolved. "
                "Did you mean one of the following? [%s]." % (_bt(full), ", ".join(_bt(a.name) for a in self.attrs)))
        return cands[0]


# ======================================================================
# expressions
# ======================================================================

class Expr(object):
    kids = ()

    def bind(self, ctx):
        kb = [k.bind(ctx) for k in self.kids]
        b = self.make(ctx, kb)
        if b.name is None:
            b.name = self.fmt([k.name for k in kb])
        return b

    def repr(self):
        return self.fmt([k.repr() for k in self.kids])

    def fmt(self, names):
        raise NotImplementedError

    def make(self, ctx, kb):
        raise NotImplementedError

    def has_agg(self):
        return _bi.any(k.has_agg() for k in self.kids)

    def has_win(self):
        return _bi.any(k.has_win() for k in self.kids)

    def walk(self):
        yield self
        for k in self.kids:
            for x in k.walk():
                yield x

    def with_kids(self, kids):
        e = _copy.copy(self)
        e.kids = list(kids)
        return e

    def transform(self, fn):
        e = self.with_kids([k.transform(fn) for k in self.kids]) if self.kids else self
        r = fn(e)
        return e if r is None else r


class ColRef(Expr):
    def __init__(self, name, attr_id=None, qual=None):
        self.name = name
        self.attr_id = attr_id
        self.qual = qual
        self.kids = []

    def bind(self, ctx):
        i = ctx.resolve(self.name, self.attr_id, self.qual)
        a = ctx.attrs[i]
        if ctx.group:
            fn = lambda g, i=i: g[0][i] if g else None
        else:
            fn = lambda r, i=i: r[i]
        return _B(fn, a.dtype, a.name, a.nullable, a.id, a.qual)

    def repr(self):
        return (self.qual + "." if self.qual else "") + self.name


class Star(Expr):
    def __init__(self, qual=None):
        self.qual = qual
        self.kids = []

    def repr(self):
        return (self.qual + "." if self.qual else "") + "*"

    def bind(self, ctx):
        raise AnalysisException("[INVALID_USAGE_OF_STAR_OR_REGEX] Invalid usage of '*' in expression.")

    def expand(self, attrs):
        out = []
        for a in attrs:
            if self.qual is None or (a.qual or "").lower() == self.qual.lower():
                out.append(ColRef(a.name, a.id, a.qual))
        if not out:
            raise AnalysisException("[CANNOT_RESOLVE_STAR_EXPAND] Cannot resolve %s.* given input columns []." % _bt(self.qual or ""))
        return out


class Lit(Expr):
    def __init__(self, v, dtype=None):
        if isinstance(v, tuple):
            v = list(v)
        self.v = v
        self.dtype = dtype or _lit_type(v)
        self.kids = []

    def make(self, ctx, kb):
        v = self.v
        return _B(lambda r: v, self.dtype, None, v is None)

    def fmt(self, names):
        return _lit_name(self.v)


def _java_mod(a, b):
    if isinstance(a, int) and isinstance(b, int):
        r = _bi.abs(a) % _bi.abs(b)
        return -r if a < 0 else r
    return _math.fmod(a, b)


def _coerce_cmp(lt, rt):
    """Returns converters (fl, fr) so two values can be compared like Spark does."""
    ident = lambda v: v
    if isinstance(lt, StringType) and _is_num_t(rt):
        return (lambda v: _cast(v, lt, DoubleType())), ident
    if isinstance(rt, StringType) and _is_num_t(lt):
        return ident, (lambda v: _cast(v, rt, DoubleType()))
    if isinstance(lt, DateType) and isinstance(rt, StringType):
        return ident, (lambda v: _cast(v, rt, DateType()))
    if isinstance(rt, DateType) and isinstance(lt, StringType):
        return (lambda v: _cast(v, lt, DateType())), ident
    if isinstance(lt, TimestampType) and isinstance(rt, (StringType, DateType)):
        return ident, (lambda v: _cast(v, rt, TimestampType()))
    if isinstance(rt, TimestampType) and isinstance(lt, (StringType, DateType)):
        return (lambda v: _cast(v, lt, TimestampType())), ident
    if isinstance(lt, BooleanType) and _is_num_t(rt):
        return (lambda v: None if v is None else int(v)), ident
    if isinstance(rt, BooleanType) and _is_num_t(lt):
        return ident, (lambda v: None if v is None else int(v))
    return ident, ident


_SYM = {"==": "=", "!=": "!=", "<": "<", "<=": "<=", ">": ">", ">=": ">=", "+": "+", "-": "-", "*": "*",
        "/": "/", "%": "%", "and": "AND", "or": "OR", "<=>": "<=>"}


class BinOp(Expr):
    def __init__(self, op, left, right):
        self.op = op
        self.kids = [left, right]

    def fmt(self, n):
        if self.op == "!=":
            return "(NOT (%s = %s))" % (n[0], n[1])
        return "(%s %s %s)" % (n[0], _SYM[self.op], n[1])

    def make(self, ctx, kb):
        l, r = kb
        lf, rf = l.fn, r.fn
        op = self.op
        nullable = l.nullable or r.nullable
        if op in ("and", "or"):
            if op == "and":
                def fn(x):
                    a = lf(x)
                    if a is False:
                        return False
                    b = rf(x)
                    if b is False:
                        return False
                    if a is None or b is None:
                        return None
                    return True
            else:
                def fn(x):
                    a = lf(x)
                    if a is True:
                        return True
                    b = rf(x)
                    if b is True:
                        return True
                    if a is None or b is None:
                        return None
                    return False
            return _B(fn, BooleanType(), None, nullable)
        if op in ("==", "!=", "<", "<=", ">", ">=", "<=>"):
            cl, cr = _coerce_cmp(l.dtype, r.dtype)
            import operator as _op
            f = {"==": _op.eq, "!=": _op.ne, "<": _op.lt, "<=": _op.le, ">": _op.gt, ">=": _op.ge}.get(op)
            if op == "<=>":
                def fn(x):
                    a, b = cl(lf(x)), cr(rf(x))
                    if a is None or b is None:
                        return a is None and b is None
                    return a == b
                return _B(fn, BooleanType(), None, False)

            def fn(x, f=f):
                a = lf(x)
                if a is None:
                    return None
                b = rf(x)
                if b is None:
                    return None
                a, b = cl(a), cr(b)
                if a is None or b is None:
                    return None
                try:
                    return f(a, b)
                except TypeError:
                    return f(str(a), str(b))
            return _B(fn, BooleanType(), None, nullable)
        # arithmetic
        lt, rt = l.dtype, r.dtype
        if isinstance(lt, StringType):
            lt = DoubleType()
            lf0 = lf
            lf = lambda x, f=lf0: _cast(f(x), StringType(), DoubleType())
        if isinstance(rt, StringType):
            rt = DoubleType()
            rf0 = rf
            rf = lambda x, f=rf0: _cast(f(x), StringType(), DoubleType())
        if isinstance(lt, NullType):
            lt = rt
        if isinstance(rt, NullType):
            rt = lt
        if isinstance(lt, DateType) and _is_int_t(rt) and op in ("+", "-"):
            sgn = 1 if op == "+" else -1

            def fn(x):
                a, b = lf(x), rf(x)
                if a is None or b is None:
                    return None
                return a + _dt.timedelta(days=sgn * b)
            return _B(fn, DateType(), None, nullable)
        if not (_is_num_t(lt) or isinstance(lt, NullType)) or not (_is_num_t(rt) or isinstance(rt, NullType)):
            raise AnalysisException("[DATATYPE_MISMATCH.BINARY_OP_DIFF_TYPES] Cannot resolve \"%s\" due to data type mismatch: "
                                    "the left and right operands of the binary operator have incompatible types (\"%s\" and \"%s\")."
                                    % (self.fmt([l.name, r.name]), _type_sql(l.dtype), _type_sql(r.dtype)))
        if op == "/":
            rtype = DoubleType()
        else:
            rtype = _wider(lt, rt)
            if isinstance(rtype, NullType):
                rtype = IntegerType()
        is_int = _is_int_t(rtype)
        is_dec = isinstance(rtype, DecimalType)

        def conv(v):
            if is_int:
                return int(v)
            if is_dec:
                return v
            return float(v)

        if op == "+":
            g = lambda a, b: a + b
        elif op == "-":
            g = lambda a, b: a - b
        elif op == "*":
            g = lambda a, b: a * b
        elif op == "/":
            def g(a, b):
                if b == 0:
                    return None
                return float(a) / float(b)
            nullable = True
        else:
            def g(a, b):
                if b == 0:
                    return None
                return _java_mod(a, b)
            nullable = True

        def fn(x):
            a = lf(x)
            if a is None:
                return None
            b = rf(x)
            if b is None:
                return None
            if isinstance(a, _Dec) != isinstance(b, _Dec):
                a, b = float(a), float(b)
            v = g(a, b)
            return None if v is None else conv(v)
        return _B(fn, rtype, None, nullable)


class Not(Expr):
    def __init__(self, kid):
        self.kids = [kid]

    def fmt(self, n):
        return "(NOT %s)" % n[0]

    def make(self, ctx, kb):
        f = kb[0].fn
        return _B(lambda x: None if f(x) is None else not f(x), BooleanType(), None, kb[0].nullable)


class Neg(Expr):
    def __init__(self, kid):
        self.kids = [kid]

    def fmt(self, n):
        return "(- %s)" % n[0]

    def make(self, ctx, kb):
        f = kb[0].fn
        return _B(lambda x: None if f(x) is None else -f(x), kb[0].dtype, None, kb[0].nullable)


class Alias(Expr):
    def __init__(self, kid, name):
        self.alias = name
        self.kids = [kid]

    def repr(self):
        return "%s AS %s" % (self.kids[0].repr(), self.alias)

    def bind(self, ctx):
        b = self.kids[0].bind(ctx)
        return _B(b.fn, b.dtype, self.alias, b.nullable, None, None)


class Cast(Expr):
    def __init__(self, kid, to):
        self.to = to
        self.kids = [kid]

    def fmt(self, n):
        return "CAST(%s AS %s)" % (n[0], _type_sql(self.to))

    def make(self, ctx, kb):
        f, frm, to = kb[0].fn, kb[0].dtype, self.to
        forced = isinstance(frm, StringType) and not isinstance(to, StringType)
        return _B(lambda x: _cast(f(x), frm, to), to, None, kb[0].nullable or forced)


class Func(Expr):
    """Generic scalar function. impl receives the evaluated argument values."""

    def __init__(self, name, kids, impl, dtype, null_safe=True, nullable=None, fmt=None, prep=None):
        self.fname = name
        self.kids = list(kids)
        self.impl = impl
        self.dtype = dtype
        self.null_safe = null_safe
        self.nullable_fn = nullable
        self.fmt_fn = fmt
        self.prep = prep

    def fmt(self, n):
        if self.fmt_fn:
            return self.fmt_fn(n)
        return "%s(%s)" % (self.fname, ", ".join(n))

    def make(self, ctx, kb):
        if self.prep:
            self.prep(kb)
        fns = [k.fn for k in kb]
        impl = self.impl
        dtype = self.dtype(kb) if callable(self.dtype) and not isinstance(self.dtype, DataType) else self.dtype
        if self.null_safe:
            def fn(x):
                vals = []
                for f in fns:
                    v = f(x)
                    if v is None:
                        return None
                    vals.append(v)
                return impl(*vals)
        else:
            def fn(x):
                return impl(*[f(x) for f in fns])
        if self.nullable_fn is None:
            nullable = _bi.any(k.nullable for k in kb)
        elif callable(self.nullable_fn):
            nullable = self.nullable_fn(kb)
        else:
            nullable = self.nullable_fn
        return _B(fn, dtype, None, nullable)


class CaseWhen(Expr):
    def __init__(self, branches, else_=None):
        self.n = len(branches)
        kids = []
        for c, v in branches:
            kids += [c, v]
        self.has_else = else_ is not None
        if else_ is not None:
            kids.append(else_)
        self.kids = kids

    def branches(self):
        return [(self.kids[2 * i], self.kids[2 * i + 1]) for i in range(self.n)]

    def else_expr(self):
        return self.kids[-1] if self.has_else else None

    def fmt(self, n):
        s = "CASE"
        for i in range(self.n):
            s += " WHEN %s THEN %s" % (n[2 * i], n[2 * i + 1])
        if self.has_else:
            s += " ELSE %s" % n[-1]
        return s + " END"

    def make(self, ctx, kb):
        conds = [kb[2 * i] for i in range(self.n)]
        vals = [kb[2 * i + 1] for i in range(self.n)]
        if self.has_else:
            vals.append(kb[-1])
        t = NullType()
        for v in vals:
            t = _wider(t, v.dtype)
        if isinstance(t, NullType):
            t = StringType()
        vfs = [(lambda x, f=v.fn, ft=v.dtype: _cast(f(x), ft, t) if ft != t else f(x)) for v in vals]
        cfs = [c.fn for c in conds]
        has_else = self.has_else

        def fn(x):
            for i, c in enumerate(cfs):
                if c(x) is True:
                    return vfs[i](x)
            if has_else:
                return vfs[-1](x)
            return None
        nullable = (not has_else) or _bi.any(v.nullable for v in vals)
        return _B(fn, t, None, nullable)


class SortOrder(Expr):
    def __init__(self, kid, asc=True, nulls_first=None):
        self.asc = asc
        self.nulls_first = asc if nulls_first is None else nulls_first
        self.kids = [kid]

    def fmt(self, n):
        return "%s %s NULLS %s" % (n[0], "ASC" if self.asc else "DESC", "FIRST" if self.nulls_first else "LAST")

    def bind(self, ctx):
        return self.kids[0].bind(ctx)


class Agg(Expr):
    def __init__(self, name, kids, impl, dtype, distinct=False, nullable=True, fmt=None, star=False):
        self.fname = name
        self.kids = list(kids)
        self.impl = impl
        self.dtype = dtype
        self.distinct = distinct
        self.nullable = nullable
        self.fmt_fn = fmt

    def has_agg(self):
        return True

    def fmt(self, n):
        if self.fmt_fn:
            return self.fmt_fn(n)
        return "%s(%s%s)" % (self.fname, "DISTINCT " if self.distinct else "", ", ".join(n))

    def bind_parts(self, ctx):
        rc = ctx.row_ctx()
        kb = [k.bind(rc) for k in self.kids]
        for k in self.kids:
            if k.has_agg():
                raise AnalysisException("[NESTED_AGGREGATE_FUNCTION] It is not allowed to use an aggregate function in the argument of another aggregate function.")
        dtype = self.dtype(kb) if callable(self.dtype) and not isinstance(self.dtype, DataType) else self.dtype
        return kb, dtype

    def run(self, kb, rows):
        if len(kb) == 1:
            f = kb[0].fn
            vals = [f(r) for r in rows]
        else:
            fs = [k.fn for k in kb]
            vals = [tuple(f(r) for f in fs) for r in rows]
        if self.distinct:
            seen, out = set(), []
            for v in vals:
                key = _hkey(v)
                if key not in seen:
                    seen.add(key)
                    out.append(v)
            vals = out
        return self.impl(vals)

    def bind(self, ctx):
        if not ctx.group:
            raise AnalysisException(
                "[GROUP_BY_AGGREGATE] Aggregate functions are not allowed in GROUP BY or WHERE, but found %s." % self.repr())
        kb, dtype = self.bind_parts(ctx)
        name = self.fmt([k.name for k in kb])
        return _B(lambda g: self.run(kb, g), dtype, name, self.nullable)


def _hkey(v):
    if isinstance(v, list):
        return ("__list__",) + tuple(_hkey(x) for x in v)
    if isinstance(v, tuple):
        return tuple(_hkey(x) for x in v)
    if isinstance(v, dict):
        return ("__dict__",) + tuple(sorted((k, _hkey(x)) for k, x in v.items()))
    if isinstance(v, float) and v == int(v) if isinstance(v, float) and v == v and v not in (_math.inf, -_math.inf) else False:
        return v
    return v


class WinFunc(Expr):
    def __init__(self, name, kids=(), offset=1, default=None, n=None):
        self.fname = name
        self.kids = list(kids)
        self.offset = offset
        self.default = default
        self.n = n

    def fmt(self, names):
        if self.fname in ("lag", "lead"):
            return "%s(%s, %d, %s)" % (self.fname, names[0], self.offset, _lit_name(self.default))
        if self.fname == "ntile":
            return "ntile(%d)" % self.n
        return "%s()" % self.fname

    def bind(self, ctx):
        raise AnalysisException("[WINDOW_FUNCTION_WITHOUT_OVER_CLAUSE] Window function \"%s\" requires an OVER clause." % self.repr())


class WindowSpec(object):
    def __init__(self, parts=None, orders=None, frame=None):
        self._parts = parts or []
        self._orders = orders or []
        self._frame = frame

    def partitionBy(self, *cols):
        return WindowSpec([_c(c) for c in _flat(cols)], self._orders, self._frame)

    def orderBy(self, *cols):
        return WindowSpec(self._parts, [_sort_expr(c) for c in _flat(cols)], self._frame)

    def rowsBetween(self, start, end):
        return WindowSpec(self._parts, self._orders, ("rows", start, end))

    def rangeBetween(self, start, end):
        return WindowSpec(self._parts, self._orders, ("range", start, end))

    def __repr__(self):
        return "<pyspark.sql.window.WindowSpec object>"


_UNB_PRE = -9223372036854775808
_UNB_FOL = 9223372036854775807


def _bound_name(v, rows=True):
    if v <= _UNB_PRE:
        return "UNBOUNDED PRECEDING"
    if v >= _UNB_FOL:
        return "UNBOUNDED FOLLOWING"
    if v == 0:
        return "CURRENT ROW"
    return "%d %s" % (v, "FOLLOWING")


class WindowExpr(Expr):
    def __init__(self, fn, spec):
        self.spec = spec
        self.kids = [fn] + list(spec._parts) + list(spec._orders)
        self.np = len(spec._parts)

    def has_agg(self):
        return False

    def has_win(self):
        return True

    def fmt(self, n):
        fn = n[0]
        parts = n[1:1 + self.np]
        orders = n[1 + self.np:]
        inner = []
        if parts:
            inner.append("PARTITION BY " + ", ".join(parts))
        if orders:
            inner.append("ORDER BY " + ", ".join(orders))
        fr = self.spec._frame
        f0 = self.kids[0]
        if fr:
            inner.append("%s BETWEEN %s AND %s" % (fr[0].upper(), _bound_name(fr[1]), _bound_name(fr[2])))
        elif isinstance(f0, WinFunc) and f0.fname in ("lag", "lead"):
            o = -f0.offset if f0.fname == "lag" else f0.offset
            inner.append("ROWS BETWEEN %d FOLLOWING AND %d FOLLOWING" % (o, o))
        elif isinstance(f0, WinFunc) or orders:
            inner.append(("ROWS" if isinstance(f0, WinFunc) else "RANGE") + " BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW")
        else:
            inner.append("ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING")
        return "%s OVER (%s)" % (fn, " ".join(inner))

    def bind(self, ctx):
        if ctx.group or ctx.rows is None:
            raise AnalysisException("[UNSUPPORTED_EXPR_FOR_WINDOW] Window functions are not supported here.")
        rows = ctx.rows
        rc = ctx.row_ctx()
        f0 = self.kids[0]
        parts = [p.bind(rc) for p in self.kids[1:1 + self.np]]
        orders = self.kids[1 + self.np:]
        ob = [o.bind(rc) for o in orders]
        okeys = [(b.fn, o.asc if isinstance(o, SortOrder) else True,
                  o.nulls_first if isinstance(o, SortOrder) else True) for b, o in zip(ob, orders)]
        groups = {}
        order_keys = []
        for i, r in enumerate(rows):
            k = tuple(_hkey(p.fn(r)) for p in parts)
            if k not in groups:
                groups[k] = []
                order_keys.append(k)
            groups[k].append(i)
        vals = [None] * len(rows)
        cmp = _row_cmp(okeys)
        if isinstance(f0, WinFunc):
            kb = [k.bind(rc) for k in f0.kids]
            dtype = kb[0].dtype if f0.fname in ("lag", "lead") else (DoubleType() if f0.fname in ("percent_rank", "cume_dist") else IntegerType())
            nullable = f0.fname in ("lag", "lead")
            name_kids = [k.name for k in kb]
        else:
            kb, dtype = f0.bind_parts(rc)
            nullable = f0.nullable
            name_kids = [k.name for k in kb]
        for k in order_keys:
            idxs = groups[k]
            idxs = sorted(idxs, key=_ft.cmp_to_key(lambda a, b: cmp(rows[a], rows[b])))
            n = len(idxs)
            peers = []
            pid = 0
            for j in range(n):
                if j > 0 and cmp(rows[idxs[j - 1]], rows[idxs[j]]) != 0:
                    pid += 1
                peers.append(pid)
            if isinstance(f0, WinFunc):
                fname = f0.fname
                if fname == "row_number":
                    for j in range(n):
                        vals[idxs[j]] = j + 1
                elif fname in ("rank", "dense_rank", "percent_rank"):
                    rank = 1
                    for j in range(n):
                        if j > 0 and peers[j] != peers[j - 1]:
                            rank = j + 1
                        if fname == "rank":
                            vals[idxs[j]] = rank
                        elif fname == "dense_rank":
                            vals[idxs[j]] = peers[j] + 1
                        else:
                            vals[idxs[j]] = 0.0 if n == 1 else (rank - 1) / float(n - 1)
                elif fname == "cume_dist":
                    for j in range(n):
                        last = j
                        while last + 1 < n and peers[last + 1] == peers[j]:
                            last += 1
                        vals[idxs[j]] = (last + 1) / float(n)
                elif fname == "ntile":
                    nt = f0.n
                    base, extra = divmod(n, nt)
                    j = 0
                    for b in range(nt):
                        size = base + (1 if b < extra else 0)
                        for _ in range(size):
                            vals[idxs[j]] = b + 1
                            j += 1
                elif fname in ("lag", "lead"):
                    off = f0.offset if fname == "lead" else -f0.offset
                    f = kb[0].fn
                    for j in range(n):
                        t = j + off
                        vals[idxs[j]] = f(rows[idxs[t]]) if 0 <= t < n else f0.default
            else:
                fr = self.spec._frame
                for j in range(n):
                    if fr is not None and fr[0] == "rows":
                        lo = 0 if fr[1] <= _UNB_PRE else _bi.max(0, j + fr[1])
                        hi = n - 1 if fr[2] >= _UNB_FOL else _bi.min(n - 1, j + fr[2])
                    elif fr is not None:
                        lo = 0 if fr[1] <= _UNB_PRE else j
                        hi = n - 1 if fr[2] >= _UNB_FOL else j
                        if fr[1] == 0:
                            while lo > 0 and peers[lo - 1] == peers[j]:
                                lo -= 1
                        if fr[2] == 0:
                            while hi + 1 < n and peers[hi + 1] == peers[j]:
                                hi += 1
                    elif orders:
                        lo, hi = 0, j
                        while hi + 1 < n and peers[hi + 1] == peers[j]:
                            hi += 1
                    else:
                        lo, hi = 0, n - 1
                    frame_rows = [rows[idxs[t]] for t in range(lo, hi + 1)] if lo <= hi else []
                    vals[idxs[j]] = f0.run(kb, frame_rows)
        fname = self.fmt([f0.fmt(name_kids)] + [p.name for p in parts] + [o.fmt([b.name]) if isinstance(o, SortOrder) else b.name for o, b in zip(orders, ob)])
        return _B(lambda r: vals[ctx.i], dtype, fname, nullable)


class Explode(Expr):
    def __init__(self, kid, outer=False, pos=False):
        self.outer = outer
        self.pos = pos
        self.kids = [kid]

    def fmt(self, n):
        return "col"

    def make(self, ctx, kb):
        t = kb[0].dtype
        et = t.elementType if isinstance(t, ArrayType) else (t.valueType if isinstance(t, MapType) else StringType())
        return _B(kb[0].fn, et, "col", True)


# ======================================================================
# Column
# ======================================================================

def _flat(cols):
    if len(cols) == 1 and isinstance(cols[0], (list, tuple)):
        return list(cols[0])
    return list(cols)


def _c(x):
    """Column or column name -> Expr."""
    if isinstance(x, Column):
        return x._expr
    if isinstance(x, str):
        if x == "*":
            return Star()
        if x.endswith(".*"):
            return Star(x[:-2])
        if x.startswith("\x60") and x.endswith("\x60"):
            return ColRef(x[1:-1])
        return ColRef(x)
    raise PySparkTypeError("[NOT_COLUMN_OR_STR] Argument \x60col\x60 should be a Column or str, got %s." % type(x).__name__)


def _e(x):
    """Column or literal -> Expr."""
    if isinstance(x, Column):
        return x._expr
    if isinstance(x, (list, tuple)) and not isinstance(x, Row):
        return Lit(list(x))
    return Lit(x)


def _sort_expr(x):
    e = _c(x)
    if isinstance(e, SortOrder):
        return e
    return SortOrder(e, True)


class Column(object):
    def __init__(self, expr):
        self._expr = expr

    def __repr__(self):
        return "Column<'%s'>" % self._expr.repr()

    def __str__(self):
        return self.__repr__()

    def _bin(self, op, other, rev=False):
        o = _e(other)
        return Column(BinOp(op, o, self._expr) if rev else BinOp(op, self._expr, o))

    def __add__(self, o): return self._bin("+", o)
    def __radd__(self, o): return self._bin("+", o, True)
    def __sub__(self, o): return self._bin("-", o)
    def __rsub__(self, o): return self._bin("-", o, True)
    def __mul__(self, o): return self._bin("*", o)
    def __rmul__(self, o): return self._bin("*", o, True)
    def __truediv__(self, o): return self._bin("/", o)
    def __rtruediv__(self, o): return self._bin("/", o, True)
    def __mod__(self, o): return self._bin("%", o)
    def __rmod__(self, o): return self._bin("%", o, True)
    def __pow__(self, o): return Column(_pow_expr(self._expr, _e(o)))
    def __rpow__(self, o): return Column(_pow_expr(_e(o), self._expr))
    def __eq__(self, o): return self._bin("==", o)
    def __ne__(self, o): return self._bin("!=", o)
    def __lt__(self, o): return self._bin("<", o)
    def __le__(self, o): return self._bin("<=", o)
    def __gt__(self, o): return self._bin(">", o)
    def __ge__(self, o): return self._bin(">=", o)
    def __and__(self, o): return self._bin("and", o)
    def __rand__(self, o): return self._bin("and", o, True)
    def __or__(self, o): return self._bin("or", o)
    def __ror__(self, o): return self._bin("or", o, True)
    def __invert__(self): return Column(Not(self._expr))
    def __neg__(self): return Column(Neg(self._expr))
    __hash__ = None

    def eqNullSafe(self, o):
        return self._bin("<=>", o)

    def __bool__(self):
        raise PySparkValueError("[CANNOT_CONVERT_COLUMN_INTO_BOOL] Cannot convert column into bool: please use '&' for 'and', "
                                "'|' for 'or', '~' for 'not' when building DataFrame boolean expressions.")

    __nonzero__ = __bool__

    def __iter__(self):
        raise PySparkTypeError("[NOT_ITERABLE] Column is not iterable.")

    def __contains__(self, item):
        raise PySparkValueError("[CANNOT_APPLY_IN_FOR_COLUMN] Cannot apply 'in' operator against a column: please use 'contains' "
                                "in a string column or 'array_contains' function for an array column.")

    def alias(self, *alias, **kwargs):
        return Column(Alias(self._expr, alias[0]))

    name = alias

    def cast(self, dataType):
        if isinstance(dataType, str):
            dataType = _parse_datatype_string(dataType)
        return Column(Cast(self._expr, dataType))

    astype = cast

    def isNull(self):
        return Column(Func("isnull", [self._expr], lambda v: v is None, BooleanType(), False, False,
                           fmt=lambda n: "(%s IS NULL)" % n[0]))

    def isNotNull(self):
        return Column(Func("isnotnull", [self._expr], lambda v: v is not None, BooleanType(), False, False,
                           fmt=lambda n: "(%s IS NOT NULL)" % n[0]))

    def isNaN(self):
        return Column(Func("isnan", [self._expr], lambda v: isinstance(v, float) and v != v, BooleanType(), False, False))

    def isin(self, *cols):
        vals = [_e(c) for c in _flat(cols)]
        return Column(_in_expr(self._expr, vals))

    def between(self, lowerBound, upperBound):
        return (self >= lowerBound) & (self <= upperBound)

    def like(self, other):
        return Column(_like_expr(self._expr, other, "LIKE"))

    def ilike(self, other):
        return Column(_like_expr(self._expr, other, "ILIKE"))

    def rlike(self, other):
        rx = _re.compile(other)
        return Column(Func("rlike", [self._expr], lambda v: rx.search(v) is not None, BooleanType(),
                           fmt=lambda n: "RLIKE(%s, %s)" % (n[0], other)))

    def contains(self, other):
        return Column(Func("contains", [self._expr, _e(other)], lambda a, b: b in a, BooleanType()))

    def startswith(self, other):
        return Column(Func("startswith", [self._expr, _e(other)], lambda a, b: a.startswith(b), BooleanType()))

    def endswith(self, other):
        return Column(Func("endswith", [self._expr, _e(other)], lambda a, b: a.endswith(b), BooleanType()))

    def substr(self, startPos, length):
        return Column(_substring(self._expr, startPos, length))

    def asc(self): return Column(SortOrder(self._expr, True))
    def desc(self): return Column(SortOrder(self._expr, False))
    def asc_nulls_first(self): return Column(SortOrder(self._expr, True, True))
    def asc_nulls_last(self): return Column(SortOrder(self._expr, True, False))
    def desc_nulls_first(self): return Column(SortOrder(self._expr, False, True))
    def desc_nulls_last(self): return Column(SortOrder(self._expr, False, False))

    def over(self, window):
        e = self._expr
        if not isinstance(e, (WinFunc, Agg)):
            raise AnalysisException("[UNSUPPORTED_EXPR_FOR_WINDOW] Expression %s not supported within a window function." % e.repr())
        return Column(WindowExpr(e, window))

    def when(self, condition, value):
        e = self._expr
        if not isinstance(e, CaseWhen) or e.has_else:
            raise PySparkTypeError("when() can only be applied on a Column previously generated by when() function")
        return Column(CaseWhen(e.branches() + [(_c(condition) if isinstance(condition, Column) else _e(condition), _e(value))]))

    def otherwise(self, value):
        e = self._expr
        if not isinstance(e, CaseWhen) or e.has_else:
            raise PySparkTypeError("otherwise() can only be applied on a Column previously generated by when()")
        return Column(CaseWhen(e.branches(), _e(value)))

    def getItem(self, key):
        def impl(v, key=key):
            if isinstance(v, list):
                return v[key] if 0 <= key < len(v) else None
            if isinstance(v, dict):
                return v.get(key)
            if isinstance(v, Row):
                return v[key]
            return None

        def dt(kb):
            t = kb[0].dtype
            if isinstance(t, ArrayType):
                return t.elementType
            if isinstance(t, MapType):
                return t.valueType
            if isinstance(t, StructType):
                return t[key].dataType
            return StringType()
        return Column(Func("getitem", [self._expr], impl, dt, nullable=True, fmt=lambda n: "%s[%s]" % (n[0], key)))

    def getField(self, name):
        def dt(kb):
            t = kb[0].dtype
            return t[name].dataType if isinstance(t, StructType) else StringType()
        return Column(Func("getfield", [self._expr], lambda v: v[name] if isinstance(v, Row) else v.get(name), dt,
                           nullable=True, fmt=lambda n: "%s.%s" % (n[0], name)))

    def __getitem__(self, k):
        if isinstance(k, slice):
            return self.substr(k.start, k.stop)
        if isinstance(k, str):
            return self.getField(k)
        return self.getItem(k)

    def __getattr__(self, item):
        if item.startswith("__"):
            raise AttributeError(item)
        return self.getField(item)


def _pow_expr(a, b):
    return Func("POWER", [a, b], lambda x, y: float(x) ** float(y), DoubleType())


def _in_expr(e, vals):
    def make_impl(kb):
        pass

    def impl(v, *xs):
        if v is None:
            return None
        found_null = False
        for x in xs:
            if x is None:
                found_null = True
                continue
            if v == x:
                return True
            try:
                if isinstance(v, str) and not isinstance(x, str) and float(v) == x:
                    return True
            except ValueError:
                pass
        return None if found_null else False
    return Func("in", [e] + vals, impl, BooleanType(), null_safe=False,
                fmt=lambda n: "(%s IN (%s))" % (n[0], ", ".join(n[1:])))


def _like_regex(pat, esc="\\"):
    out = "^"
    i = 0
    while i < len(pat):
        ch = pat[i]
        if ch == esc and i + 1 < len(pat):
            out += _re.escape(pat[i + 1])
            i += 2
            continue
        if ch == "%":
            out += ".*"
        elif ch == "_":
            out += "."
        else:
            out += _re.escape(ch)
        i += 1
    return out + "$"


def _like_expr(e, pat, kind):
    if isinstance(pat, Column):
        p = pat._expr
        if isinstance(p, Lit):
            pat = p.v
        else:
            raise PySparkTypeError("like() pattern must be a string")
    rx = _re.compile(_like_regex(pat), _re.S | (_re.I if kind == "ILIKE" else 0))
    return Func(kind.lower(), [e], lambda v: rx.match(v) is not None, BooleanType(),
                fmt=lambda n: ("%s LIKE %s" % (n[0], pat)) if kind == "LIKE" else ("ilike(%s, %s)" % (n[0], pat)))


def _substring(e, pos, length):
    def impl(s):
        if isinstance(s, (bytes, bytearray)):
            s = s.decode()
        n = len(s)
        p = pos
        if p > 0:
            start = p - 1
        elif p < 0:
            start = n + p
        else:
            start = 0
        ln = length
        if p < 0 and start < 0:
            ln = ln + start
            start = 0
        if ln <= 0:
            return ""
        return s[start:start + ln]
    return Func("substring", [e], impl, StringType(), fmt=lambda n: "substring(%s, %d, %d)" % (n[0], pos, length))


# ======================================================================
# Row / schema helpers
# ======================================================================

def _row_cmp(okeys):
    def cmp(a, b):
        for f, asc, nf in okeys:
            x, y = f(a), f(b)
            if x is None and y is None:
                continue
            if x is None:
                return -1 if nf else 1
            if y is None:
                return 1 if nf else -1
            if isinstance(x, float) and x != x:
                x = _math.inf
            if isinstance(y, float) and y != y:
                y = _math.inf
            try:
                if x < y:
                    c = -1
                elif x > y:
                    c = 1
                else:
                    c = 0
            except TypeError:
                xs, ys = str(x), str(y)
                c = -1 if xs < ys else (1 if xs > ys else 0)
            if c:
                return c if asc else -c
        return 0
    return cmp


def _schema_of(attrs):
    return StructType([StructField(a.name, a.dtype, a.nullable) for a in attrs])


def _attrs_of(schema):
    return [_Attr(f.name, f.dataType, f.nullable) for f in schema.fields]


def _to_internal(v, t):
    if v is None:
        return None
    if isinstance(t, StructType):
        if isinstance(v, Row) and hasattr(v, "__fields__"):
            vals = [v[f.name] if f.name in v.__fields__ else None for f in t.fields]
        elif isinstance(v, dict):
            vals = [v.get(f.name) for f in t.fields]
        else:
            vals = list(v)
        return _create_row(t.names, [_to_internal(x, f.dataType) for x, f in zip(vals, t.fields)])
    if isinstance(t, ArrayType):
        return [_to_internal(x, t.elementType) for x in v]
    if isinstance(t, MapType):
        return dict((k, _to_internal(x, t.valueType)) for k, x in v.items())
    if isinstance(v, tuple) and not isinstance(v, Row):
        return list(v)
    return v


# ======================================================================
# DataFrame
# ======================================================================

class DataFrame(object):
    def __init__(self, session, attrs, rows, plan=None, nparts=None):
        self._session = session
        self.sparkSession = session
        self._attrs = list(attrs)
        self._rows = list(rows)
        self._plan = plan or ["Scan ExistingRDD[%s]" % ",".join(a.name for a in attrs)]
        self._nparts = nparts if nparts is not None else _bi.max(1, _bi.min(len(self._rows), session.sparkContext.defaultParallelism) if self._rows else 1)
        self.is_cached = False

    def _new(self, attrs, rows, op, nparts=None):
        return DataFrame(self._session, attrs, rows, [op] + self._plan, self._nparts if nparts is None else nparts)

    # ---- metadata ----
    @property
    def columns(self):
        return [a.name for a in self._attrs]

    @property
    def dtypes(self):
        return [(a.name, a.dtype.simpleString()) for a in self._attrs]

    @property
    def schema(self):
        return _schema_of(self._attrs)

    def printSchema(self, level=None):
        print(self.schema.treeString())

    def __repr__(self):
        return "DataFrame[%s]" % ", ".join("%s: %s" % (a.name, a.dtype.simpleString()) for a in self._attrs)

    @property
    def rdd(self):
        rows = self.collect()
        return RDD._from_list(self._session.sparkContext, rows, self._nparts)

    @property
    def na(self):
        return DataFrameNaFunctions(self)

    @property
    def write(self):
        return DataFrameWriter(self)

    @property
    def stat(self):
        return self

    def __getattr__(self, name):
        if name.startswith("_"):
            raise AttributeError(name)
        for a in self._attrs:
            if a.name == name:
                return Column(ColRef(a.name, a.id, a.qual))
        raise AttributeError("'DataFrame' object has no attribute '%s'" % name)

    def __getitem__(self, item):
        if isinstance(item, str):
            if item == "*":
                return Column(Star())
            ctx = _Ctx(self._attrs)
            i = ctx.resolve(item)
            a = self._attrs[i]
            return Column(ColRef(a.name, a.id, a.qual))
        if isinstance(item, Column):
            return self.filter(item)
        if isinstance(item, (list, tuple)):
            return self.select(*item)
        if isinstance(item, int):
            a = self._attrs[item]
            return Column(ColRef(a.name, a.id, a.qual))
        raise PySparkTypeError("[NOT_COLUMN_OR_INT_OR_LIST_OR_STR_OR_TUPLE] unexpected item type: %s" % type(item))

    def __iter__(self):
        raise PySparkTypeError("'DataFrame' object is not iterable. Use .collect() to bring the rows to the driver first.")

    # ---- actions ----
    def collect(self):
        names = self.columns
        return [_create_row(names, r) for r in self._rows]

    def count(self):
        return len(self._rows)

    def take(self, num):
        return self.collect()[:num]

    def head(self, n=None):
        if n is None:
            rs = self.take(1)
            return rs[0] if rs else None
        return self.take(n)

    def first(self):
        return self.head()

    def tail(self, num):
        return self.collect()[-num:] if num else []

    def isEmpty(self):
        return len(self._rows) == 0

    def toLocalIterator(self, prefetchPartitions=False):
        return iter(self.collect())

    def foreach(self, f):
        for r in self.collect():
            f(r)

    def toPandas(self):
        try:
            import pandas as pd
        except ImportError:
            raise RuntimeError("pandas is not available in this simulator")
        return pd.DataFrame.from_records([tuple(r) for r in self._rows], columns=self.columns)

    def show(self, n=20, truncate=True, vertical=False):
        if isinstance(truncate, bool):
            truncate = 20 if truncate else 0
        print(self._show_string(n, truncate, vertical))

    def _show_string(self, n=20, truncate=20, vertical=False):
        n = _bi.max(0, n)
        rows = self._rows[:n]
        has_more = len(self._rows) > n

        def tr(s):
            if truncate > 0 and len(s) > truncate:
                return s[:truncate] if truncate < 4 else s[:truncate - 3] + "..."
            return s
        header = [tr(a.name) for a in self._attrs]
        body = [[tr(_cell(v, a.dtype)) for v, a in zip(r, self._attrs)] for r in rows]
        out = []
        if vertical:
            fw = _bi.max([len(h) for h in header] + [0])
            dw = _bi.max([len(c) for r in body for c in r] + [0])
            for i, r in enumerate(body):
                out.append(("-RECORD %d" % i).ljust(fw + dw + 5, "-"))
                for h, c in zip(header, r):
                    out.append(" %s | %s " % (h.ljust(fw), c.ljust(dw)))
            if not body:
                out.append("(0 rows)")
            s = "\n".join(out) + "\n"
            if has_more:
                s += "only showing top %d %s\n" % (n, "row" if n == 1 else "rows")
            return s
        widths = [3] * len(header)
        for r in [header] + body:
            for i, c in enumerate(r):
                widths[i] = _bi.max(widths[i], len(c))
        sep = "+" + "+".join("-" * w for w in widths) + "+"

        def line(r):
            if truncate > 0:
                return "|" + "|".join(c.rjust(w) for c, w in zip(r, widths)) + "|"
            return "|" + "|".join(c.ljust(w) for c, w in zip(r, widths)) + "|"
        out.append(sep)
        out.append(line(header))
        out.append(sep)
        for r in body:
            out.append(line(r))
        out.append(sep)
        s = "\n".join(out) + "\n"
        if has_more:
            s += "only showing top %d %s\n" % (n, "row" if n == 1 else "rows")
        return s

    # ---- lazy no-ops ----
    def cache(self):
        self.is_cached = True
        return self

    def persist(self, storageLevel=None):
        self.is_cached = True
        return self

    def unpersist(self, blocking=False):
        self.is_cached = False
        return self

    def checkpoint(self, eager=True):
        return self

    def localCheckpoint(self, eager=True):
        return self

    def hint(self, name, *params):
        return self

    def repartition(self, numPartitions, *cols):
        if not isinstance(numPartitions, int):
            numPartitions = self._session.conf._shuffle()
        return self._new(self._attrs, self._rows, "Exchange RoundRobinPartitioning(%d)" % numPartitions, numPartitions)

    def coalesce(self, numPartitions):
        return self._new(self._attrs, self._rows, "Coalesce %d" % numPartitions, _bi.min(self._nparts, numPartitions))

    def explain(self, extended=None, mode=None):
        lines = ["== Physical Plan =="]
        for i, op in enumerate(self._plan):
            if i == 0:
                lines.append("*(1) " + op)
            else:
                lines.append("   " * (i - 1) + "+- *(1) " + op)
        print("\n".join(lines) + "\n")

    def alias(self, alias):
        return DataFrame(self._session, [a.copy(qual=alias) for a in self._attrs], self._rows,
                         ["SubqueryAlias " + alias] + self._plan, self._nparts)

    def createOrReplaceTempView(self, name):
        self._session._views[name.lower()] = self

    def createTempView(self, name):
        if name.lower() in self._session._views:
            raise AnalysisException("[TEMP_TABLE_OR_VIEW_ALREADY_EXISTS] Cannot create the temporary view %s because it already exists." % _bt(name))
        self._session._views[name.lower()] = self

    registerTempTable = createOrReplaceTempView

    def createOrReplaceGlobalTempView(self, name):
        self._session._views["global_temp." + name.lower()] = self

    def transform(self, func, *args, **kwargs):
        return func(self, *args, **kwargs)

    def toDF(self, *cols):
        cols = _flat(cols)
        if len(cols) != len(self._attrs):
            raise PySparkValueError("[LENGTH_SHOULD_BE_THE_SAME] Number of column names (%d) and columns (%d) should be the same." % (len(cols), len(self._attrs)))
        return self._new([_Attr(n, a.dtype, a.nullable) for n, a in zip(cols, self._attrs)], self._rows, "Project")

    # ---- projection ----
    def _expand(self, exprs):
        out = []
        for e in exprs:
            if isinstance(e, Star):
                out += e.expand(self._attrs)
            else:
                out.append(e)
        return out

    def _project(self, exprs, op="Project"):
        exprs = self._expand(exprs)
        agg = _bi.any(e.has_agg() for e in exprs)
        if agg:
            ctx = _Ctx(self._attrs, self._rows, True)
            bs = [e.bind(ctx) for e in exprs]
            rows = [tuple(b.fn(self._rows) for b in bs)]
            attrs = [_Attr(b.name, b.dtype, b.nullable) for b in bs]
            return self._new(attrs, rows, "HashAggregate(functions=[%s])" % ", ".join(b.name for b in bs), 1)
        ctx = _Ctx(self._attrs, self._rows)
        gens = [i for i, e in enumerate(exprs) if isinstance(e, Explode) or (isinstance(e, Alias) and isinstance(e.kids[0], Explode))]
        bs = [e.bind(ctx) for e in exprs]
        rows = []
        if gens:
            gi = gens[0]
            gex = exprs[gi] if isinstance(exprs[gi], Explode) else exprs[gi].kids[0]
            for i, r in enumerate(self._rows):
                ctx.i = i
                vals = [b.fn(r) for b in bs]
                items = vals[gi]
                if isinstance(items, dict):
                    items = list(items.values())
                if not items:
                    if gex.outer:
                        vals[gi] = None
                        rows.append(tuple(vals))
                    continue
                for it in items:
                    vals[gi] = it
                    rows.append(tuple(vals))
        else:
            for i, r in enumerate(self._rows):
                ctx.i = i
                rows.append(tuple(b.fn(r) for b in bs))
        attrs = [_Attr(b.name, b.dtype, b.nullable, b.attr, b.qual) if b.attr is not None else _Attr(b.name, b.dtype, b.nullable)
                 for b in bs]
        return self._new(attrs, rows, "%s [%s]" % (op, ", ".join(b.name for b in bs)))

    def select(self, *cols):
        return self._project([_c(c) for c in _flat(cols)])

    def selectExpr(self, *expr):
        return self._project([_parse_expr(e, self._session, allow_alias=True) for e in _flat(expr)])

    def withColumn(self, colName, col):
        if not isinstance(col, Column):
            raise PySparkTypeError("[NOT_COLUMN] Argument \x60col\x60 should be a Column, got %s." % type(col).__name__)
        return self.withColumns({colName: col})

    def withColumns(self, *colsMap):
        cmap = colsMap[0]
        exprs = []
        done = set()
        for a in self._attrs:
            hit = None
            for k in cmap:
                if k.lower() == a.name.lower():
                    hit = k
            if hit is not None:
                exprs.append(Alias(cmap[hit]._expr, hit))
                done.add(hit)
            else:
                exprs.append(ColRef(a.name, a.id, a.qual))
        for k, v in cmap.items():
            if k not in done:
                exprs.append(Alias(v._expr, k))
        return self._project(exprs)

    def withColumnRenamed(self, existing, new):
        attrs = [a.copy(name=new) if a.name.lower() == existing.lower() else a for a in self._attrs]
        return self._new(attrs, self._rows, "Project [%s]" % ", ".join(a.name for a in attrs))

    def withColumnsRenamed(self, colsMap):
        df = self
        for k, v in colsMap.items():
            df = df.withColumnRenamed(k, v)
        return df

    def drop(self, *cols):
        ids = set()
        names = set()
        for c in cols:
            if isinstance(c, str):
                names.add(c.lower())
            elif isinstance(c, Column) and isinstance(c._expr, ColRef):
                e = c._expr
                try:
                    i = _Ctx(self._attrs).resolve(e.name, e.attr_id, e.qual)
                    ids.add(self._attrs[i].id)
                except AnalysisException:
                    pass
            else:
                raise PySparkTypeError("[NOT_COLUMN_OR_STR] Argument \x60col\x60 should be a Column or str, got %s." % type(c).__name__)
        keep = [i for i, a in enumerate(self._attrs) if a.name.lower() not in names and a.id not in ids]
        attrs = [self._attrs[i] for i in keep]
        rows = [tuple(r[i] for i in keep) for r in self._rows]
        return self._new(attrs, rows, "Project [%s]" % ", ".join(a.name for a in attrs))

    # ---- filtering ----
    def filter(self, condition):
        if isinstance(condition, str):
            e = _parse_expr(condition, self._session)
        elif isinstance(condition, Column):
            e = condition._expr
        else:
            raise PySparkTypeError("[NOT_COLUMN_OR_STR] Argument \x60condition\x60 should be a Column or str, got %s." % type(condition).__name__)
        ctx = _Ctx(self._attrs, self._rows)
        b = e.bind(ctx)
        if not isinstance(b.dtype, (BooleanType, NullType)):
            raise AnalysisException("[DATATYPE_MISMATCH.FILTER_NOT_BOOLEAN] Cannot resolve \"%s\" due to data type mismatch: "
                                    "Filter expression \"%s\" of type \"%s\" is not a boolean." % (b.name, b.name, _type_sql(b.dtype)))
        rows = []
        for i, r in enumerate(self._rows):
            ctx.i = i
            if b.fn(r) is True:
                rows.append(r)
        return self._new(self._attrs, rows, "Filter %s" % b.name)

    where = filter

    def distinct(self):
        seen, rows = set(), []
        for r in self._rows:
            k = _hkey(r)
            if k not in seen:
                seen.add(k)
                rows.append(r)
        return self._new(self._attrs, rows, "HashAggregate(keys=[%s])" % ", ".join(self.columns))

    def dropDuplicates(self, subset=None):
        if subset is None:
            return self.distinct()
        if isinstance(subset, str):
            subset = [subset]
        ctx = _Ctx(self._attrs)
        idx = [ctx.resolve(c) for c in subset]
        seen, rows = set(), []
        for r in self._rows:
            k = _hkey(tuple(r[i] for i in idx))
            if k not in seen:
                seen.add(k)
                rows.append(r)
        return self._new(self._attrs, rows, "Deduplicate [%s]" % ", ".join(subset))

    drop_duplicates = dropDuplicates

    def limit(self, num):
        return self._new(self._attrs, self._rows[:num], "CollectLimit %d" % num)

    def offset(self, num):
        return self._new(self._attrs, self._rows[num:], "Offset %d" % num)

    def sample(self, withReplacement=None, fraction=None, seed=None):
        if isinstance(withReplacement, float):
            fraction = withReplacement
        import random
        rnd = random.Random(seed)
        return self._new(self._attrs, [r for r in self._rows if rnd.random() < fraction], "Sample")

    # ---- sorting ----
    def orderBy(self, *cols, **kwargs):
        orders = [_sort_expr(c) for c in _flat(cols)]
        asc = kwargs.get("ascending")
        if asc is not None:
            if isinstance(asc, (bool, int)):
                asc = [bool(asc)] * len(orders)
            orders = [SortOrder(o.kids[0], bool(a)) for o, a in zip(orders, asc)]
        ctx = _Ctx(self._attrs, self._rows)
        okeys = []
        for o in orders:
            b = o.kids[0].bind(ctx)
            okeys.append((b.fn, o.asc, o.nulls_first))
        rows = sorted(self._rows, key=_ft.cmp_to_key(_row_cmp(okeys)))
        return self._new(self._attrs, rows, "Sort [%s]" % ", ".join(o.repr() for o in orders))

    sort = orderBy

    def sortWithinPartitions(self, *cols, **kwargs):
        return self.orderBy(*cols, **kwargs)

    # ---- aggregation ----
    def groupBy(self, *cols):
        return GroupedData(self, [_c(c) for c in _flat(cols)])

    groupby = groupBy

    def agg(self, *exprs):
        return self.groupBy().agg(*exprs)

    def describe(self, *cols):
        cols = _flat(cols) or [a.name for a in self._attrs if _is_num_t(a.dtype) or isinstance(a.dtype, StringType)]
        ctx = _Ctx(self._attrs)
        stats = ["count", "mean", "stddev", "min", "max"]
        out = []
        for s in stats:
            row = [s]
            for c in cols:
                i = ctx.resolve(c)
                t = self._attrs[i].dtype
                vals = [r[i] for r in self._rows if r[i] is not None]
                if s == "count":
                    row.append(str(len(vals)))
                elif s in ("mean", "stddev"):
                    if not _is_num_t(t) or not vals:
                        row.append(None)
                    else:
                        m = float(_bi.sum(vals)) / len(vals)
                        if s == "mean":
                            row.append(_jdouble(m))
                        else:
                            row.append(_jdouble(_math.sqrt(_bi.sum((v - m) ** 2 for v in vals) / (len(vals) - 1))) if len(vals) > 1 else None)
                else:
                    row.append(_to_str((_bi.min if s == "min" else _bi.max)(vals)) if vals else None)
            out.append(tuple(row))
        attrs = [_Attr("summary", StringType())] + [_Attr(c, StringType()) for c in cols]
        return self._new(attrs, out, "Describe")

    # ---- joins ----
    def join(self, other, on=None, how=None):
        how = (how or "inner").lower().replace("_", "")
        kinds = {"inner": "inner", "cross": "cross", "outer": "full", "full": "full", "fullouter": "full",
                 "left": "left", "leftouter": "left", "right": "right", "rightouter": "right",
                 "semi": "semi", "leftsemi": "semi", "anti": "anti", "leftanti": "anti"}
        if how not in kinds:
            raise PySparkValueError("[UNSUPPORTED_JOIN_TYPE] Unsupported join type: '%s'. Supported join types include: "
                                    "'inner', 'outer', 'full', 'fullouter', 'full_outer', 'leftouter', 'left', 'left_outer', "
                                    "'rightouter', 'right', 'right_outer', 'leftsemi', 'left_semi', 'semi', 'leftanti', "
                                    "'left_anti', 'anti', 'cross'." % how)
        kind = kinds[how]
        if isinstance(on, str):
            on = [on]
        if isinstance(on, (list, tuple)) and on and _bi.all(isinstance(x, str) for x in on):
            return self._using_join(other, list(on), kind)
        cond = None
        if isinstance(on, Column):
            cond = on._expr
        elif isinstance(on, (list, tuple)) and on:
            cond = on[0]._expr
            for c in on[1:]:
                cond = BinOp("and", cond, c._expr)
        return self._cond_join(other, cond, kind)

    def crossJoin(self, other):
        return self._cond_join(other, None, "cross")

    def _cond_join(self, other, cond, kind):
        la, ra = self._attrs, other._attrs
        if _bi.any(a.id == b.id for a in la for b in ra) and cond is not None:
            # self-join: give the right side fresh ids so references stay unique
            pass
        attrs = la + ra
        ctx = _Ctx(attrs, None)
        f = cond.bind(ctx).fn if cond is not None else (lambda r: True)
        nl, nr = len(la), len(ra)
        out = []
        matched_r = set()
        for l in self._rows:
            hit = False
            for j, r in enumerate(other._rows):
                if f(l + r) is True:
                    hit = True
                    matched_r.add(j)
                    if kind in ("inner", "cross", "left", "right", "full"):
                        out.append(l + r)
                    if kind in ("semi", "anti"):
                        break
            if kind == "semi" and hit:
                out.append(l)
            elif kind == "anti" and not hit:
                out.append(l)
            elif kind in ("left", "full") and not hit:
                out.append(l + (None,) * nr)
        if kind in ("right", "full"):
            if kind == "right":
                out = []
                for j, r in enumerate(other._rows):
                    hit = False
                    for l in self._rows:
                        if f(l + r) is True:
                            out.append(l + r)
                            hit = True
                    if not hit:
                        out.append((None,) * nl + r)
            else:
                for j, r in enumerate(other._rows):
                    if j not in matched_r:
                        out.append((None,) * nl + r)
        if kind in ("semi", "anti"):
            return self._new(la, out, "BroadcastHashJoin LeftSemi" if kind == "semi" else "BroadcastHashJoin LeftAnti")
        ln = kind in ("right", "full")
        rn = kind in ("left", "full")
        attrs = [a.copy(nullable=a.nullable or ln) for a in la] + [a.copy(nullable=a.nullable or rn) for a in ra]
        return DataFrame(self._session, attrs, out, ["SortMergeJoin %s" % kind.capitalize()] + self._plan,
                         _bi.max(self._nparts, other._nparts))

    def _using_join(self, other, keys, kind):
        lc, rc = _Ctx(self._attrs), _Ctx(other._attrs)
        li = [lc.resolve(k) for k in keys]
        ri = [rc.resolve(k) for k in keys]
        lrest = [i for i in range(len(self._attrs)) if i not in li]
        rrest = [i for i in range(len(other._attrs)) if i not in ri]

        def lk(r):
            return tuple(r[i] for i in li)

        def rk(r):
            return tuple(r[i] for i in ri)
        lconv = []
        for a, b in zip(li, ri):
            ta, tb = self._attrs[a].dtype, other._attrs[b].dtype
            lconv.append(_coerce_cmp(ta, tb))

        def eq(l, r):
            for (fa, fb), x, y in zip(lconv, lk(l), rk(r)):
                if x is None or y is None:
                    return False
                if fa(x) != fb(y):
                    return False
            return True
        out = []
        matched_r = set()
        nl, nr = len(self._attrs), len(other._attrs)
        if kind == "right":
            for r in other._rows:
                hit = False
                for l in self._rows:
                    if eq(l, r):
                        hit = True
                        out.append(rk(r) + tuple(l[i] for i in lrest) + tuple(r[i] for i in rrest))
                if not hit:
                    out.append(rk(r) + (None,) * len(lrest) + tuple(r[i] for i in rrest))
        else:
            for l in self._rows:
                hit = False
                for j, r in enumerate(other._rows):
                    if eq(l, r):
                        hit = True
                        matched_r.add(j)
                        if kind in ("semi", "anti"):
                            break
                        out.append(lk(l) + tuple(l[i] for i in lrest) + tuple(r[i] for i in rrest))
                if kind == "semi" and hit:
                    out.append(l)
                elif kind == "anti" and not hit:
                    out.append(l)
                elif kind in ("left", "full") and not hit:
                    out.append(lk(l) + tuple(l[i] for i in lrest) + (None,) * len(rrest))
            if kind == "full":
                for j, r in enumerate(other._rows):
                    if j not in matched_r:
                        out.append(rk(r) + (None,) * len(lrest) + tuple(r[i] for i in rrest))
        if kind in ("semi", "anti"):
            return self._new(self._attrs, out, "BroadcastHashJoin [%s] Left%s" % (", ".join(keys), kind.capitalize()))
        ln = kind in ("right", "full")
        rn = kind in ("left", "full")
        kattrs = []
        for a, b in zip(li, ri):
            A, Bt = self._attrs[a], other._attrs[b]
            if kind == "right":
                kattrs.append(Bt.copy())
            elif kind == "full":
                kattrs.append(_Attr(A.name, _wider(A.dtype, Bt.dtype), A.nullable or Bt.nullable))
            else:
                kattrs.append(A.copy())
        attrs = kattrs + [self._attrs[i].copy(nullable=self._attrs[i].nullable or ln) for i in lrest] + \
            [other._attrs[i].copy(nullable=other._attrs[i].nullable or rn) for i in rrest]
        return DataFrame(self._session, attrs, out,
                         ["SortMergeJoin [%s] %s" % (", ".join(keys), kind.capitalize())] + self._plan,
                         _bi.max(self._nparts, other._nparts))

    # ---- set ops ----
    def union(self, other):
        if len(self._attrs) != len(other._attrs):
            raise AnalysisException("[NUM_COLUMNS_MISMATCH] UNION can only be performed on inputs with the same number of columns, "
                                    "but the first input has %d columns and the second input has %d columns." % (len(self._attrs), len(other._attrs)))
        attrs = []
        for a, b in zip(self._attrs, other._attrs):
            attrs.append(a.copy(dtype=_wider(a.dtype, b.dtype), nullable=a.nullable or b.nullable))
        rows = []
        for src, sattrs in ((self._rows, self._attrs), (other._rows, other._attrs)):
            for r in src:
                rows.append(tuple(v if sa.dtype == a.dtype else _cast(v, sa.dtype, a.dtype) for v, sa, a in zip(r, sattrs, attrs)))
        return DataFrame(self._session, attrs, rows, ["Union"] + self._plan, self._nparts + other._nparts)

    unionAll = union

    def unionByName(self, other, allowMissingColumns=False):
        names = [a.name for a in self._attrs]
        lowers = [n.lower() for n in names]
        extra = [a for a in other._attrs if a.name.lower() not in lowers]
        if not allowMissingColumns:
            if extra or len(other._attrs) != len(self._attrs):
                missing = [n for n in names if n.lower() not in [a.name.lower() for a in other._attrs]]
                raise AnalysisException("[NUM_COLUMNS_MISMATCH] UNION can only be performed on inputs with the same number of columns, "
                                        "but the first input has %d columns and the second input has %d columns." % (len(self._attrs), len(other._attrs))
                                        if len(other._attrs) != len(self._attrs) else
                                        "[UNRESOLVED_COLUMN.WITH_SUGGESTION] A column or function parameter with name %s cannot be resolved." % _bt(missing[0] if missing else extra[0].name))
        left = self
        if extra:
            left = self.select([Column(ColRef(a.name, a.id)) for a in self._attrs] + [Column(Alias(Lit(None), a.name)) for a in extra])
        octx = _Ctx(other._attrs)
        sel = []
        for a in left._attrs:
            try:
                i = octx.resolve(a.name)
                sel.append(Column(ColRef(other._attrs[i].name, other._attrs[i].id)))
            except AnalysisException:
                sel.append(Column(Alias(Lit(None), a.name)))
        return left.union(other.select(sel))

    def intersect(self, other):
        keys = set(_hkey(r) for r in other._rows)
        seen, rows = set(), []
        for r in self._rows:
            k = _hkey(r)
            if k in keys and k not in seen:
                seen.add(k)
                rows.append(r)
        return self._new(self._attrs, rows, "Intersect")

    def subtract(self, other):
        keys = set(_hkey(r) for r in other._rows)
        seen, rows = set(), []
        for r in self._rows:
            k = _hkey(r)
            if k not in keys and k not in seen:
                seen.add(k)
                rows.append(r)
        return self._new(self._attrs, rows, "Except")

    exceptAll = subtract

    # ---- missing data ----
    def fillna(self, value, subset=None):
        return self.na.fill(value, subset)

    def dropna(self, how="any", thresh=None, subset=None):
        return self.na.drop(how, thresh, subset)

    def replace(self, to_replace, value=None, subset=None):
        return self.na.replace(to_replace, value, subset)


class DataFrameNaFunctions(object):
    def __init__(self, df):
        self.df = df

    def fill(self, value, subset=None):
        df = self.df
        if isinstance(subset, str):
            subset = [subset]
        ctx = _Ctx(df._attrs)
        if isinstance(value, dict):
            plan = {}
            for k, v in value.items():
                plan[ctx.resolve(k)] = v
        else:
            if not isinstance(value, (bool, int, float, str)):
                raise PySparkTypeError("[NOT_BOOL_OR_DICT_OR_FLOAT_OR_INT_OR_STR] Argument \x60value\x60 should be a bool, dict, float, int or str, got %s." % type(value).__name__)
            cand = range(len(df._attrs)) if subset is None else [ctx.resolve(c) for c in subset]
            plan = {}
            for i in cand:
                t = df._attrs[i].dtype
                if isinstance(value, bool):
                    if isinstance(t, BooleanType):
                        plan[i] = value
                elif isinstance(value, (int, float)):
                    if _is_num_t(t):
                        plan[i] = value
                elif isinstance(value, str):
                    if isinstance(t, StringType):
                        plan[i] = value
        conv = {}
        for i, v in plan.items():
            t = df._attrs[i].dtype
            conv[i] = _cast(v, _lit_type(v), t) if not isinstance(t, StringType) or isinstance(v, str) else _to_str(v)
        rows = [tuple(conv[i] if (v is None or (isinstance(v, float) and v != v and i in conv)) and i in conv else v
                      for i, v in enumerate(r)) for r in df._rows]
        return df._new(df._attrs, rows, "Project [coalesce(...)]")

    def drop(self, how="any", thresh=None, subset=None):
        df = self.df
        if isinstance(subset, str):
            subset = [subset]
        ctx = _Ctx(df._attrs)
        idx = range(len(df._attrs)) if subset is None else [ctx.resolve(c) for c in subset]
        idx = list(idx)
        if thresh is None:
            thresh = len(idx) if how == "any" else 1
        rows = []
        for r in df._rows:
            nn = _bi.sum(1 for i in idx if r[i] is not None and not (isinstance(r[i], float) and r[i] != r[i]))
            if nn >= thresh:
                rows.append(r)
        return df._new(df._attrs, rows, "Filter AtLeastNNulls(n, %d)" % thresh)

    def replace(self, to_replace, value=None, subset=None):
        df = self.df
        if isinstance(to_replace, dict):
            mapping = to_replace
        elif isinstance(to_replace, (list, tuple)):
            vals = value if isinstance(value, (list, tuple)) else [value] * len(to_replace)
            mapping = dict(zip(to_replace, vals))
        else:
            mapping = {to_replace: value}
        if isinstance(subset, str):
            subset = [subset]
        ctx = _Ctx(df._attrs)
        idx = set(range(len(df._attrs)) if subset is None else [ctx.resolve(c) for c in subset])

        def rep(i, v):
            if i not in idx or v is None:
                return v
            for k, nv in mapping.items():
                if type(k) is type(v) or (isinstance(k, (int, float)) and isinstance(v, (int, float)) and not isinstance(v, bool)):
                    if k == v:
                        return nv
            return v
        rows = [tuple(rep(i, v) for i, v in enumerate(r)) for r in df._rows]
        return df._new(df._attrs, rows, "Project [replace]")


class GroupedData(object):
    def __init__(self, df, keys):
        self._df = df
        self._keys = keys

    def __repr__(self):
        return "GroupedData[grouping expressions: [%s], value: [%s], type: GroupBy]" % (
            ", ".join(k.repr() for k in self._keys), ", ".join("%s: %s" % (a.name, a.dtype.simpleString()) for a in self._df._attrs))

    def agg(self, *exprs):
        if len(exprs) == 1 and isinstance(exprs[0], dict):
            exprs = [_agg_by_name(v, k) for k, v in exprs[0].items()]
        else:
            exprs = [_c(e) if isinstance(e, Column) else _c(e) for e in exprs]
        if not exprs:
            raise PySparkValueError("[CANNOT_BE_EMPTY] At least one aggregate expression is required.")
        return self._aggregate(exprs)

    def _aggregate(self, exprs):
        df = self._df
        ctx = _Ctx(df._attrs, df._rows)
        keys = []
        for k in self._keys:
            if isinstance(k, Star):
                keys += k.expand(df._attrs)
            else:
                keys.append(k)
        kb = [k.bind(ctx) for k in keys]
        groups = {}
        order = []
        for r in df._rows:
            kv = tuple(b.fn(r) for b in kb)
            hk = _hkey(kv)
            if hk not in groups:
                groups[hk] = (kv, [])
                order.append(hk)
            groups[hk][1].append(r)
        if not keys and not order:
            groups[()] = ((), [])
            order.append(())
        gctx = _Ctx(df._attrs, df._rows, True)
        ab = [e.bind(gctx) for e in exprs]
        rows = []
        for hk in order:
            kv, grp = groups[hk]
            rows.append(tuple(kv) + tuple(b.fn(grp) for b in ab))
        attrs = [_Attr(b.name, b.dtype, b.nullable, b.attr, b.qual) if b.attr is not None else _Attr(b.name, b.dtype, b.nullable) for b in kb]
        attrs += [_Attr(b.name, b.dtype, b.nullable) for b in ab]
        return df._new(attrs, rows, "HashAggregate(keys=[%s], functions=[%s])" % (
            ", ".join(b.name for b in kb), ", ".join(b.name for b in ab)), df._session.conf._shuffle() if keys else 1)

    def count(self):
        return self._aggregate([Alias(_count_expr(Lit(1)), "count")])

    def _num_cols(self, cols, fn):
        df = self._df
        if not cols:
            keyn = set(k.name.lower() for k in self._keys if isinstance(k, ColRef))
            cols = [a.name for a in df._attrs if _is_num_t(a.dtype) and a.name.lower() not in keyn]
        else:
            ctx = _Ctx(df._attrs)
            for c in cols:
                t = df._attrs[ctx.resolve(c)].dtype
                if not _is_num_t(t):
                    raise AnalysisException("[UNSUPPORTED_DATA_TYPE] \"%s\" is not a numeric column. Aggregation function can only be applied on a numeric column." % c)
        return self._aggregate([_agg_by_name(fn, c) for c in cols])

    def sum(self, *cols): return self._num_cols(cols, "sum")
    def avg(self, *cols): return self._num_cols(cols, "avg")
    mean = avg
    def min(self, *cols): return self._num_cols(cols, "min")
    def max(self, *cols): return self._num_cols(cols, "max")

    def pivot(self, pivot_col, values=None):
        return _Pivot(self, pivot_col, values)


class _Pivot(object):
    def __init__(self, gd, col, values):
        self.gd, self.col, self.values = gd, col, values

    def _run(self, exprs):
        df = self.gd._df
        ctx = _Ctx(df._attrs)
        pi = ctx.resolve(self.col)
        values = self.values
        if values is None:
            values = sorted(set(r[pi] for r in df._rows if r[pi] is not None))
        outs = []
        for v in values:
            for e in exprs:
                cond = Func("eqp", [ColRef(df._attrs[pi].name, df._attrs[pi].id)], lambda x, v=v: x == v, BooleanType())
                ee = e.kids[0] if isinstance(e, Alias) else e
                fe = ee.transform(lambda n: n.with_kids([_null_unless(cond, k) for k in n.kids]) if isinstance(n, Agg) else None)
                nm = _to_str(v) if len(exprs) == 1 else "%s_%s" % (_to_str(v), e.alias if isinstance(e, Alias) else e.repr())
                outs.append(Alias(fe, nm))
        return self.gd._aggregate(outs)

    def agg(self, *exprs):
        return self._run([_c(e) for e in exprs])

    def sum(self, col): return self._run([_agg_by_name("sum", col)])
    def avg(self, col): return self._run([_agg_by_name("avg", col)])
    def count(self): return self._run([_count_expr(Lit(1))])
    def max(self, col): return self._run([_agg_by_name("max", col)])
    def min(self, col): return self._run([_agg_by_name("min", col)])


def _null_unless(cond, e):
    return CaseWhen([(cond, e)])


# ======================================================================
# aggregate builders (shared by functions and SQL)
# ======================================================================

def _nn(vals):
    return [v for v in vals if v is not None]


def _count_expr(e, distinct=False):
    if isinstance(e, Star):
        e = Lit(1)
    return Agg("count", [e], lambda vals: len([v for v in vals if v is not None and not (isinstance(v, tuple) and _bi.any(x is None for x in v))]),
               LongType(), distinct, nullable=False)


def _sum_type(kb):
    t = kb[0].dtype
    if _is_int_t(t):
        return LongType()
    if isinstance(t, DecimalType):
        return DecimalType(_bi.min(38, t.precision + 10), t.scale)
    if isinstance(t, (StringType, NullType)) or _is_num_t(t):
        return DoubleType()
    raise AnalysisException("[DATATYPE_MISMATCH.UNEXPECTED_INPUT_TYPE] Cannot resolve \"sum(%s)\" due to data type mismatch: "
                            "Parameter 1 requires the \"NUMERIC\" or \"ANSI INTERVAL\" type, however \"%s\" has the type \"%s\"." % (kb[0].name, kb[0].name, _type_sql(t)))


def _sum_impl_for(e):
    def impl(vals):
        vs = _nn(vals)
        if not vs:
            return None
        if _bi.all(isinstance(v, int) and not isinstance(v, bool) for v in vs):
            return _bi.sum(vs)
        if _bi.any(isinstance(v, str) for v in vs):
            vs = [_cast(v, StringType(), DoubleType()) for v in vs]
            vs = _nn(vs)
            if not vs:
                return None
        if _bi.any(isinstance(v, _Dec) for v in vs):
            return _bi.sum(vs, _Dec(0))
        return float(_math.fsum(vs)) if False else float(_ft.reduce(lambda a, b: a + b, [float(v) for v in vs]))
    return impl


def _avg_impl(vals):
    vs = _nn(vals)
    if vs and _bi.any(isinstance(v, str) for v in vs):
        vs = _nn([_cast(v, StringType(), DoubleType()) for v in vs])
    if not vs:
        return None
    if _bi.all(isinstance(v, int) for v in vs):
        return _bi.sum(vs) / float(len(vs))
    return _ft.reduce(lambda a, b: a + b, [float(v) for v in vs]) / len(vs)


def _avg_type(kb):
    t = kb[0].dtype
    if not (_is_num_t(t) or isinstance(t, (StringType, NullType))):
        raise AnalysisException("[DATATYPE_MISMATCH.UNEXPECTED_INPUT_TYPE] Cannot resolve \"avg(%s)\" due to data type mismatch: "
                                "Parameter 1 requires the \"NUMERIC\" or \"ANSI INTERVAL\" type, however \"%s\" has the type \"%s\"." % (kb[0].name, kb[0].name, _type_sql(t)))
    return DoubleType()


def _minmax(f):
    def impl(vals):
        vs = _nn(vals)
        return f(vs) if vs else None
    return impl


def _agg_by_name(fn, col):
    fn = fn.lower()
    e = _c(col) if not isinstance(col, Expr) else col
    if fn == "count":
        return _count_expr(e)
    if fn in ("avg", "mean"):
        return Agg("avg", [e], _avg_impl, _avg_type)
    if fn == "sum":
        return Agg("sum", [e], _sum_impl_for(e), _sum_type)
    if fn == "min":
        return Agg("min", [e], _minmax(_bi.min), lambda kb: kb[0].dtype)
    if fn == "max":
        return Agg("max", [e], _minmax(_bi.max), lambda kb: kb[0].dtype)
    if fn == "first":
        return Agg("first", [e], lambda vs: vs[0] if vs else None, lambda kb: kb[0].dtype)
    if fn == "last":
        return Agg("last", [e], lambda vs: vs[-1] if vs else None, lambda kb: kb[0].dtype)
    if fn == "collect_list":
        return Agg("collect_list", [e], _nn, lambda kb: ArrayType(kb[0].dtype, False), nullable=False)
    if fn == "collect_set":
        return Agg("collect_set", [e], _collect_set, lambda kb: ArrayType(kb[0].dtype, False), nullable=False)
    if fn in ("stddev", "std", "stddev_samp"):
        return Agg("stddev", [e], _stddev, DoubleType())
    raise AnalysisException("[UNRESOLVED_ROUTINE] Cannot resolve function %s." % _bt(fn))


def _collect_set(vals):
    seen, out = set(), []
    for v in vals:
        if v is None:
            continue
        k = _hkey(v)
        if k not in seen:
            seen.add(k)
            out.append(v)
    return out


def _stddev(vals):
    vs = [float(v) for v in vals if v is not None]
    if len(vs) < 2:
        return None if not vs else (None if len(vs) < 2 else 0.0)
    m = _bi.sum(vs) / len(vs)
    return _math.sqrt(_bi.sum((v - m) ** 2 for v in vs) / (len(vs) - 1))


# ======================================================================
# RDD
# ======================================================================

class ResultIterable(object):
    def __init__(self, data):
        self.data = data
        self.maxindex = len(data)

    def __iter__(self):
        return iter(self.data)

    def __len__(self):
        return len(self.data)

    def __repr__(self):
        return "<pyspark.resultiterable.ResultIterable object at 0x%x>" % id(self)


class RDD(object):
    def __init__(self, sc, parts):
        self.context = sc
        self._parts = parts

    @classmethod
    def _from_list(cls, sc, data, n):
        data = list(data)
        n = _bi.max(1, n)
        parts = [data[(i * len(data)) // n:((i + 1) * len(data)) // n] for i in range(n)]
        return cls(sc, parts)

    def _all(self):
        return [x for p in self._parts for x in p]

    def __repr__(self):
        return "PythonRDD[%d] at RDD at PythonRDD.scala:53" % (id(self) % 1000)

    def getNumPartitions(self):
        return len(self._parts)

    def glom(self):
        return RDD(self.context, [[list(p)] for p in self._parts])

    def map(self, f, preservesPartitioning=False):
        return RDD(self.context, [[f(x) for x in p] for p in self._parts])

    def flatMap(self, f, preservesPartitioning=False):
        return RDD(self.context, [[y for x in p for y in f(x)] for p in self._parts])

    def filter(self, f):
        return RDD(self.context, [[x for x in p if f(x)] for p in self._parts])

    def mapPartitions(self, f, preservesPartitioning=False):
        return RDD(self.context, [list(f(iter(p))) for p in self._parts])

    def mapPartitionsWithIndex(self, f, preservesPartitioning=False):
        return RDD(self.context, [list(f(i, iter(p))) for i, p in enumerate(self._parts)])

    def mapValues(self, f):
        return self.map(lambda kv: (kv[0], f(kv[1])))

    def flatMapValues(self, f):
        return self.flatMap(lambda kv: [(kv[0], v) for v in f(kv[1])])

    def keys(self):
        return self.map(lambda kv: kv[0])

    def values(self):
        return self.map(lambda kv: kv[1])

    def distinct(self, numPartitions=None):
        seen, out = set(), []
        for x in self._all():
            k = _hkey(x)
            if k not in seen:
                seen.add(k)
                out.append(x)
        return RDD._from_list(self.context, out, numPartitions or len(self._parts))

    def union(self, other):
        return RDD(self.context, self._parts + other._parts)

    def _shuffle(self, pairs, n):
        return RDD._from_list(self.context, pairs, n or len(self._parts))

    def reduceByKey(self, func, numPartitions=None, partitionFunc=None):
        acc, order = {}, []
        for k, v in self._all():
            hk = _hkey(k)
            if hk in acc:
                acc[hk] = (k, func(acc[hk][1], v))
            else:
                acc[hk] = (k, v)
                order.append(hk)
        return self._shuffle([acc[h] for h in order], numPartitions)

    def groupByKey(self, numPartitions=None, partitionFunc=None):
        acc, order = {}, []
        for k, v in self._all():
            hk = _hkey(k)
            if hk not in acc:
                acc[hk] = (k, [])
                order.append(hk)
            acc[hk][1].append(v)
        return self._shuffle([(acc[h][0], ResultIterable(acc[h][1])) for h in order], numPartitions)

    def groupBy(self, f, numPartitions=None):
        return self.map(lambda x: (f(x), x)).groupByKey(numPartitions)

    def aggregateByKey(self, zeroValue, seqFunc, combFunc, numPartitions=None):
        acc, order = {}, []
        for k, v in self._all():
            hk = _hkey(k)
            if hk not in acc:
                acc[hk] = (k, _copy.deepcopy(zeroValue))
                order.append(hk)
            acc[hk] = (k, seqFunc(acc[hk][1], v))
        return self._shuffle([acc[h] for h in order], numPartitions)

    def foldByKey(self, zeroValue, func, numPartitions=None):
        return self.aggregateByKey(zeroValue, func, func, numPartitions)

    def combineByKey(self, createCombiner, mergeValue, mergeCombiners, numPartitions=None):
        acc, order = {}, []
        for k, v in self._all():
            hk = _hkey(k)
            if hk not in acc:
                acc[hk] = (k, createCombiner(v))
                order.append(hk)
            else:
                acc[hk] = (k, mergeValue(acc[hk][1], v))
        return self._shuffle([acc[h] for h in order], numPartitions)

    def sortBy(self, keyfunc, ascending=True, numPartitions=None):
        return RDD._from_list(self.context, sorted(self._all(), key=keyfunc, reverse=not ascending), numPartitions or len(self._parts))

    def sortByKey(self, ascending=True, numPartitions=None, keyfunc=lambda x: x):
        return self.sortBy(lambda kv: keyfunc(kv[0]), ascending, numPartitions)

    def join(self, other, numPartitions=None):
        out = []
        for k, v in self._all():
            for k2, w in other._all():
                if k == k2:
                    out.append((k, (v, w)))
        return self._shuffle(out, numPartitions)

    def leftOuterJoin(self, other, numPartitions=None):
        out = []
        rights = other._all()
        for k, v in self._all():
            ws = [w for k2, w in rights if k2 == k]
            if ws:
                out += [(k, (v, w)) for w in ws]
            else:
                out.append((k, (v, None)))
        return self._shuffle(out, numPartitions)

    def repartition(self, numPartitions):
        return RDD._from_list(self.context, self._all(), numPartitions)

    def coalesce(self, numPartitions, shuffle=False):
        return RDD._from_list(self.context, self._all(), _bi.min(numPartitions, len(self._parts)))

    def zipWithIndex(self):
        return RDD._from_list(self.context, [(x, i) for i, x in enumerate(self._all())], len(self._parts))

    def cache(self):
        return self

    def persist(self, storageLevel=None):
        return self

    def unpersist(self, blocking=False):
        return self

    def setName(self, name):
        self.name = name
        return self

    # actions
    def collect(self):
        return self._all()

    def count(self):
        return len(self._all())

    def take(self, num):
        return self._all()[:num]

    def first(self):
        a = self._all()
        if not a:
            raise PySparkValueError("[RDD_IS_EMPTY] RDD is empty")
        return a[0]

    def isEmpty(self):
        return not self._all()

    def reduce(self, f):
        partials = []
        for p in self._parts:
            if p:
                partials.append(_ft.reduce(f, p))
        if not partials:
            raise PySparkValueError("Can not reduce() empty RDD")
        return _ft.reduce(f, partials)

    def fold(self, zeroValue, op):
        acc = zeroValue
        for p in self._parts:
            acc = op(acc, _ft.reduce(op, p, _copy.deepcopy(zeroValue)))
        return acc

    def aggregate(self, zeroValue, seqOp, combOp):
        acc = _copy.deepcopy(zeroValue)
        for p in self._parts:
            acc = combOp(acc, _ft.reduce(seqOp, p, _copy.deepcopy(zeroValue)))
        return acc

    def sum(self):
        return _bi.sum(self._all())

    def max(self, key=None):
        return _bi.max(self._all(), key=key) if key else _bi.max(self._all())

    def min(self, key=None):
        return _bi.min(self._all(), key=key) if key else _bi.min(self._all())

    def mean(self):
        a = self._all()
        return float(_bi.sum(a)) / len(a)

    def countByKey(self):
        import collections
        d = collections.defaultdict(int)
        for k, v in self._all():
            d[k] += 1
        return d

    def countByValue(self):
        import collections
        d = collections.defaultdict(int)
        for x in self._all():
            d[x] += 1
        return d

    def collectAsMap(self):
        return dict(self._all())

    def top(self, num, key=None):
        return sorted(self._all(), key=key, reverse=True)[:num]

    def takeOrdered(self, num, key=None):
        return sorted(self._all(), key=key)[:num]

    def foreach(self, f):
        for x in self._all():
            f(x)

    def toDF(self, schema=None, sampleRatio=None):
        return SparkSession._get().createDataFrame(self, schema)

    def saveAsTextFile(self, path):
        _os.makedirs(path)
        for i, p in enumerate(self._parts):
            with open(_os.path.join(path, "part-%05d" % i), "w") as f:
                for x in p:
                    f.write(str(x) + "\n")
        open(_os.path.join(path, "_SUCCESS"), "w").close()


# ======================================================================
# SparkContext / SparkSession
# ======================================================================

class SparkConf(object):
    def __init__(self, loadDefaults=True):
        self._conf = {}

    def set(self, key, value):
        self._conf[key] = str(value)
        return self

    def setAppName(self, value):
        return self.set("spark.app.name", value)

    def setMaster(self, value):
        return self.set("spark.master", value)

    def get(self, key, defaultValue=None):
        return self._conf.get(key, defaultValue)

    def getAll(self):
        return list(self._conf.items())


class StorageLevel(object):
    def __init__(self, useDisk, useMemory, useOffHeap, deserialized, replication=1):
        self.useDisk, self.useMemory, self.useOffHeap, self.deserialized, self.replication = useDisk, useMemory, useOffHeap, deserialized, replication

    def __repr__(self):
        return "StorageLevel(%s, %s, %s, %s, %s)" % (self.useDisk, self.useMemory, self.useOffHeap, self.deserialized, self.replication)


StorageLevel.DISK_ONLY = StorageLevel(True, False, False, False)
StorageLevel.MEMORY_ONLY = StorageLevel(False, True, False, False)
StorageLevel.MEMORY_AND_DISK = StorageLevel(True, True, False, False)
StorageLevel.MEMORY_AND_DISK_DESER = StorageLevel(True, True, False, True)


class SparkContext(object):
    _active = None

    def __init__(self, master=None, appName=None, conf=None, **kwargs):
        conf = conf or SparkConf()
        self.master = master or conf.get("spark.master") or "local[*]"
        self.appName = appName or conf.get("spark.app.name") or "pyspark-shell"
        self._conf = conf
        self.applicationId = "local-1700000000000"
        self.version = SPARK_VERSION
        self.startTime = 1700000000000
        self.uiWebUrl = "http://localhost:4040"
        self.sparkUser = lambda: "learner"
        m = _re.match(r"local\[(\d+|\*)\]", self.master)
        if self.master == "local":
            self.defaultParallelism = 1
        elif m and m.group(1) != "*":
            self.defaultParallelism = int(m.group(1))
        else:
            self.defaultParallelism = 4
        self.defaultMinPartitions = _bi.min(self.defaultParallelism, 2)
        SparkContext._active = self

    @classmethod
    def getOrCreate(cls, conf=None):
        return cls._active or cls(conf=conf)

    def getConf(self):
        return self._conf

    def setLogLevel(self, logLevel):
        pass

    def parallelize(self, c, numSlices=None):
        if isinstance(c, range):
            c = list(c)
        return RDD._from_list(self, list(c), numSlices or self.defaultParallelism)

    def range(self, start, end=None, step=1, numSlices=None):
        if end is None:
            start, end = 0, start
        return self.parallelize(range(start, end, step), numSlices)

    def emptyRDD(self):
        return RDD(self, [])

    def textFile(self, name, minPartitions=None, use_unicode=True):
        lines = []
        for p in _resolve_paths(name):
            with open(p, encoding="utf-8") as f:
                lines += f.read().splitlines()
        return RDD._from_list(self, lines, minPartitions or self.defaultMinPartitions)

    def wholeTextFiles(self, path, minPartitions=None, use_unicode=True):
        out = []
        for p in _resolve_paths(path):
            with open(p, encoding="utf-8") as f:
                out.append(("file:" + _os.path.abspath(p), f.read()))
        return RDD._from_list(self, out, minPartitions or self.defaultMinPartitions)

    def broadcast(self, value):
        return Broadcast(value)

    def accumulator(self, value):
        return Accumulator(value)

    def stop(self):
        SparkContext._active = None

    def __repr__(self):
        return "<SparkContext master=%s appName=%s>" % (self.master, self.appName)


class Broadcast(object):
    def __init__(self, value):
        self.value = value

    def unpersist(self, blocking=False):
        pass

    def destroy(self, blocking=False):
        pass


class Accumulator(object):
    def __init__(self, value):
        self.value = value

    def add(self, term):
        self.value += term

    def __iadd__(self, term):
        self.add(term)
        return self


class RuntimeConfig(object):
    def __init__(self, conf):
        self._conf = conf

    def set(self, key, value):
        self._conf[key] = str(value) if not isinstance(value, bool) else str(value).lower()

    def get(self, key, default=None):
        if key in self._conf:
            return self._conf[key]
        defaults = {"spark.sql.shuffle.partitions": "200", "spark.sql.adaptive.enabled": "true", "spark.app.name": None}
        return defaults.get(key, default)

    def unset(self, key):
        self._conf.pop(key, None)

    def getAll(self):
        return dict(self._conf)

    def _shuffle(self):
        return int(self.get("spark.sql.shuffle.partitions") or 200) if self.get("spark.sql.adaptive.enabled") == "false" else 1


class _Table(object):
    def __init__(self, name):
        self.name = name
        self.database = None
        self.catalog = None
        self.description = None
        self.tableType = "TEMPORARY"
        self.isTemporary = True

    def __repr__(self):
        return "Table(name='%s', catalog=None, namespace=[], description=None, tableType='TEMPORARY', isTemporary=True)" % self.name


class Catalog(object):
    def __init__(self, session):
        self._s = session

    def listTables(self, dbName=None, pattern=None):
        return [_Table(n) for n in sorted(self._s._views)]

    def tableExists(self, tableName, dbName=None):
        return tableName.lower() in self._s._views

    def dropTempView(self, viewName):
        return self._s._views.pop(viewName.lower(), None) is not None

    def cacheTable(self, tableName, storageLevel=None):
        pass

    def uncacheTable(self, tableName):
        pass

    def clearCache(self):
        pass

    def currentDatabase(self):
        return "default"


class UDFRegistration(object):
    def __init__(self, session):
        self._s = session

    def register(self, name, f, returnType=None):
        if isinstance(f, _UDF):
            u = f
        else:
            u = _UDF(f, returnType or StringType(), name)
        self._s._udfs[name.lower()] = u
        return u


class _UDF(object):
    def __init__(self, f, returnType, name=None):
        if isinstance(returnType, str):
            returnType = _parse_datatype_string(returnType)
        self.func = f
        self.returnType = returnType
        self._name = name or getattr(f, "__name__", "udf")

    def __call__(self, *cols):
        f, rt = self.func, self.returnType

        def impl(*vals):
            v = f(*vals)
            if v is None:
                return None
            if isinstance(rt, StringType) and not isinstance(v, str):
                return None
            if isinstance(rt, (LongType, IntegerType)) and (not isinstance(v, int) or isinstance(v, bool)):
                return None
            if isinstance(rt, (DoubleType, FloatType)) and not isinstance(v, float):
                return None
            return v
        return Column(Func(self._name, [_c(c) for c in cols], impl, rt, null_safe=False, nullable=True))


class _ClassProperty(object):
    def __init__(self, f):
        self.f = f

    def __get__(self, obj, owner):
        return self.f(owner)


class Builder(object):
    def __init__(self):
        self._options = {}

    def appName(self, name):
        return self.config("spark.app.name", name)

    def master(self, master):
        return self.config("spark.master", master)

    def config(self, key=None, value=None, conf=None, map=None):
        if conf is not None:
            for k, v in conf.getAll():
                self._options[k] = v
        if map:
            self._options.update(map)
        if key is not None:
            self._options[key] = str(value) if not isinstance(value, bool) else str(value).lower()
        return self

    def enableHiveSupport(self):
        return self

    def remote(self, url):
        return self

    def getOrCreate(self):
        s = SparkSession._active
        if s is None:
            sc = SparkContext._active or SparkContext(self._options.get("spark.master"), self._options.get("spark.app.name"))
            s = SparkSession(sc)
        for k, v in self._options.items():
            s.conf._conf[k] = v
        return s

    create = getOrCreate


class SparkSession(object):
    _active = None

    def __init__(self, sparkContext, jsparkSession=None, options=None):
        self.sparkContext = sparkContext
        self._sc = sparkContext
        self.conf = RuntimeConfig({"spark.app.name": sparkContext.appName, "spark.master": sparkContext.master})
        self._views = {}
        self._udfs = {}
        self.catalog = Catalog(self)
        self.udf = UDFRegistration(self)
        SparkSession._active = self

    builder = _ClassProperty(lambda cls: Builder())

    @classmethod
    def _get(cls):
        return cls._active or Builder().getOrCreate()

    @classmethod
    def getActiveSession(cls):
        return cls._active

    @classmethod
    def active(cls):
        return cls._get()

    @property
    def version(self):
        return SPARK_VERSION

    @property
    def read(self):
        return DataFrameReader(self)

    def newSession(self):
        return self

    def stop(self):
        SparkSession._active = None
        self.sparkContext.stop()

    def __enter__(self):
        return self

    def __exit__(self, *a):
        self.stop()

    def __repr__(self):
        return "<pyspark.sql.session.SparkSession object>"

    def range(self, start, end=None, step=1, numPartitions=None):
        if end is None:
            start, end = 0, start
        rows = [(i,) for i in range(start, end, step)]
        return DataFrame(self, [_Attr("id", LongType(), False)], rows, ["Range (%d, %d, step=%d)" % (start, end, step)],
                         numPartitions or self.sparkContext.defaultParallelism)

    def table(self, tableName):
        df = self._views.get(tableName.lower())
        if df is None:
            raise AnalysisException("[TABLE_OR_VIEW_NOT_FOUND] The table or view %s cannot be found. Verify the spelling and "
                                    "correctness of the schema and catalog." % _bt(tableName))
        return df

    def sql(self, sqlQuery, args=None, **kwargs):
        if kwargs:
            sqlQuery = sqlQuery.format(**dict((k, v if not isinstance(v, DataFrame) else self._register_tmp(v)) for k, v in kwargs.items()))
        return _run_sql(self, sqlQuery)

    def _register_tmp(self, df):
        name = "__cq_tmp_%d" % _nid()
        self._views[name] = df
        return name

    def createDataFrame(self, data, schema=None, samplingRatio=None, verifySchema=True):
        if isinstance(data, DataFrame):
            raise PySparkTypeError("[INVALID_TYPE] Argument \x60data\x60 should not be a DataFrame.")
        if isinstance(data, RDD):
            data = data.collect()
        try:
            import pandas as _pd
            if isinstance(data, _pd.DataFrame):
                cols = [str(c) for c in data.columns]
                data = [tuple(None if (isinstance(v, float) and v != v) else (v.item() if hasattr(v, "item") else v) for v in r)
                        for r in data.itertuples(index=False)]
                if schema is None:
                    schema = cols
        except ImportError:
            pass
        data = list(data)
        if isinstance(schema, str):
            schema = _parse_datatype_string(schema)
        if isinstance(schema, DataType) and not isinstance(schema, StructType):
            schema = StructType([StructField("value", schema, True)])
            data = [(v,) for v in data]
        names = None
        if isinstance(schema, (list, tuple)):
            names = list(schema)
            schema = None
        if schema is None:
            st = None
            for row in data:
                rs = _infer_row_schema(row, names)
                st = rs if st is None else _merge_type(st, rs)
            if st is None:
                if names is None:
                    raise PySparkValueError("[CANNOT_INFER_EMPTY_SCHEMA] Can not infer schema from empty dataset.")
                raise PySparkValueError("[CANNOT_INFER_EMPTY_SCHEMA] Can not infer schema from empty dataset.")
            for f in st.fields:
                if _has_null_type(f.dataType):
                    raise PySparkValueError("[CANNOT_DETERMINE_TYPE] Some of types cannot be determined after inferring.")
            schema = st
            verify = False
        else:
            verify = verifySchema
        rows = []
        for row in data:
            vals = _row_values(row, schema)
            if verify:
                for v, f in zip(vals, schema.fields):
                    _verify(f.name, f.dataType, v, f.nullable)
            rows.append(tuple(_to_internal(v, f.dataType) for v, f in zip(vals, schema.fields)))
        return DataFrame(self, _attrs_of(schema), rows)


def _has_null_type(t):
    if isinstance(t, NullType):
        return True
    if isinstance(t, ArrayType):
        return _has_null_type(t.elementType)
    if isinstance(t, MapType):
        return _has_null_type(t.keyType) or _has_null_type(t.valueType)
    if isinstance(t, StructType):
        return _bi.any(_has_null_type(f.dataType) for f in t.fields)
    return False


def _infer_row_schema(row, names=None):
    if isinstance(row, dict):
        items = sorted(row.items())
    elif isinstance(row, Row) and hasattr(row, "__fields__"):
        items = list(zip(row.__fields__, tuple(row)))
    elif isinstance(row, (tuple, list)):
        if names is None:
            names = ["_%d" % i for i in range(1, len(row) + 1)]
        elif len(names) < len(row):
            names = list(names) + ["_%d" % i for i in range(len(names) + 1, len(row) + 1)]
        items = list(zip(names, row))
    else:
        raise PySparkTypeError("[CANNOT_INFER_SCHEMA_FOR_TYPE] Can not infer schema for type: \x60%s\x60." % type(row).__name__)
    fields = []
    for i, (k, v) in enumerate(items):
        if names is not None and not isinstance(row, (tuple, list)) or (names is not None and isinstance(row, Row) and hasattr(row, "__fields__")):
            k = names[i] if i < len(names) else k
        try:
            fields.append(StructField(k, _infer_type(v), True))
        except TypeError as e:
            raise PySparkTypeError("[CANNOT_INFER_TYPE_FOR_FIELD] Unable to infer the type of the field \x60%s\x60." % k)
    return StructType(fields)


def _row_values(row, schema):
    n = len(schema.fields)
    if isinstance(row, dict):
        return [row.get(f.name) for f in schema.fields]
    if isinstance(row, Row) and hasattr(row, "__fields__") and _bi.all(f.name in row.__fields__ for f in schema.fields):
        return [row[f.name] for f in schema.fields]
    if isinstance(row, (tuple, list)):
        if len(row) != n:
            raise PySparkValueError("[LENGTH_SHOULD_BE_THE_SAME] obj and fields should be of the same length, got %d and %d." % (len(row), n))
        return list(row)
    if n == 1:
        return [row]
    raise PySparkTypeError("[CANNOT_ACCEPT_OBJECT_IN_TYPE] \x60StructType\x60 can not accept object \x60%r\x60 in type \x60%s\x60." % (row, type(row).__name__))


# ======================================================================
# reading / writing files
# ======================================================================

def _resolve_paths(path):
    paths = path if isinstance(path, (list, tuple)) else [path]
    out = []
    for p in paths:
        if p.startswith("file://"):
            p = p[7:]
        elif p.startswith("file:"):
            p = p[5:]
        if any(ch in p for ch in "*?["):
            hits = sorted(_glob.glob(p))
            if not hits:
                raise AnalysisException("[PATH_NOT_FOUND] Path does not exist: file:%s." % _os.path.abspath(p))
            for h in hits:
                out += _resolve_paths(h)
            continue
        if _os.path.isdir(p):
            for name in sorted(_os.listdir(p)):
                if not name.startswith(("_", ".")):
                    full = _os.path.join(p, name)
                    if _os.path.isfile(full):
                        out.append(full)
        elif _os.path.isfile(p):
            out.append(p)
        else:
            raise AnalysisException("[PATH_NOT_FOUND] Path does not exist: file:%s." % _os.path.abspath(p))
    return out


def _opt_bool(v, default=False):
    if v is None:
        return default
    if isinstance(v, bool):
        return v
    return str(v).strip().lower() == "true"


_INT_RE = _re.compile(r"^[+-]?\d+$")
_DBL_RE = _re.compile(r"^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$|^(NaN|[+-]?Infinity)$")
_DATE_ONLY = _re.compile(r"^\d{4}-\d{2}-\d{2}$")
_TS_ONLY = _re.compile(r"^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}(:\d{2}(\.\d{1,9})?)?$")


def _csv_infer(v):
    if _INT_RE.match(v):
        n = int(v)
        if -2147483648 <= n <= 2147483647:
            return IntegerType()
        if -9223372036854775808 <= n <= 9223372036854775807:
            return LongType()
        return DecimalType(len(v.lstrip("+-")), 0)
    if _DBL_RE.match(v):
        return DoubleType()
    if v.lower() in ("true", "false"):
        return BooleanType()
    if _DATE_ONLY.match(v) and _parse_date(v):
        return DateType()
    if _TS_ONLY.match(v) and _parse_ts(v):
        return TimestampType()
    return StringType()


def _csv_merge(a, b):
    if a is None:
        return b
    if a == b:
        return a
    nums = (IntegerType, LongType, DoubleType, DecimalType)
    if isinstance(a, nums) and isinstance(b, nums):
        if isinstance(a, DoubleType) or isinstance(b, DoubleType):
            return DoubleType()
        if isinstance(a, DecimalType) or isinstance(b, DecimalType):
            return DoubleType()
        return LongType()
    if {type(a), type(b)} == {DateType, TimestampType}:
        return TimestampType()
    return StringType()


class DataFrameReader(object):
    def __init__(self, session):
        self._s = session
        self._opts = {}
        self._fmt = "parquet"
        self._schema = None

    def format(self, source):
        self._fmt = source.lower()
        return self

    def option(self, key, value):
        self._opts[key.lower()] = value
        return self

    def options(self, **options):
        for k, v in options.items():
            self.option(k, v)
        return self

    def schema(self, schema):
        self._schema = _parse_datatype_string(schema) if isinstance(schema, str) else schema
        return self

    def load(self, path=None, format=None, schema=None, **options):
        if format:
            self.format(format)
        if schema is not None:
            self.schema(schema)
        self.options(**options)
        if self._fmt == "csv":
            return self.csv(path)
        if self._fmt == "json":
            return self.json(path)
        if self._fmt == "text":
            return self.text(path)
        raise AnalysisException("[UNSUPPORTED_DATASOURCE] The built-in simulator can read csv, json and text files, not %s." % self._fmt)

    def table(self, tableName):
        return self._s.table(tableName)

    def text(self, paths, wholetext=False, lineSep=None, **kw):
        lines = []
        for p in _resolve_paths(paths):
            with open(p, encoding="utf-8") as f:
                if wholetext:
                    lines.append(f.read())
                else:
                    lines += f.read().splitlines()
        return DataFrame(self._s, [_Attr("value", StringType())], [(l,) for l in lines], ["FileScan text"])

    def parquet(self, *paths, **kw):
        raise AnalysisException("[UNSUPPORTED_DATASOURCE] Parquet files aren't available in the built-in simulator. Use csv or json.")

    orc = parquet

    def csv(self, path, schema=None, sep=None, header=None, inferSchema=None, nullValue=None, quote=None,
            escape=None, encoding=None, mode=None, dateFormat=None, **kw):
        for k, v in (("sep", sep), ("header", header), ("inferschema", inferSchema), ("nullvalue", nullValue),
                     ("quote", quote), ("escape", escape), ("mode", mode), ("dateformat", dateFormat)):
            if v is not None:
                self._opts[k] = v
        for k, v in kw.items():
            self._opts[k.lower()] = v
        if schema is not None:
            self.schema(schema)
        o = self._opts
        delim = o.get("sep", o.get("delimiter", ","))
        has_header = _opt_bool(o.get("header"))
        infer = _opt_bool(o.get("inferschema"))
        null_value = o.get("nullvalue", "")
        quotechar = o.get("quote", '"')
        records = []
        header_names = None
        for p in _resolve_paths(path):
            with open(p, encoding="utf-8", newline="") as f:
                text = f.read()
            reader = _csv.reader(_io.StringIO(text), delimiter=delim, quotechar=quotechar, escapechar=o.get("escape", "\\"))
            first = True
            for rec in reader:
                if not rec or (len(rec) == 1 and rec[0] == ""):
                    continue
                if first and has_header:
                    first = False
                    if header_names is None:
                        header_names = rec
                    continue
                first = False
                records.append(rec)
        width = len(header_names) if header_names else (_bi.max([len(r) for r in records]) if records else 0)
        names = header_names or ["_c%d" % i for i in range(width)]
        norm = []
        for rec in records:
            rec = list(rec[:width]) + [None] * (width - len(rec))
            norm.append([None if (v is None or v == null_value or v == "") else v for v in rec])
        if self._schema is not None:
            st = self._schema
            rows = [tuple(_cast(v, StringType(), f.dataType) for v, f in zip(r, st.fields)) for r in norm]
            return DataFrame(self._s, _attrs_of(st), rows, ["FileScan csv [%s]" % ",".join(st.names)])
        types = []
        for i in range(width):
            t = None
            if infer:
                for r in norm:
                    if r[i] is not None:
                        t = _csv_merge(t, _csv_infer(r[i]))
            types.append(t or StringType())
        rows = []
        for r in norm:
            out = []
            for v, t in zip(r, types):
                if v is None or isinstance(t, StringType):
                    out.append(v)
                elif isinstance(t, BooleanType):
                    out.append(v.lower() == "true")
                else:
                    out.append(_cast(v, StringType(), t))
            rows.append(tuple(out))
        attrs = [_Attr(n, t) for n, t in zip(names, types)]
        return DataFrame(self._s, attrs, rows, ["FileScan csv [%s]" % ",".join(names)])

    def json(self, path, schema=None, multiLine=None, **kw):
        if multiLine is not None:
            self._opts["multiline"] = multiLine
        for k, v in kw.items():
            self._opts[k.lower()] = v
        if schema is not None:
            self.schema(schema)
        objs = []
        for p in _resolve_paths(path):
            with open(p, encoding="utf-8") as f:
                text = f.read()
            if _opt_bool(self._opts.get("multiline")):
                data = _json.loads(text)
                objs += data if isinstance(data, list) else [data]
            else:
                for line in text.splitlines():
                    if line.strip():
                        objs.append(_json.loads(line))
        if self._schema is not None:
            st = self._schema
        else:
            st = StructType([])
            for o in objs:
                st = _json_merge(st, _json_type(o))
            st = _json_finish(st)
            if not st.fields:
                st = StructType([])
        rows = [tuple(_json_value(o.get(f.name) if isinstance(o, dict) else None, f.dataType) for f in st.fields) for o in objs]
        return DataFrame(self._s, _attrs_of(st), rows, ["FileScan json [%s]" % ",".join(st.names)])


def _json_type(v):
    if v is None:
        return NullType()
    if isinstance(v, bool):
        return BooleanType()
    if isinstance(v, int):
        return LongType()
    if isinstance(v, float):
        return DoubleType()
    if isinstance(v, str):
        return StringType()
    if isinstance(v, list):
        t = NullType()
        for x in v:
            t = _json_merge(t, _json_type(x))
        return ArrayType(t, True)
    if isinstance(v, dict):
        return StructType(sorted([StructField(k, _json_type(x), True) for k, x in v.items()], key=lambda f: f.name))
    return StringType()


def _json_merge(a, b):
    if isinstance(a, NullType):
        return b
    if isinstance(b, NullType):
        return a
    if isinstance(a, StructType) and isinstance(b, StructType):
        d = dict((f.name, f.dataType) for f in a.fields)
        for f in b.fields:
            d[f.name] = _json_merge(d[f.name], f.dataType) if f.name in d else f.dataType
        return StructType([StructField(k, d[k], True) for k in sorted(d)])
    if isinstance(a, ArrayType) and isinstance(b, ArrayType):
        return ArrayType(_json_merge(a.elementType, b.elementType), True)
    if a == b:
        return a
    if _is_num_t(a) and _is_num_t(b):
        return DoubleType()
    return StringType()


def _json_finish(t):
    if isinstance(t, NullType):
        return StringType()
    if isinstance(t, StructType):
        return StructType([StructField(f.name, _json_finish(f.dataType), True) for f in t.fields])
    if isinstance(t, ArrayType):
        return ArrayType(_json_finish(t.elementType), True)
    return t


def _json_value(v, t):
    if v is None:
        return None
    if isinstance(t, StructType):
        if not isinstance(v, dict):
            return None
        return _create_row(t.names, [_json_value(v.get(f.name), f.dataType) for f in t.fields])
    if isinstance(t, ArrayType):
        return [_json_value(x, t.elementType) for x in v] if isinstance(v, list) else None
    if isinstance(t, StringType):
        return v if isinstance(v, str) else _json.dumps(v, separators=(",", ":"))
    return _cast(v, _json_type(v), t)


class DataFrameWriter(object):
    def __init__(self, df):
        self._df = df
        self._mode = "errorifexists"
        self._opts = {}
        self._fmt = "parquet"
        self._partition = []

    def mode(self, saveMode):
        self._mode = (saveMode or "errorifexists").lower()
        return self

    def option(self, key, value):
        self._opts[key.lower()] = value
        return self

    def options(self, **options):
        for k, v in options.items():
            self.option(k, v)
        return self

    def format(self, source):
        self._fmt = source.lower()
        return self

    def partitionBy(self, *cols):
        self._partition = _flat(cols)
        return self

    def _prepare(self, path):
        if _os.path.exists(path):
            if self._mode in ("error", "errorifexists", "default"):
                raise AnalysisException("[PATH_ALREADY_EXISTS] Path file:%s already exists. Set mode as \"overwrite\" to overwrite the existing path." % _os.path.abspath(path))
            if self._mode == "ignore":
                return False
            if self._mode == "overwrite":
                if _os.path.isdir(path):
                    _shutil.rmtree(path)
                else:
                    _os.remove(path)
        _os.makedirs(path, exist_ok=True)
        return True

    def _part_name(self, path, ext):
        n = len([x for x in _os.listdir(path) if x.startswith("part-")])
        return _os.path.join(path, "part-%05d-cq.%s" % (n, ext))

    def csv(self, path, mode=None, header=None, sep=None, **kw):
        if mode:
            self.mode(mode)
        if header is not None:
            self._opts["header"] = header
        if sep is not None:
            self._opts["sep"] = sep
        if not self._prepare(path):
            return
        df = self._df
        buf = _io.StringIO()
        w = _csv.writer(buf, delimiter=self._opts.get("sep", ","), lineterminator="\n")
        if _opt_bool(self._opts.get("header")):
            w.writerow(df.columns)
        for r in df._rows:
            w.writerow(["" if v is None else _to_str(v, a.dtype) for v, a in zip(r, df._attrs)])
        if df._rows or _opt_bool(self._opts.get("header")):
            with open(self._part_name(path, "csv"), "w", encoding="utf-8") as f:
                f.write(buf.getvalue())
        open(_os.path.join(path, "_SUCCESS"), "w").close()

    def json(self, path, mode=None, **kw):
        if mode:
            self.mode(mode)
        if not self._prepare(path):
            return
        df = self._df
        lines = []
        for r in df._rows:
            obj = {}
            for v, a in zip(r, df._attrs):
                if v is not None:
                    obj[a.name] = _jsonable(v)
            lines.append(_json.dumps(obj, separators=(",", ":")))
        if lines:
            with open(self._part_name(path, "json"), "w", encoding="utf-8") as f:
                f.write("\n".join(lines) + "\n")
        open(_os.path.join(path, "_SUCCESS"), "w").close()

    def text(self, path, **kw):
        if not self._prepare(path):
            return
        with open(self._part_name(path, "txt"), "w", encoding="utf-8") as f:
            for r in self._df._rows:
                f.write("%s\n" % r[0])
        open(_os.path.join(path, "_SUCCESS"), "w").close()

    def save(self, path=None, format=None, mode=None, **options):
        if format:
            self._fmt = format.lower()
        if mode:
            self.mode(mode)
        self.options(**options)
        if self._fmt == "csv":
            return self.csv(path)
        if self._fmt == "json":
            return self.json(path)
        raise AnalysisException("[UNSUPPORTED_DATASOURCE] The built-in simulator can write csv and json files, not %s." % self._fmt)

    def parquet(self, path, **kw):
        raise AnalysisException("[UNSUPPORTED_DATASOURCE] Parquet files aren't available in the built-in simulator. Use csv or json.")

    def saveAsTable(self, name, format=None, mode=None, **options):
        s = self._df._session
        if name.lower() in s._views and (mode or self._mode) in ("error", "errorifexists"):
            raise AnalysisException("[TABLE_OR_VIEW_ALREADY_EXISTS] Cannot create table or view %s because it already exists." % _bt(name))
        s._views[name.lower()] = self._df

    insertInto = saveAsTable


def _jsonable(v):
    if isinstance(v, Row):
        return dict((k, _jsonable(x)) for k, x in zip(v.__fields__, v) if x is not None)
    if isinstance(v, list):
        return [_jsonable(x) for x in v]
    if isinstance(v, dict):
        return dict((str(k), _jsonable(x)) for k, x in v.items())
    if isinstance(v, (_dt.date, _dt.datetime)):
        return _to_str(v)
    if isinstance(v, _Dec):
        return float(v)
    return v


# ======================================================================
# SQL parsing
# ======================================================================

_TOKEN_RE = _re.compile(r"""
    (?P<ws>\s+|--[^\n]*)
  | (?P<num>(?:\d+\.\d*|\.\d+|\d+)(?:[eE][-+]?\d+)?[LlDd]?)
  | (?P<str>'(?:[^'\\]|\\.|'')*'|"(?:[^"\\]|\\.)*")
  | (?P<bq>\x60[^\x60]+\x60)
  | (?P<id>[A-Za-z_][A-Za-z_0-9]*)
  | (?P<op><=>|<=|>=|<>|!=|==|\|\||[-+*/%(),.<>=;\[\]])
""", _re.X)

_RESERVED = set("""select from where group by having order limit join inner left right full outer cross on using as and or not
in is null like rlike between case when then else end distinct asc desc union all semi anti nulls first last true false over
partition rows range preceding following current unbounded cast interval exists offset ilike""".split())


class _Tok(object):
    __slots__ = ("kind", "val", "pos")

    def __init__(self, kind, val, pos):
        self.kind, self.val, self.pos = kind, val, pos

    def __repr__(self):
        return "%s:%s" % (self.kind, self.val)


def _tokenize(s):
    toks = []
    pos = 0
    while pos < len(s):
        m = _TOKEN_RE.match(s, pos)
        if not m:
            raise ParseException("[PARSE_SYNTAX_ERROR] Syntax error at or near '%s'." % s[pos])
        kind = m.lastgroup
        if kind != "ws":
            toks.append(_Tok(kind, m.group(kind), pos))
        pos = m.end()
    toks.append(_Tok("eof", "", pos))
    return toks


class _Parser(object):
    def __init__(self, text, session):
        self.text = text
        self.toks = _tokenize(text)
        self.i = 0
        self.s = session

    def peek(self, k=0):
        return self.toks[_bi.min(self.i + k, len(self.toks) - 1)]

    def next(self):
        t = self.toks[self.i]
        self.i += 1
        return t

    def is_kw(self, *kws, **o):
        t = self.peek(o.get("k", 0))
        return t.kind == "id" and t.val.lower() in kws

    def accept_kw(self, *kws):
        if self.is_kw(*kws):
            return self.next().val.lower()
        return None

    def expect_kw(self, kw):
        if not self.accept_kw(kw):
            self.error()

    def is_op(self, *ops):
        t = self.peek()
        return t.kind == "op" and t.val in ops

    def accept_op(self, *ops):
        if self.is_op(*ops):
            return self.next().val
        return None

    def expect_op(self, op):
        if not self.accept_op(op):
            self.error()

    def error(self):
        t = self.peek()
        near = "end of input" if t.kind == "eof" else "'%s'" % t.val
        raise ParseException("[PARSE_SYNTAX_ERROR] Syntax error at or near %s.(line 1, pos %d)\n\n== SQL ==\n%s" % (near, t.pos, self.text))

    def ident(self):
        t = self.next()
        if t.kind == "bq":
            return t.val[1:-1]
        if t.kind == "id":
            return t.val
        self.i -= 1
        self.error()

    # ---- expressions ----
    def expr(self):
        return self.or_()

    def or_(self):
        e = self.and_()
        while self.accept_kw("or"):
            e = BinOp("or", e, self.and_())
        return e

    def and_(self):
        e = self.not_()
        while self.accept_kw("and"):
            e = BinOp("and", e, self.not_())
        return e

    def not_(self):
        if self.accept_kw("not"):
            return Not(self.not_())
        return self.pred()

    def pred(self):
        e = self.add()
        while True:
            op = self.accept_op("=", "==", "!=", "<>", "<", "<=", ">", ">=", "<=>")
            if op:
                op = {"=": "==", "<>": "!="}.get(op, op)
                e = BinOp(op, e, self.add())
                continue
            if self.accept_kw("is"):
                neg = bool(self.accept_kw("not"))
                self.expect_kw("null")
                e = (Column(e).isNotNull() if neg else Column(e).isNull())._expr
                continue
            neg = False
            if self.is_kw("not") and self.is_kw("in", "between", "like", "rlike", "ilike", k=1):
                self.next()
                neg = True
            if self.accept_kw("in"):
                self.expect_op("(")
                vals = [self.expr()]
                while self.accept_op(","):
                    vals.append(self.expr())
                self.expect_op(")")
                r = _in_expr(e, vals)
            elif self.accept_kw("between"):
                lo = self.add()
                self.expect_kw("and")
                hi = self.add()
                r = BinOp("and", BinOp(">=", e, lo), BinOp("<=", e, hi))
            elif self.accept_kw("like", "ilike"):
                kind = self.toks[self.i - 1].val.upper()
                p = self.add()
                if not isinstance(p, Lit):
                    self.error()
                r = _like_expr(e, p.v, kind)
            elif self.accept_kw("rlike"):
                p = self.add()
                r = Column(e).rlike(p.v)._expr
            else:
                if neg:
                    self.error()
                return e
            e = Not(r) if neg else r

    def add(self):
        e = self.mul()
        while True:
            op = self.accept_op("+", "-", "||")
            if not op:
                return e
            r = self.mul()
            if op == "||":
                e = _FN["concat"](Column(e), Column(r))._expr
            else:
                e = BinOp(op, e, r)

    def mul(self):
        e = self.unary()
        while True:
            op = self.accept_op("*", "/", "%")
            if not op:
                if self.accept_kw("div"):
                    r = self.unary()
                    e = Func("div", [e, r], lambda a, b: None if b == 0 else int(a / b) if (a < 0) != (b < 0) else a // b, LongType(),
                             fmt=lambda n: "(%s div %s)" % (n[0], n[1]))
                    continue
                return e
            e = BinOp(op, e, self.unary())

    def unary(self):
        if self.accept_op("-"):
            e = self.unary()
            if isinstance(e, Lit) and isinstance(e.v, (int, float)) and not isinstance(e.v, bool):
                return Lit(-e.v, e.dtype)
            return Neg(e)
        if self.accept_op("+"):
            return self.unary()
        return self.postfix()

    def postfix(self):
        e = self.primary()
        while self.accept_op("["):
            idx = self.expr()
            self.expect_op("]")
            e = Column(e).getItem(idx.v)._expr
        return e

    def primary(self):
        t = self.peek()
        if t.kind == "num":
            self.next()
            v = t.val
            if v[-1] in "Ll":
                return Lit(int(v[:-1]), LongType())
            if v[-1] in "Dd":
                return Lit(float(v[:-1]))
            if _re.match(r"^\d+$", v):
                return Lit(int(v))
            return Lit(float(v))
        if t.kind == "str":
            self.next()
            body = t.val[1:-1]
            if t.val[0] == "'":
                body = body.replace("''", "'")
            body = _re.sub(r"\\(.)", lambda m: {"n": "\n", "t": "\t"}.get(m.group(1), m.group(1)), body)
            return Lit(body)
        if t.kind == "op" and t.val == "(":
            self.next()
            e = self.expr()
            self.expect_op(")")
            return e
        if t.kind == "op" and t.val == "*":
            self.next()
            return Star()
        if t.kind in ("id", "bq"):
            low = t.val.lower() if t.kind == "id" else None
            if low == "null":
                self.next()
                return Lit(None)
            if low in ("true", "false"):
                self.next()
                return Lit(low == "true")
            if low == "case":
                self.next()
                return self.case()
            if low == "cast" and self.peek(1).val == "(":
                self.next()
                self.expect_op("(")
                e = self.expr()
                self.expect_kw("as")
                tname = self.type_name()
                self.expect_op(")")
                return Cast(e, _parse_datatype_string(tname))
            if low in ("date", "timestamp") and self.peek(1).kind == "str":
                self.next()
                s = self.next().val[1:-1]
                return Lit(_parse_date(s) if low == "date" else _parse_ts(s))
            if low == "interval":
                self.error()
            name = self.ident()
            if self.is_op("(") and t.kind == "id":
                return self.call(name)
            if self.accept_op("."):
                if self.accept_op("*"):
                    return Star(name)
                col = self.ident()
                return ColRef(col, None, name)
            return ColRef(name)
        self.error()

    def type_name(self):
        parts = []
        depth = 0
        while True:
            t = self.peek()
            if t.kind == "eof":
                break
            if t.kind == "op" and t.val == ")" and depth == 0:
                break
            if t.kind == "op" and t.val in "(<":
                depth += 1
            if t.kind == "op" and t.val in ")>":
                depth -= 1
            parts.append(self.next().val)
        return "".join(p if p in "(),<>" else " " + p for p in parts).strip()

    def case(self):
        base = None
        if not self.is_kw("when"):
            base = self.expr()
        branches = []
        while self.accept_kw("when"):
            c = self.expr()
            if base is not None:
                c = BinOp("==", base, c)
            self.expect_kw("then")
            branches.append((c, self.expr()))
        els = None
        if self.accept_kw("else"):
            els = self.expr()
        self.expect_kw("end")
        return CaseWhen(branches, els)

    def call(self, name):
        self.expect_op("(")
        low = name.lower()
        distinct = bool(self.accept_kw("distinct"))
        args = []
        if not self.is_op(")"):
            args.append(self.expr())
            while self.accept_op(","):
                args.append(self.expr())
        self.expect_op(")")
        e = _sql_func(low, args, distinct, self.s)
        if self.accept_kw("over"):
            e = WindowExpr(e, self.window_spec())
        return e

    def window_spec(self):
        if self.peek().kind in ("id", "bq") and not self.is_op("("):
            self.error()
        self.expect_op("(")
        parts, orders, frame = [], [], None
        if self.accept_kw("partition"):
            self.expect_kw("by")
            parts.append(self.expr())
            while self.accept_op(","):
                parts.append(self.expr())
        if self.accept_kw("order"):
            self.expect_kw("by")
            orders = self.order_list()
        kind = self.accept_kw("rows", "range")
        if kind:
            self.expect_kw("between")
            lo = self.frame_bound()
            self.expect_kw("and")
            hi = self.frame_bound()
            frame = (kind, lo, hi)
        self.expect_op(")")
        return WindowSpec(parts, orders, frame)

    def frame_bound(self):
        if self.accept_kw("unbounded"):
            k = self.accept_kw("preceding", "following")
            return _UNB_PRE if k == "preceding" else _UNB_FOL
        if self.accept_kw("current"):
            self.expect_kw("row")
            return 0
        t = self.next()
        n = int(t.val)
        k = self.accept_kw("preceding", "following")
        return -n if k == "preceding" else n

    def order_list(self):
        out = []
        while True:
            e = self.expr()
            asc = self.accept_kw("asc", "desc") != "desc"
            nf = None
            if self.accept_kw("nulls"):
                nf = self.accept_kw("first", "last") == "first"
            out.append(SortOrder(e, asc, nf))
            if not self.accept_op(","):
                return out

    def alias_opt(self):
        if self.accept_kw("as"):
            return self.ident()
        t = self.peek()
        if t.kind == "bq" or (t.kind == "id" and t.val.lower() not in _RESERVED):
            return self.ident()
        return None

    # ---- statements ----
    def query(self):
        q = self.select_core()
        while self.is_kw("union"):
            self.next()
            all_ = bool(self.accept_kw("all"))
            self.accept_kw("distinct")
            q = {"union": (q, self.select_core(), all_)}
        if q.get("union") is not None:
            if self.accept_kw("order"):
                self.expect_kw("by")
                q["order"] = self.order_list()
            if self.accept_kw("limit"):
                q["limit"] = int(self.next().val)
        return q

    def select_core(self):
        if self.accept_op("("):
            q = self.query()
            self.expect_op(")")
            return q
        q = {"ctes": []}
        if self.accept_kw("with"):
            while True:
                name = self.ident()
                self.expect_kw("as")
                self.expect_op("(")
                sub = self.query()
                self.expect_op(")")
                q["ctes"].append((name, sub))
                if not self.accept_op(","):
                    break
        self.expect_kw("select")
        q["distinct"] = bool(self.accept_kw("distinct"))
        self.accept_kw("all")
        items = []
        while True:
            e = self.expr()
            a = self.alias_opt()
            items.append(Alias(e, a) if a else e)
            if not self.accept_op(","):
                break
        q["items"] = items
        q["from"] = None
        q["joins"] = []
        if self.accept_kw("from"):
            q["from"] = self.relation()
            while True:
                if self.accept_op(","):
                    q["joins"].append(("cross", self.relation(), None, None))
                    continue
                kind = None
                if self.accept_kw("join"):
                    kind = "inner"
                elif self.accept_kw("inner"):
                    self.expect_kw("join")
                    kind = "inner"
                elif self.accept_kw("cross"):
                    self.expect_kw("join")
                    kind = "cross"
                elif self.is_kw("left", "right", "full"):
                    side = self.next().val.lower()
                    if side == "left" and self.accept_kw("semi"):
                        kind = "semi"
                    elif side == "left" and self.accept_kw("anti"):
                        kind = "anti"
                    else:
                        self.accept_kw("outer")
                        kind = side
                    self.expect_kw("join")
                if kind is None:
                    break
                rel = self.relation()
                cond, using = None, None
                if self.accept_kw("on"):
                    cond = self.expr()
                elif self.accept_kw("using"):
                    self.expect_op("(")
                    using = [self.ident()]
                    while self.accept_op(","):
                        using.append(self.ident())
                    self.expect_op(")")
                q["joins"].append((kind, rel, cond, using))
        q["where"] = self.expr() if self.accept_kw("where") else None
        q["group"] = []
        if self.accept_kw("group"):
            self.expect_kw("by")
            q["group"].append(self.expr())
            while self.accept_op(","):
                q["group"].append(self.expr())
        q["having"] = self.expr() if self.accept_kw("having") else None
        q["order"] = []
        if self.accept_kw("order"):
            self.expect_kw("by")
            q["order"] = self.order_list()
        q["limit"] = None
        if self.accept_kw("limit"):
            q["limit"] = int(self.next().val)
        return q

    def relation(self):
        if self.accept_op("("):
            sub = self.query()
            self.expect_op(")")
            alias = self.alias_opt()
            return ("sub", sub, alias)
        name = self.ident()
        while self.accept_op("."):
            name += "." + self.ident()
        alias = self.alias_opt()
        return ("table", name, alias)


def _parse_expr(text, session, allow_alias=False):
    p = _Parser(text, session)
    e = p.expr()
    if allow_alias:
        a = p.alias_opt()
        if a:
            e = Alias(e, a)
    if p.peek().kind != "eof":
        p.error()
    return e


# SQL function table: name -> (builder, positions of raw literal arguments)
_RAW_ARGS = {"round": [1], "bround": [1], "substring": [1, 2], "substr": [1, 2], "split": [1, 2], "regexp_replace": [1, 2],
             "regexp_extract": [1, 2], "concat_ws": [0], "date_add": [1], "date_sub": [1], "to_date": [1],
             "to_timestamp": [1], "date_format": [1], "lag": [1, 2], "lead": [1, 2], "ntile": [0], "lpad": [1, 2],
             "rpad": [1, 2], "left": [1], "right": [1], "date_trunc": [0], "trunc": [1], "format_number": [1],
             "repeat": [1], "instr": [1], "locate": [0], "add_months": [1], "first": [1], "last": [1]}
_SQL_ALIAS = {"substr": "substring", "nvl": "coalesce", "ifnull": "coalesce", "lcase": "lower", "ucase": "upper",
              "char_length": "length", "character_length": "length", "len": "length", "std": "stddev",
              "stddev_samp": "stddev", "day": "dayofmonth", "power": "pow", "ceiling": "ceil", "sign": "signum",
              "array_agg": "collect_list"}


def _sql_func(name, args, distinct, session):
    if session is not None and name in session._udfs:
        return session._udfs[name](*[Column(a) for a in args])._expr
    if name == "count":
        if args and isinstance(args[0], Star):
            args = [Lit(1)]
        if distinct:
            return _FN["countDistinct"](*[Column(a) for a in args])._expr
        return _count_expr(args[0])
    if name == "if":
        return CaseWhen([(args[0], args[1])], args[2])
    if name in ("sum", "avg", "mean") and distinct:
        e = _agg_by_name(name, args[0])
        e.distinct = True
        return e
    key = _SQL_ALIAS.get(name, name)
    fn = _FN.get(key)
    if fn is None:
        for k in _FN:
            if k.lower() == key:
                fn = _FN[k]
        if fn is None:
            raise AnalysisException("[UNRESOLVED_ROUTINE] Cannot resolve function %s on search path [\x60system\x60.\x60builtin\x60, \x60system\x60.\x60session\x60, \x60spark_catalog\x60.\x60default\x60]." % _bt(name))
    raw = _RAW_ARGS.get(name, _RAW_ARGS.get(key, []))
    call = []
    for i, a in enumerate(args):
        if i in raw and isinstance(a, Lit):
            call.append(a.v)
        else:
            call.append(Column(a))
    e = fn(*call)._expr
    if distinct and isinstance(e, Agg):
        e.distinct = True
    return e


def _run_sql(session, text):
    text = text.strip().rstrip(";").strip()
    p = _Parser(text, session)
    q = p.query()
    if p.peek().kind != "eof":
        p.error()
    return _exec_query(session, q, {})


def _exec_query(session, q, ctes):
    if q.get("union") is not None:
        a, b, all_ = q["union"]
        df = _exec_query(session, a, ctes).union(_exec_query(session, b, ctes))
        if not all_:
            df = df.distinct()
        if q.get("order"):
            df = df.orderBy(*[Column(o) for o in q["order"]])
        if q.get("limit") is not None:
            df = df.limit(q["limit"])
        return df
    ctes = dict(ctes)
    for name, sub in q.get("ctes", []):
        ctes[name.lower()] = _exec_query(session, sub, ctes)

    def rel(r):
        if r[0] == "table":
            name = r[1]
            df = ctes.get(name.lower()) or session.table(name)
            return df.alias(r[2] or name.split(".")[-1])
        df = _exec_query(session, r[1], ctes)
        return df.alias(r[2]) if r[2] else df

    if q["from"] is None:
        df = DataFrame(session, [], [()], ["OneRowRelation"])
    else:
        df = rel(q["from"])
        for kind, r, cond, using in q["joins"]:
            other = rel(r)
            if using:
                df = df.join(other, using, kind)
            else:
                df = df._cond_join(other, cond, kind) if cond is not None else df.crossJoin(other)
    if q["where"] is not None:
        df = df.filter(Column(q["where"]))
    items = df._expand(q["items"])
    aliases = {}
    for it in items:
        if isinstance(it, Alias):
            aliases[it.alias.lower()] = it.kids[0]

    src_ctx = _Ctx(df._attrs, df._rows)

    def resolvable(name, qual):
        try:
            src_ctx.resolve(name, None, qual)
            return True
        except AnalysisException:
            return False

    def subst(e):
        def f(n):
            if isinstance(n, ColRef) and n.qual is None and n.attr_id is None and n.name.lower() in aliases and not resolvable(n.name, None):
                return aliases[n.name.lower()]
            return None
        return e.transform(f)

    group = []
    for g in q["group"]:
        if isinstance(g, Lit) and isinstance(g.v, int) and not isinstance(g.v, bool):
            it = items[g.v - 1]
            group.append(it.kids[0] if isinstance(it, Alias) else it)
        else:
            group.append(subst(g))
    is_agg = bool(group) or _bi.any(it.has_agg() for it in items) or (q["having"] is not None)
    out_names = []
    if is_agg:
        kctx = _Ctx(df._attrs, df._rows)
        kb = [g.bind(kctx) for g in group]
        groups, order = {}, []
        for r in df._rows:
            kv = tuple(_hkey(b.fn(r)) for b in kb)
            if kv not in groups:
                groups[kv] = []
                order.append(kv)
            groups[kv].append(r)
        if not group and not order:
            groups[()] = []
            order.append(())
        gctx = _Ctx(df._attrs, df._rows, True)
        ib = [it.bind(gctx) for it in items]
        out_names = [b.name for b in ib]
        hb = subst(q["having"]).bind(gctx) if q["having"] is not None else None
        okeys = _sql_order_keys(q["order"], items, out_names, lambda e: subst(e).bind(gctx))
        units = []
        for kv in order:
            g = groups[kv]
            if hb is not None and hb.fn(g) is not True:
                continue
            vals = tuple(b.fn(g) for b in ib)
            units.append((vals, [k(g, vals) for k in okeys[0]]))
    else:
        ctx = _Ctx(df._attrs, df._rows)
        ib = [it.bind(ctx) for it in items]
        out_names = [b.name for b in ib]
        okeys = _sql_order_keys(q["order"], items, out_names, lambda e: subst(e).bind(ctx))
        units = []
        for i, r in enumerate(df._rows):
            ctx.i = i
            vals = tuple(b.fn(r) for b in ib)
            units.append((vals, [k(r, vals) for k in okeys[0]]))
    if q["distinct"]:
        seen, uu = set(), []
        for u in units:
            k = _hkey(u[0])
            if k not in seen:
                seen.add(k)
                uu.append(u)
        units = uu
    if okeys[1]:
        cmp = _row_cmp([(lambda u, j=j: u[1][j], asc, nf) for j, (asc, nf) in enumerate(okeys[1])])
        units = sorted(units, key=_ft.cmp_to_key(cmp))
    if q["limit"] is not None:
        units = units[:q["limit"]]
    attrs = [_Attr(b.name, b.dtype, b.nullable, b.attr, b.qual) if (b.attr is not None and not is_agg) else _Attr(b.name, b.dtype, b.nullable) for b in ib]
    return DataFrame(session, attrs, [u[0] for u in units], ["Project [%s]" % ", ".join(out_names)] + df._plan,
                     df._nparts)


def _sql_order_keys(orders, items, out_names, bind_src):
    fns, dirs = [], []
    low_names = [n.lower() for n in out_names]
    for o in orders:
        e = o.kids[0]
        idx = None
        if isinstance(e, ColRef) and e.qual is None and e.name.lower() in low_names:
            idx = low_names.index(e.name.lower())
        elif isinstance(e, Lit) and isinstance(e.v, int) and not isinstance(e.v, bool):
            idx = e.v - 1
        else:
            r = e.repr()
            if r.lower() in low_names:
                idx = low_names.index(r.lower())
        if idx is not None:
            fns.append(lambda src, vals, idx=idx: vals[idx])
        else:
            b = bind_src(e)
            fns.append(lambda src, vals, f=b.fn: f(src))
        dirs.append((o.asc, o.nulls_first))
    return fns, dirs


# function registry filled by pyspark._functions
_FN = {}


class Window(object):
    unboundedPreceding = _UNB_PRE
    unboundedFollowing = _UNB_FOL
    currentRow = 0

    @staticmethod
    def partitionBy(*cols):
        return WindowSpec().partitionBy(*cols)

    @staticmethod
    def orderBy(*cols):
        return WindowSpec().orderBy(*cols)

    @staticmethod
    def rowsBetween(start, end):
        return WindowSpec().rowsBetween(start, end)

    @staticmethod
    def rangeBetween(start, end):
        return WindowSpec().rangeBetween(start, end)
`,
  "pyspark._functions": String.raw`import builtins as _bi
import datetime as _dt
import math as _math
import re as _re
from decimal import Decimal as _Dec, ROUND_HALF_UP as _HALF_UP, ROUND_HALF_EVEN as _HALF_EVEN

from pyspark import _cq
from pyspark._cq import (Column, ColRef, Lit, Func, Agg, WinFunc, CaseWhen, SortOrder, Explode, Alias, Star,
                         _c, _e, _flat, _FN, _count_expr, _agg_by_name, _avg_impl, _avg_type, _sum_type, _sum_impl_for,
                         _minmax, _nn, _collect_set, _stddev, _cast, _to_str, _substring, _parse_expr, _is_int_t,
                         _is_num_t, _wider, _UDF, _parse_date, _parse_ts, AnalysisException)
from pyspark._types import *

__all__ = []


def _reg(name=None):
    def deco(f):
        n = name or f.__name__
        _FN[n] = f
        globals()[n] = f
        __all__.append(n)
        return f
    return deco


def _col_or_lit(x):
    return _e(x)


# ---------------- basics ----------------

@_reg()
def col(col):
    return Column(_c(col))


@_reg()
def column(col):
    return Column(_c(col))


@_reg()
def lit(col):
    if isinstance(col, Column):
        return col
    return Column(Lit(col))


@_reg()
def expr(str):
    return Column(_parse_expr(str, _cq.SparkSession._active, allow_alias=True))


@_reg()
def when(condition, value):
    if not isinstance(condition, Column):
        raise _cq.PySparkTypeError("[NOT_COLUMN] Argument \x60condition\x60 should be a Column, got %s." % type(condition).__name__)
    return Column(CaseWhen([(condition._expr, _e(value))]))


@_reg()
def coalesce(*cols):
    es = [_c(c) for c in cols]

    def impl(*vals):
        for v in vals:
            if v is not None:
                return v
        return None

    def dt(kb):
        t = NullType()
        for k in kb:
            t = _wider(t, k.dtype)
        return t
    return Column(Func("coalesce", es, impl, dt, null_safe=False, nullable=lambda kb: _bi.all(k.nullable for k in kb)))


@_reg()
def isnull(col):
    return Column(_c(col)).isNull()


@_reg()
def isnotnull(col):
    return Column(_c(col)).isNotNull()


@_reg()
def isnan(col):
    return Column(Func("isnan", [_c(col)], lambda v: isinstance(v, float) and v != v, BooleanType(), False, False))


@_reg()
def nanvl(col1, col2):
    return Column(Func("nanvl", [_c(col1), _c(col2)], lambda a, b: b if isinstance(a, float) and a != a else a,
                       lambda kb: _wider(kb[0].dtype, kb[1].dtype), null_safe=False))


@_reg()
def asc(col):
    return Column(_c(col)).asc()


@_reg()
def desc(col):
    return Column(_c(col)).desc()


@_reg()
def asc_nulls_first(col):
    return Column(_c(col)).asc_nulls_first()


@_reg()
def asc_nulls_last(col):
    return Column(_c(col)).asc_nulls_last()


@_reg()
def desc_nulls_first(col):
    return Column(_c(col)).desc_nulls_first()


@_reg()
def desc_nulls_last(col):
    return Column(_c(col)).desc_nulls_last()


@_reg()
def broadcast(df):
    return df


@_reg()
def udf(f=None, returnType=StringType()):
    if f is None or isinstance(f, (str, DataType)):
        rt = f if f is not None else returnType
        return lambda fn: _UDF(fn, rt)
    return _UDF(f, returnType)


@_reg()
def greatest(*cols):
    def impl(*vals):
        vs = [v for v in vals if v is not None]
        return _bi.max(vs) if vs else None

    def dt(kb):
        t = NullType()
        for k in kb:
            t = _wider(t, k.dtype)
        return t
    return Column(Func("greatest", [_c(c) for c in cols], impl, dt, null_safe=False))


@_reg()
def least(*cols):
    def impl(*vals):
        vs = [v for v in vals if v is not None]
        return _bi.min(vs) if vs else None

    def dt(kb):
        t = NullType()
        for k in kb:
            t = _wider(t, k.dtype)
        return t
    return Column(Func("least", [_c(c) for c in cols], impl, dt, null_safe=False))


@_reg()
def monotonically_increasing_id():
    state = {"n": -1}

    def impl():
        state["n"] += 1
        return state["n"]
    return Column(Func("monotonically_increasing_id", [], impl, LongType(), nullable=False))


# ---------------- strings ----------------

def _str_fn(name, f):
    def builder(col):
        return Column(Func(name, [_c(col)], lambda v: f(_to_str(v) if not isinstance(v, str) else v), StringType()))
    builder.__name__ = name
    return builder


upper = _reg("upper")(_str_fn("upper", lambda s: s.upper()))
lower = _reg("lower")(_str_fn("lower", lambda s: s.lower()))
trim = _reg("trim")(_str_fn("trim", lambda s: s.strip(" ")))
ltrim = _reg("ltrim")(_str_fn("ltrim", lambda s: s.lstrip(" ")))
rtrim = _reg("rtrim")(_str_fn("rtrim", lambda s: s.rstrip(" ")))
reverse = _reg("reverse")(_str_fn("reverse", lambda s: s[::-1]))


def _initcap(s):
    return " ".join(w[:1].upper() + w[1:].lower() for w in s.split(" "))


initcap = _reg("initcap")(_str_fn("initcap", _initcap))


@_reg()
def length(col):
    return Column(Func("length", [_c(col)], lambda v: len(v if isinstance(v, str) else _to_str(v)), IntegerType()))


@_reg()
def concat(*cols):
    def impl(*vals):
        if _bi.all(isinstance(v, list) for v in vals) and vals:
            out = []
            for v in vals:
                out += v
            return out
        return "".join(v if isinstance(v, str) else _to_str(v) for v in vals)

    def dt(kb):
        if kb and _bi.all(isinstance(k.dtype, ArrayType) for k in kb):
            return kb[0].dtype
        return StringType()
    return Column(Func("concat", [_c(c) for c in cols], impl, dt))


@_reg()
def concat_ws(sep, *cols):
    def impl(*vals):
        parts = []
        for v in vals:
            if v is None:
                continue
            if isinstance(v, list):
                parts += [x if isinstance(x, str) else _to_str(x) for x in v if x is not None]
            else:
                parts.append(v if isinstance(v, str) else _to_str(v))
        return sep.join(parts)
    return Column(Func("concat_ws", [_c(c) for c in cols], impl, StringType(), null_safe=False, nullable=False,
                       fmt=lambda n: "concat_ws(%s, %s)" % (sep, ", ".join(n))))


@_reg()
def substring(str, pos, len):
    return Column(_substring(_c(str), pos, len))


@_reg()
def split(str, pattern, limit=-1):
    rx = _re.compile(pattern)

    def impl(s):
        if limit > 0:
            return rx.split(s, maxsplit=limit - 1)
        parts = rx.split(s)
        return parts
    return Column(Func("split", [_c(str)], impl, ArrayType(StringType(), False),
                       fmt=lambda n: "split(%s, %s, %d)" % (n[0], pattern, limit)))


def _java_repl(rep):
    return _re.sub(r"\$(\d+)", r"\\\1", rep.replace("\\", "\\\\")) if "$" in rep else rep.replace("\\", "\\\\")


@_reg()
def regexp_replace(string, pattern, replacement):
    rx = _re.compile(pattern)
    rep = _java_repl(replacement)
    return Column(Func("regexp_replace", [_c(string)], lambda s: rx.sub(rep, s), StringType(),
                       fmt=lambda n: "regexp_replace(%s, %s, %s, 1)" % (n[0], pattern, replacement)))


@_reg()
def regexp_extract(str, pattern, idx):
    rx = _re.compile(pattern)

    def impl(s):
        m = rx.search(s)
        if not m:
            return ""
        return m.group(idx) or ""
    return Column(Func("regexp_extract", [_c(str)], impl, StringType(),
                       fmt=lambda n: "regexp_extract(%s, %s, %d)" % (n[0], pattern, idx)))


@_reg()
def lpad(col, len, pad):
    def impl(s):
        if len <= 0:
            return ""
        if _bi.len(s) >= len:
            return s[:len]
        need = len - _bi.len(s)
        return ((pad * need)[:need] if pad else "") + s
    return Column(Func("lpad", [_c(col)], impl, StringType(), fmt=lambda n: "lpad(%s, %d, %s)" % (n[0], len, pad)))


@_reg()
def rpad(col, len, pad):
    def impl(s):
        if len <= 0:
            return ""
        if _bi.len(s) >= len:
            return s[:len]
        need = len - _bi.len(s)
        return s + ((pad * need)[:need] if pad else "")
    return Column(Func("rpad", [_c(col)], impl, StringType(), fmt=lambda n: "rpad(%s, %d, %s)" % (n[0], len, pad)))


@_reg()
def instr(str, substr):
    return Column(Func("instr", [_c(str)], lambda s: s.find(substr) + 1, IntegerType(),
                       fmt=lambda n: "instr(%s, %s)" % (n[0], substr)))


@_reg()
def repeat(col, n):
    return Column(Func("repeat", [_c(col)], lambda s: s * n, StringType(), fmt=lambda nm: "repeat(%s, %d)" % (nm[0], n)))


@_reg()
def format_number(col, d):
    def impl(v):
        q = _Dec(repr(float(v))).quantize(_Dec(1).scaleb(-d), rounding=_HALF_EVEN) if d > 0 else _Dec(repr(float(v))).quantize(_Dec(1), rounding=_HALF_EVEN)
        return "{:,}".format(q) if d > 0 else "{:,}".format(int(q))
    return Column(Func("format_number", [_c(col)], impl, StringType(), fmt=lambda n: "format_number(%s, %d)" % (n[0], d)))


@_reg()
def format_string(format, *cols):
    return Column(Func("format_string", [_c(c) for c in cols], lambda *v: format % tuple(v), StringType(), null_safe=False,
                       fmt=lambda n: "format_string(%s, %s)" % (format, ", ".join(n))))


# ---------------- math ----------------

def _round_impl(scale, mode):
    def impl(v):
        if isinstance(v, bool):
            return v
        if isinstance(v, int):
            if scale >= 0:
                return v
            q = _Dec(v).quantize(_Dec(1).scaleb(-scale), rounding=mode)
            return int(q)
        if isinstance(v, float):
            if v != v or v in (_math.inf, -_math.inf):
                return v
            q = _Dec(repr(v)).quantize(_Dec(1).scaleb(-scale), rounding=mode)
            return float(q)
        if isinstance(v, _Dec):
            return v.quantize(_Dec(1).scaleb(-scale), rounding=mode)
        return v
    return impl


@_reg("round")
def _round(col, scale=0):
    return Column(Func("round", [_c(col)], _round_impl(scale, _HALF_UP), lambda kb: kb[0].dtype if _is_num_t(kb[0].dtype) else DoubleType(),
                       fmt=lambda n: "round(%s, %d)" % (n[0], scale)))


@_reg()
def bround(col, scale=0):
    return Column(Func("bround", [_c(col)], _round_impl(scale, _HALF_EVEN), lambda kb: kb[0].dtype,
                       fmt=lambda n: "bround(%s, %d)" % (n[0], scale)))


@_reg("abs")
def _abs(col):
    return Column(Func("abs", [_c(col)], lambda v: _bi.abs(v), lambda kb: kb[0].dtype))


@_reg()
def sqrt(col):
    return Column(Func("SQRT", [_c(col)], lambda v: _math.sqrt(v) if v >= 0 else float("nan"), DoubleType()))


@_reg()
def floor(col):
    return Column(Func("FLOOR", [_c(col)], lambda v: int(_math.floor(v)), LongType()))


@_reg()
def ceil(col):
    return Column(Func("CEIL", [_c(col)], lambda v: int(_math.ceil(v)), LongType()))


@_reg("pow")
def _pow(col1, col2):
    return Column(Func("POWER", [_e(col1) if not isinstance(col1, str) else _c(col1), _e(col2) if not isinstance(col2, str) else _c(col2)],
                       lambda a, b: float(a) ** float(b), DoubleType()))


_FN["power"] = _pow


@_reg()
def exp(col):
    return Column(Func("EXP", [_c(col)], lambda v: _math.exp(v), DoubleType()))


@_reg()
def log(arg1, arg2=None):
    if arg2 is None:
        return Column(Func("ln", [_c(arg1)], lambda v: _math.log(v) if v > 0 else None, DoubleType(), nullable=True))
    base = arg1
    return Column(Func("LOG", [_c(arg2)], lambda v: _math.log(v, base) if v > 0 else None, DoubleType(), nullable=True,
                       fmt=lambda n: "LOG(%s, %s)" % (_cq._lit_name(float(base)), n[0])))


@_reg()
def log10(col):
    return Column(Func("LOG10", [_c(col)], lambda v: _math.log10(v) if v > 0 else None, DoubleType(), nullable=True))


@_reg()
def signum(col):
    return Column(Func("SIGNUM", [_c(col)], lambda v: float((v > 0) - (v < 0)), DoubleType()))


# ---------------- dates ----------------

def _java_fmt(fmt):
    out = ""
    i = 0
    table = [("yyyy", "%Y"), ("yy", "%y"), ("MMMM", "%B"), ("MMM", "%b"), ("MM", "%m"), ("M", "%m"), ("dd", "%d"), ("d", "%d"),
             ("HH", "%H"), ("H", "%H"), ("hh", "%I"), ("mm", "%M"), ("ss", "%S"), ("a", "%p"), ("EEEE", "%A"), ("EEE", "%a"),
             ("E", "%a"), ("SSS", "%f")]
    while i < len(fmt):
        if fmt[i] == "'":
            j = fmt.find("'", i + 1)
            out += fmt[i + 1:j]
            i = j + 1
            continue
        for k, v in table:
            if fmt.startswith(k, i):
                out += v
                i += len(k)
                break
        else:
            out += fmt[i].replace("%", "%%")
            i += 1
    return out


@_reg()
def to_date(col, format=None):
    if format is None:
        def impl(v):
            if isinstance(v, _dt.datetime):
                return v.date()
            if isinstance(v, _dt.date):
                return v
            if isinstance(v, str):
                return _parse_date(v)
            return None
        return Column(Func("to_date", [_c(col)], impl, DateType(), nullable=True))
    pf = _java_fmt(format)

    def impl2(v):
        if isinstance(v, _dt.datetime):
            return v.date()
        if isinstance(v, _dt.date):
            return v
        try:
            return _dt.datetime.strptime(v.strip(), pf).date()
        except ValueError:
            return None
    return Column(Func("to_date", [_c(col)], impl2, DateType(), nullable=True, fmt=lambda n: "to_date(%s, %s)" % (n[0], format)))


@_reg()
def to_timestamp(col, format=None):
    if format is None:
        def impl(v):
            if isinstance(v, _dt.datetime):
                return v
            if isinstance(v, _dt.date):
                return _dt.datetime(v.year, v.month, v.day)
            return _parse_ts(v) if isinstance(v, str) else None
        return Column(Func("to_timestamp", [_c(col)], impl, TimestampType(), nullable=True))
    pf = _java_fmt(format)

    def impl2(v):
        try:
            return _dt.datetime.strptime(v.strip(), pf)
        except ValueError:
            return None
    return Column(Func("to_timestamp", [_c(col)], impl2, TimestampType(), nullable=True,
                       fmt=lambda n: "to_timestamp(%s, %s)" % (n[0], format)))


def _as_date(v):
    if isinstance(v, _dt.datetime):
        return v.date()
    if isinstance(v, _dt.date):
        return v
    if isinstance(v, str):
        return _parse_date(v)
    return None


def _date_part(name, f, dtype=IntegerType()):
    def builder(col):
        def impl(v):
            d = v if isinstance(v, _dt.datetime) and name in ("hour", "minute", "second") else _as_date(v) if name not in ("hour", "minute", "second") else _parse_ts(v) if isinstance(v, str) else v
            return None if d is None else f(d)
        return Column(Func(name, [_c(col)], impl, dtype, nullable=True))
    builder.__name__ = name
    return builder


year = _reg("year")(_date_part("year", lambda d: d.year))
month = _reg("month")(_date_part("month", lambda d: d.month))
dayofmonth = _reg("dayofmonth")(_date_part("dayofmonth", lambda d: d.day))
dayofweek = _reg("dayofweek")(_date_part("dayofweek", lambda d: (d.isoweekday() % 7) + 1))
dayofyear = _reg("dayofyear")(_date_part("dayofyear", lambda d: d.timetuple().tm_yday))
quarter = _reg("quarter")(_date_part("quarter", lambda d: (d.month - 1) // 3 + 1))
weekofyear = _reg("weekofyear")(_date_part("weekofyear", lambda d: d.isocalendar()[1]))
hour = _reg("hour")(_date_part("hour", lambda d: d.hour))
minute = _reg("minute")(_date_part("minute", lambda d: d.minute))
second = _reg("second")(_date_part("second", lambda d: d.second))


@_reg()
def datediff(end, start):
    def impl(a, b):
        a, b = _as_date(a), _as_date(b)
        if a is None or b is None:
            return None
        return (a - b).days
    return Column(Func("datediff", [_c(end), _c(start)], impl, IntegerType(), nullable=True))


@_reg()
def months_between(date1, date2, roundOff=True):
    def impl(a, b):
        a, b = _as_date(a), _as_date(b)
        if a is None or b is None:
            return None
        v = (a.year - b.year) * 12 + (a.month - b.month) + (a.day - b.day) / 31.0
        return _round_impl(8, _HALF_UP)(v) if roundOff else v
    return Column(Func("months_between", [_c(date1), _c(date2)], impl, DoubleType(), nullable=True,
                       fmt=lambda n: "months_between(%s, %s, %s)" % (n[0], n[1], "true" if roundOff else "false")))


@_reg()
def date_add(start, days):
    return Column(Func("date_add", [_c(start)], lambda v: None if _as_date(v) is None else _as_date(v) + _dt.timedelta(days=days),
                       DateType(), nullable=True, fmt=lambda n: "date_add(%s, %d)" % (n[0], days)))


@_reg()
def date_sub(start, days):
    return Column(Func("date_sub", [_c(start)], lambda v: None if _as_date(v) is None else _as_date(v) - _dt.timedelta(days=days),
                       DateType(), nullable=True, fmt=lambda n: "date_sub(%s, %d)" % (n[0], days)))


@_reg()
def add_months(start, months):
    def impl(v):
        d = _as_date(v)
        if d is None:
            return None
        m = d.month - 1 + months
        y = d.year + m // 12
        m = m % 12 + 1
        import calendar
        return _dt.date(y, m, _bi.min(d.day, calendar.monthrange(y, m)[1]))
    return Column(Func("add_months", [_c(start)], impl, DateType(), nullable=True, fmt=lambda n: "add_months(%s, %d)" % (n[0], months)))


@_reg()
def date_format(date, format):
    pf = _java_fmt(format)

    def impl(v):
        d = v if isinstance(v, (_dt.date, _dt.datetime)) else (_parse_ts(v) if isinstance(v, str) else None)
        if d is None:
            return None
        return d.strftime(pf)
    return Column(Func("date_format", [_c(date)], impl, StringType(), nullable=True, fmt=lambda n: "date_format(%s, %s)" % (n[0], format)))


@_reg()
def current_date():
    today = _dt.date.today()
    return Column(Func("current_date", [], lambda: today, DateType(), nullable=False))


@_reg()
def current_timestamp():
    now = _dt.datetime.now()
    return Column(Func("current_timestamp", [], lambda: now, TimestampType(), nullable=False))


@_reg()
def trunc(date, format):
    fmt = format.lower()

    def impl(v):
        d = _as_date(v)
        if d is None:
            return None
        if fmt in ("year", "yyyy", "yy"):
            return _dt.date(d.year, 1, 1)
        if fmt in ("month", "mon", "mm"):
            return _dt.date(d.year, d.month, 1)
        return None
    return Column(Func("trunc", [_c(date)], impl, DateType(), nullable=True, fmt=lambda n: "trunc(%s, %s)" % (n[0], format)))


# ---------------- arrays ----------------

@_reg()
def explode(col):
    return Column(Explode(_c(col)))


@_reg()
def explode_outer(col):
    return Column(Explode(_c(col), outer=True))


@_reg()
def size(col):
    return Column(Func("size", [_c(col)], lambda v: -1 if v is None else len(v), IntegerType(), null_safe=False, nullable=False))


@_reg()
def array_contains(col, value):
    return Column(Func("array_contains", [_c(col), _e(value)], lambda a, v: v in a, BooleanType()))


@_reg()
def array(*cols):
    cols = _flat(cols)

    def dt(kb):
        t = NullType()
        for k in kb:
            t = _wider(t, k.dtype)
        return ArrayType(t, True)
    return Column(Func("array", [_c(c) for c in cols], lambda *v: list(v), dt, null_safe=False, nullable=False))


@_reg()
def sort_array(col, asc=True):
    def impl(v):
        nn = sorted([x for x in v if x is not None], reverse=not asc)
        nulls = [x for x in v if x is None]
        return nulls + nn if asc else nn + nulls
    return Column(Func("sort_array", [_c(col)], impl, lambda kb: kb[0].dtype,
                       fmt=lambda n: "sort_array(%s, %s)" % (n[0], "true" if asc else "false")))


@_reg()
def array_sort(col):
    return Column(Func("array_sort", [_c(col)], lambda v: sorted([x for x in v if x is not None]) + [x for x in v if x is None],
                       lambda kb: kb[0].dtype, fmt=lambda n: "array_sort(%s, lambdafunction((IF(((left IS NULL) AND (right IS NULL)), 0, (IF((left IS NULL), 1, (IF((right IS NULL), -1, (IF((left < right), -1, (IF((left > right), 1, 0)))))))))), left, right))" % n[0]))


@_reg()
def array_distinct(col):
    return Column(Func("array_distinct", [_c(col)], _collect_set, lambda kb: kb[0].dtype))


@_reg()
def element_at(col, extraction):
    def impl(v):
        if isinstance(v, dict):
            return v.get(extraction)
        if extraction > 0:
            return v[extraction - 1] if extraction <= len(v) else None
        return v[extraction] if -extraction <= len(v) else None
    return Column(Func("element_at", [_c(col)], impl, lambda kb: kb[0].dtype.elementType if isinstance(kb[0].dtype, ArrayType) else kb[0].dtype.valueType,
                       nullable=True, fmt=lambda n: "element_at(%s, %s)" % (n[0], extraction)))


@_reg()
def struct(*cols):
    cols = [_c(c) for c in _flat(cols)]

    def make(kb):
        return StructType([StructField(k.name, k.dtype, k.nullable) for k in kb])
    holder = {}

    def prep(kb):
        holder["names"] = [k.name for k in kb]

    def impl(*vals):
        return _cq._create_row(holder["names"], vals)
    return Column(Func("struct", cols, impl, make, null_safe=False, nullable=False, prep=prep))


# ---------------- aggregates ----------------

@_reg()
def count(col):
    e = _c(col)
    return Column(_count_expr(e))


@_reg()
def countDistinct(col, *cols):
    es = [_c(c) for c in (col,) + cols]
    return Column(Agg("count", es, lambda vals: len([v for v in vals if v is not None and not (isinstance(v, tuple) and _bi.any(x is None for x in v))]),
                      LongType(), distinct=True, nullable=False))


_FN["count_distinct"] = countDistinct
count_distinct = countDistinct
__all__.append("count_distinct")


@_reg()
def approx_count_distinct(col, rsd=None):
    e = _c(col)
    return Column(Agg("approx_count_distinct", [e], lambda vals: len(set(_cq._hkey(v) for v in vals if v is not None)), LongType(), nullable=False))


_FN["approxCountDistinct"] = approx_count_distinct


@_reg("sum")
def _sum(col):
    return Column(_agg_by_name("sum", _c(col)))


@_reg()
def sum_distinct(col):
    e = _agg_by_name("sum", _c(col))
    e.distinct = True
    return Column(e)


_FN["sumDistinct"] = sum_distinct


@_reg()
def avg(col):
    return Column(_agg_by_name("avg", _c(col)))


@_reg()
def mean(col):
    return Column(_agg_by_name("avg", _c(col)))


@_reg("min")
def _min(col):
    return Column(_agg_by_name("min", _c(col)))


@_reg("max")
def _max(col):
    return Column(_agg_by_name("max", _c(col)))


@_reg()
def first(col, ignorenulls=False):
    e = _c(col)
    if ignorenulls:
        return Column(Agg("first", [e], lambda vs: next((v for v in vs if v is not None), None), lambda kb: kb[0].dtype,
                          fmt=lambda n: "first(%s)" % n[0]))
    return Column(Agg("first", [e], lambda vs: vs[0] if vs else None, lambda kb: kb[0].dtype))


@_reg()
def last(col, ignorenulls=False):
    e = _c(col)
    if ignorenulls:
        return Column(Agg("last", [e], lambda vs: next((v for v in reversed(vs) if v is not None), None), lambda kb: kb[0].dtype))
    return Column(Agg("last", [e], lambda vs: vs[-1] if vs else None, lambda kb: kb[0].dtype))


@_reg()
def collect_list(col):
    return Column(_agg_by_name("collect_list", _c(col)))


@_reg()
def collect_set(col):
    return Column(_agg_by_name("collect_set", _c(col)))


@_reg()
def stddev(col):
    return Column(Agg("stddev", [_c(col)], _stddev, DoubleType()))


_FN["stddev_samp"] = stddev
stddev_samp = stddev
__all__.append("stddev_samp")


@_reg()
def variance(col):
    def impl(vals):
        s = _stddev(vals)
        return None if s is None else s * s
    return Column(Agg("variance", [_c(col)], impl, DoubleType()))


@_reg()
def max_by(col, ord):
    def impl(vals):
        best = None
        for v, o in vals:
            if o is not None and (best is None or o > best[1]):
                best = (v, o)
        return None if best is None else best[0]
    return Column(Agg("max_by", [_c(col), _c(ord)], impl, lambda kb: kb[0].dtype))


@_reg()
def min_by(col, ord):
    def impl(vals):
        best = None
        for v, o in vals:
            if o is not None and (best is None or o < best[1]):
                best = (v, o)
        return None if best is None else best[0]
    return Column(Agg("min_by", [_c(col), _c(ord)], impl, lambda kb: kb[0].dtype))


# ---------------- window ----------------

@_reg()
def row_number():
    return Column(WinFunc("row_number"))


@_reg()
def rank():
    return Column(WinFunc("rank"))


@_reg()
def dense_rank():
    return Column(WinFunc("dense_rank"))


@_reg()
def percent_rank():
    return Column(WinFunc("percent_rank"))


@_reg()
def cume_dist():
    return Column(WinFunc("cume_dist"))


@_reg()
def ntile(n):
    return Column(WinFunc("ntile", n=n))


@_reg()
def lag(col, offset=1, default=None):
    return Column(WinFunc("lag", [_c(col)], offset, default))


@_reg()
def lead(col, offset=1, default=None):
    return Column(WinFunc("lead", [_c(col)], offset, default))
`,
  "pyspark._types": String.raw`import datetime as _dt
import decimal as _decimal
import re as _re

__all__ = [
    "DataType", "NullType", "StringType", "BinaryType", "BooleanType", "DateType", "TimestampType",
    "TimestampNTZType", "DecimalType", "DoubleType", "FloatType", "ByteType", "ShortType", "IntegerType",
    "LongType", "ArrayType", "MapType", "StructField", "StructType", "Row",
]


class DataType(object):
    def __repr__(self):
        return self.__class__.__name__ + "()"

    def __hash__(self):
        return hash(str(self))

    def __eq__(self, other):
        return isinstance(other, self.__class__) and self.__dict__ == other.__dict__

    def __ne__(self, other):
        return not self.__eq__(other)

    @classmethod
    def typeName(cls):
        return cls.__name__[:-4].lower()

    def simpleString(self):
        return self.typeName()

    def jsonValue(self):
        return self.typeName()

    def needConversion(self):
        return False


class NullType(DataType):
    @classmethod
    def typeName(cls):
        return "void"


class StringType(DataType):
    pass


class BinaryType(DataType):
    pass


class BooleanType(DataType):
    pass


class DateType(DataType):
    pass


class TimestampType(DataType):
    pass


class TimestampNTZType(DataType):
    @classmethod
    def typeName(cls):
        return "timestamp_ntz"


class DecimalType(DataType):
    def __init__(self, precision=10, scale=0):
        self.precision = precision
        self.scale = scale

    def simpleString(self):
        return "decimal(%d,%d)" % (self.precision, self.scale)

    def typeName(self):
        return self.simpleString()

    def __repr__(self):
        return "DecimalType(%d,%d)" % (self.precision, self.scale)


class DoubleType(DataType):
    pass


class FloatType(DataType):
    pass


class ByteType(DataType):
    def simpleString(self):
        return "tinyint"


class ShortType(DataType):
    def simpleString(self):
        return "smallint"


class IntegerType(DataType):
    def simpleString(self):
        return "int"


class LongType(DataType):
    def simpleString(self):
        return "bigint"


class ArrayType(DataType):
    def __init__(self, elementType, containsNull=True):
        self.elementType = elementType
        self.containsNull = containsNull

    def simpleString(self):
        return "array<%s>" % self.elementType.simpleString()

    def __repr__(self):
        return "ArrayType(%s, %s)" % (self.elementType, str(self.containsNull))


class MapType(DataType):
    def __init__(self, keyType, valueType, valueContainsNull=True):
        self.keyType = keyType
        self.valueType = valueType
        self.valueContainsNull = valueContainsNull

    def simpleString(self):
        return "map<%s,%s>" % (self.keyType.simpleString(), self.valueType.simpleString())

    def __repr__(self):
        return "MapType(%s, %s, %s)" % (self.keyType, self.valueType, str(self.valueContainsNull))


class StructField(DataType):
    def __init__(self, name, dataType, nullable=True, metadata=None):
        self.name = name
        self.dataType = dataType
        self.nullable = nullable
        self.metadata = metadata or {}

    def simpleString(self):
        return "%s:%s" % (self.name, self.dataType.simpleString())

    def __repr__(self):
        return "StructField(%r, %s, %s)" % (self.name, self.dataType, str(self.nullable))

    def typeName(self):
        raise TypeError("StructField does not have typeName. Use typeName on its type explicitly instead.")


class StructType(DataType):
    def __init__(self, fields=None):
        self.fields = list(fields or [])
        self.names = [f.name for f in self.fields]

    def add(self, field, data_type=None, nullable=True, metadata=None):
        if isinstance(field, StructField):
            self.fields.append(field)
        else:
            if isinstance(data_type, str):
                data_type = _parse_datatype_string(data_type)
            self.fields.append(StructField(field, data_type, nullable, metadata))
        self.names = [f.name for f in self.fields]
        return self

    def fieldNames(self):
        return list(self.names)

    def __iter__(self):
        return iter(self.fields)

    def __len__(self):
        return len(self.fields)

    def __getitem__(self, key):
        if isinstance(key, str):
            for f in self.fields:
                if f.name == key:
                    return f
            raise KeyError("No StructField named {0}".format(key))
        if isinstance(key, int):
            return self.fields[key]
        if isinstance(key, slice):
            return StructType(self.fields[key])
        raise TypeError("StructType keys should be strings, integers or slices")

    def simpleString(self):
        return "struct<%s>" % ",".join(f.simpleString() for f in self.fields)

    def __repr__(self):
        return "StructType([%s])" % ", ".join(repr(f) for f in self.fields)

    def treeString(self):
        lines = ["root"]
        _tree(self, " |", lines)
        return "\n".join(lines) + "\n"


def _tree(dt, prefix, lines):
    if isinstance(dt, StructType):
        for f in dt.fields:
            lines.append("%s-- %s: %s (nullable = %s)" % (prefix, f.name, f.dataType.typeName(), str(f.nullable).lower()))
            _tree(f.dataType, prefix + "    |", lines)
    elif isinstance(dt, ArrayType):
        lines.append("%s-- element: %s (containsNull = %s)" % (prefix, dt.elementType.typeName(), str(dt.containsNull).lower()))
        _tree(dt.elementType, prefix + "    |", lines)
    elif isinstance(dt, MapType):
        lines.append("%s-- key: %s" % (prefix, dt.keyType.typeName()))
        _tree(dt.keyType, prefix + "    |", lines)
        lines.append("%s-- value: %s (valueContainsNull = %s)" % (prefix, dt.valueType.typeName(), str(dt.valueContainsNull).lower()))
        _tree(dt.valueType, prefix + "    |", lines)


def _create_row(fields, values):
    row = tuple.__new__(Row, values)
    row.__fields__ = list(fields)
    return row


class Row(tuple):
    def __new__(cls, *args, **kwargs):
        if args and kwargs:
            raise ValueError("Can not use both args and kwargs to create Row")
        if kwargs:
            row = tuple.__new__(cls, list(kwargs.values()))
            row.__fields__ = list(kwargs.keys())
            return row
        return tuple.__new__(cls, args)

    def asDict(self, recursive=False):
        if not hasattr(self, "__fields__"):
            raise TypeError("Cannot convert a Row class into dict")
        if recursive:
            def conv(obj):
                if isinstance(obj, Row):
                    return obj.asDict(True)
                if isinstance(obj, list):
                    return [conv(o) for o in obj]
                if isinstance(obj, dict):
                    return dict((k, conv(v)) for k, v in obj.items())
                return obj
            return dict(zip(self.__fields__, (conv(o) for o in self)))
        return dict(zip(self.__fields__, self))

    def __contains__(self, item):
        if hasattr(self, "__fields__"):
            return item in self.__fields__
        return tuple.__contains__(self, item)

    def __call__(self, *args):
        if len(args) > len(self):
            raise ValueError("Can not create Row with fields %s, expected %d values but got %s" % (self, len(self), args))
        return _create_row(self, args)

    def __getitem__(self, item):
        if isinstance(item, (int, slice)):
            return tuple.__getitem__(self, item)
        try:
            idx = self.__fields__.index(item)
            return tuple.__getitem__(self, idx)
        except IndexError:
            raise KeyError(item)
        except ValueError:
            raise ValueError(item)

    def __getattr__(self, item):
        if item.startswith("__"):
            raise AttributeError(item)
        try:
            idx = self.__fields__.index(item)
            return self[idx]
        except IndexError:
            raise AttributeError(item)
        except ValueError:
            raise AttributeError(item)

    def __reduce__(self):
        if hasattr(self, "__fields__"):
            return (_create_row, (self.__fields__, tuple(self)))
        return tuple.__reduce__(self)

    def __repr__(self):
        if hasattr(self, "__fields__"):
            return "Row(%s)" % ", ".join("%s=%r" % (k, v) for k, v in zip(self.__fields__, tuple(self)))
        return "<Row(%s)>" % ", ".join(repr(field) for field in self)


# ---------- inference ----------

def _infer_type(obj):
    if obj is None:
        return NullType()
    if isinstance(obj, Row) and hasattr(obj, "__fields__"):
        return StructType([StructField(k, _infer_type(v), True) for k, v in zip(obj.__fields__, obj)])
    if isinstance(obj, bool):
        return BooleanType()
    if isinstance(obj, int):
        return LongType()
    if isinstance(obj, float):
        return DoubleType()
    if isinstance(obj, str):
        return StringType()
    if isinstance(obj, _dt.datetime):
        return TimestampType()
    if isinstance(obj, _dt.date):
        return DateType()
    if isinstance(obj, _decimal.Decimal):
        return DecimalType(38, 18)
    if isinstance(obj, (bytes, bytearray)):
        return BinaryType()
    if isinstance(obj, list):
        t = NullType()
        for v in obj:
            t = _merge_type(t, _infer_type(v))
        return ArrayType(t, True)
    if isinstance(obj, dict):
        kt, vt = NullType(), NullType()
        for k, v in obj.items():
            kt = _merge_type(kt, _infer_type(k))
            vt = _merge_type(vt, _infer_type(v))
        return MapType(kt, vt, True)
    raise TypeError("[UNSUPPORTED_DATA_TYPE_FOR_ARROW_CONVERSION] not supported type: %s" % type(obj))


def _merge_type(a, b, name=None):
    if isinstance(a, NullType):
        return b
    if isinstance(b, NullType):
        return a
    if isinstance(a, StructType) and isinstance(b, StructType):
        bf = dict((f.name, f.dataType) for f in b.fields)
        fields = [StructField(f.name, _merge_type(f.dataType, bf.get(f.name, NullType()), f.name)) for f in a.fields]
        names = set(f.name for f in a.fields)
        for f in b.fields:
            if f.name not in names:
                fields.append(StructField(f.name, f.dataType))
        return StructType(fields)
    if isinstance(a, ArrayType) and isinstance(b, ArrayType):
        return ArrayType(_merge_type(a.elementType, b.elementType), True)
    if isinstance(a, MapType) and isinstance(b, MapType):
        return MapType(_merge_type(a.keyType, b.keyType), _merge_type(a.valueType, b.valueType), True)
    if type(a) is not type(b):
        msg = "[CANNOT_MERGE_TYPE] Can not merge type \x60%s\x60 and \x60%s\x60." % (type(a).__name__, type(b).__name__)
        if name:
            msg = "field %s: %s" % (name, msg)
        raise TypeError(msg)
    return a


# ---------- DDL parsing ----------

_SIMPLE = {
    "string": StringType, "varchar": StringType, "char": StringType, "int": IntegerType, "integer": IntegerType,
    "bigint": LongType, "long": LongType, "smallint": ShortType, "short": ShortType, "tinyint": ByteType,
    "byte": ByteType, "double": DoubleType, "float": FloatType, "real": FloatType, "boolean": BooleanType,
    "bool": BooleanType, "date": DateType, "timestamp": TimestampType, "timestamp_ntz": TimestampNTZType,
    "binary": BinaryType, "void": NullType, "null": NullType,
}


def _split_top(s, sep=","):
    parts, depth, cur = [], 0, ""
    for ch in s:
        if ch in "<(":
            depth += 1
        elif ch in ">)":
            depth -= 1
        if ch == sep and depth == 0:
            parts.append(cur)
            cur = ""
        else:
            cur += ch
    if cur.strip():
        parts.append(cur)
    return parts


def _parse_type(s):
    s = s.strip()
    low = s.lower()
    m = _re.match(r"^(varchar|char)\s*\(\s*\d+\s*\)$", low)
    if m:
        return StringType()
    if low in _SIMPLE:
        return _SIMPLE[low]()
    m = _re.match(r"^decimal\s*(?:\(\s*(\d+)\s*(?:,\s*(\d+)\s*)?\))?$", low)
    if m:
        return DecimalType(int(m.group(1) or 10), int(m.group(2) or 0))
    if low.startswith("array<") and low.endswith(">"):
        return ArrayType(_parse_type(s[6:-1]), True)
    if low.startswith("map<") and low.endswith(">"):
        k, v = _split_top(s[4:-1])
        return MapType(_parse_type(k), _parse_type(v), True)
    if low.startswith("struct<") and low.endswith(">"):
        return _parse_fields(s[7:-1])
    raise ValueError("[PARSE_SYNTAX_ERROR] Syntax error at or near '%s'." % s)


def _parse_fields(s):
    fields = []
    for part in _split_top(s):
        part = part.strip()
        m = _re.match(r"^\x60?([A-Za-z_][A-Za-z0-9_]*)\x60?\s*:?\s+(.+?)(\s+NOT\s+NULL)?$", part, _re.I | _re.S)
        if not m:
            m = _re.match(r"^\x60?([A-Za-z_][A-Za-z0-9_]*)\x60?\s*:\s*(.+?)(\s+NOT\s+NULL)?$", part, _re.I | _re.S)
        if not m:
            raise ValueError("[PARSE_SYNTAX_ERROR] Syntax error at or near '%s'." % part)
        fields.append(StructField(m.group(1), _parse_type(m.group(2)), not m.group(3)))
    return StructType(fields)


def _parse_datatype_string(s):
    s = s.strip()
    try:
        return _parse_type(s)
    except ValueError:
        pass
    return _parse_fields(s)


# ---------- verification ----------

def _verify(name, dt, obj, nullable=True):
    if obj is None:
        if not nullable:
            raise ValueError("[FIELD_NOT_NULLABLE_WITH_NAME] field %s: This field is not nullable, but got None." % name)
        return
    ok = True
    if isinstance(dt, (LongType, IntegerType, ShortType, ByteType)):
        ok = isinstance(obj, int) and not isinstance(obj, bool)
    elif isinstance(dt, (DoubleType, FloatType)):
        ok = isinstance(obj, float)
    elif isinstance(dt, StringType):
        ok = isinstance(obj, str)
    elif isinstance(dt, BooleanType):
        ok = isinstance(obj, bool)
    elif isinstance(dt, TimestampType):
        ok = isinstance(obj, _dt.datetime)
    elif isinstance(dt, DateType):
        ok = isinstance(obj, _dt.date)
    elif isinstance(dt, DecimalType):
        ok = isinstance(obj, _decimal.Decimal)
    elif isinstance(dt, ArrayType):
        ok = isinstance(obj, (list, tuple))
        if ok:
            for v in obj:
                _verify(name, dt.elementType, v, dt.containsNull)
    elif isinstance(dt, MapType):
        ok = isinstance(obj, dict)
    elif isinstance(dt, StructType):
        ok = isinstance(obj, (tuple, list, dict, Row))
    if not ok:
        raise TypeError("[FIELD_DATA_TYPE_UNACCEPTABLE_WITH_NAME] field %s: %r can not accept object %r in type %s." % (name, dt, obj, type(obj)))
    if isinstance(dt, IntegerType) and not (-2147483648 <= obj <= 2147483647):
        raise ValueError("[VALUE_OUT_OF_BOUNDS] Value for \x60obj\x60 must be between -2147483648 and 2147483647 (inclusive), got %d" % obj)
`,
  "pyspark.context": String.raw`from pyspark._cq import SparkContext
`,
  "pyspark.errors": String.raw`from pyspark._cq import AnalysisException, ParseException, PySparkException, PySparkTypeError, PySparkValueError
`,
  "pyspark": String.raw`"""PySpark (CodeQuest built-in local simulator, API-compatible with PySpark 3.5)."""
from pyspark._cq import SparkContext, SparkConf, StorageLevel, RDD, Broadcast, Accumulator, SPARK_VERSION
from pyspark._types import Row
import pyspark._functions

__version__ = SPARK_VERSION
`,
  "pyspark.rdd": String.raw`from pyspark._cq import RDD
`,
  "pyspark.sql.column": String.raw`from pyspark._cq import Column
`,
  "pyspark.sql.dataframe": String.raw`from pyspark._cq import DataFrame, DataFrameNaFunctions
`,
  "pyspark.sql.functions": String.raw`from pyspark._functions import *
from pyspark._functions import __all__
from pyspark._cq import Column
from pyspark.sql.window import Window
`,
  "pyspark.sql": String.raw`from pyspark._cq import (SparkSession, DataFrame, Column, GroupedData, DataFrameReader, DataFrameWriter,
                         DataFrameNaFunctions, Window, WindowSpec, Catalog, AnalysisException)
from pyspark._types import Row
import pyspark._functions

SQLContext = SparkSession
`,
  "pyspark.sql.session": String.raw`from pyspark._cq import SparkSession
`,
  "pyspark.sql.types": String.raw`from pyspark._types import *
from pyspark._types import __all__
`,
  "pyspark.sql.utils": String.raw`from pyspark._cq import AnalysisException, ParseException
`,
  "pyspark.sql.window": String.raw`from pyspark._cq import Window, WindowSpec
`,
  "pyspark.storagelevel": String.raw`from pyspark._cq import StorageLevel
`,
};
