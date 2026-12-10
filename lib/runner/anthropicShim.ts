/**
 * An offline, deterministic stand-in for the Anthropic Python SDK (`import anthropic`) so
 * AI Engineering lessons run in Pyodide with no network or API key. Same request and
 * response shapes as the real SDK; replies come from a scripted local model.
 * Keyed by module name; registered through lib/runner/pyModules.ts.
 *
 * Lesson-only controls live in `anthropic.offline` (not part of the real SDK):
 *   anthropic.offline.reply(text=..., json=..., stop_reason=..., thinking=...)  queue a reply
 *   anthropic.offline.tool_call(name, input, text=None, id=None)                 queue a tool call
 *   anthropic.offline.tool_calls([(name, input), ...], text=None)                queue parallel calls
 *   anthropic.offline.refusal(text="")                                           queue a refusal
 *   anthropic.offline.fail(anthropic.RateLimitError, message=None, times=1)      queue failures
 *   anthropic.offline.on("keyword", text=..., json=..., tool_call=(name, input)) standing rule
 *   anthropic.offline.requests        every messages.create / messages.stream call (plain dicts)
 *   anthropic.offline.token_count_requests, .attempts, .retries, .sleeps, .count_tokens(text)
 */

const ANTHROPIC_SOURCE = String.raw`
"""
anthropic (offline edition): a deterministic stand-in for the Anthropic Python SDK.

Your code talks to it exactly like the real SDK:

    import anthropic
    client = anthropic.Anthropic()
    message = client.messages.create(
        model="claude-opus-5-5",
        max_tokens=1024,
        messages=[{"role": "user", "content": "Hello"}],
    )

There is no network and no API key. Replies come from a small rule-based local model, or
from replies a lesson queues through anthropic.offline (which is NOT part of the real SDK).

Token counting approximation: ceil(len(text) / 4) tokens per piece of text, plus 3 tokens
per message. Tool definitions count as the length of their JSON.
"""
import json as _json
import re as _re

__version__ = "0.0.0+offline"
DEFAULT_MAX_RETRIES = 2
DEFAULT_TIMEOUT = 600.0

# ------------------------------------------------------------------ errors


class AnthropicError(Exception):
    pass


class APIError(AnthropicError):
    def __init__(self, message="", request=None, *, body=None):
        super().__init__(message)
        self.message = message
        self.request = request
        self.body = body


class _Response:
    def __init__(self, status_code, headers=None):
        self.status_code = status_code
        self.headers = dict(headers or {})

    def __repr__(self):
        return "<Response [%d]>" % self.status_code


_DEFAULT_MESSAGES = {
    400: "Invalid request.",
    401: "invalid x-api-key",
    403: "Your API key does not have permission to use the specified resource.",
    404: "The requested resource could not be found.",
    409: "Conflict.",
    413: "Request exceeds the maximum allowed number of bytes.",
    422: "Unprocessable entity.",
    429: "Number of request tokens has exceeded your per-minute rate limit.",
    500: "Internal server error.",
    529: "Overloaded",
}


class APIStatusError(APIError):
    status_code = 500
    _error_type = "api_error"

    def __init__(self, message="", *, response=None, body=None, status_code=None):
        code = status_code or (response.status_code if response is not None else None) or type(self).status_code
        if response is None:
            response = _Response(code)
        text = message or _DEFAULT_MESSAGES.get(code, "API error")
        etype = "overloaded_error" if code == 529 else self._error_type
        if body is None:
            body = {"type": "error", "error": {"type": etype, "message": text}}
        super().__init__("Error code: %d - %s" % (code, body), body=body)
        self.status_code = code
        self.response = response
        self.request_id = "req_01OFFLINE"


class BadRequestError(APIStatusError):
    status_code = 400
    _error_type = "invalid_request_error"


class AuthenticationError(APIStatusError):
    status_code = 401
    _error_type = "authentication_error"


class PermissionDeniedError(APIStatusError):
    status_code = 403
    _error_type = "permission_error"


class NotFoundError(APIStatusError):
    status_code = 404
    _error_type = "not_found_error"


class ConflictError(APIStatusError):
    status_code = 409
    _error_type = "conflict_error"


class RequestTooLargeError(APIStatusError):
    status_code = 413
    _error_type = "request_too_large"


class UnprocessableEntityError(APIStatusError):
    status_code = 422
    _error_type = "invalid_request_error"


class RateLimitError(APIStatusError):
    status_code = 429
    _error_type = "rate_limit_error"


class InternalServerError(APIStatusError):
    status_code = 500
    _error_type = "api_error"


class APIConnectionError(APIError):
    def __init__(self, *, message="Connection error.", request=None):
        super().__init__(message, request)


class APITimeoutError(APIConnectionError):
    def __init__(self, request=None):
        super().__init__(message="Request timed out.", request=request)


def _bad(message):
    return BadRequestError(message)


def _retryable(err):
    if isinstance(err, APIConnectionError):
        return True
    if isinstance(err, APIStatusError):
        return err.status_code in (408, 409, 429) or err.status_code >= 500
    return False

# ------------------------------------------------------------------ response types


def _dump(value, exclude_none=False):
    if isinstance(value, BaseModel):
        return value.model_dump(exclude_none=exclude_none)
    if isinstance(value, dict):
        return {k: _dump(v, exclude_none) for k, v in value.items()}
    if isinstance(value, (list, tuple)):
        return [_dump(v, exclude_none) for v in value]
    return value


class BaseModel:
    _fields = ()

    def __init__(self, **kw):
        for f in self._fields:
            setattr(self, f, kw.get(f))

    def model_dump(self, *, exclude_none=False, **_ignored):
        out = {}
        for f in self._fields:
            v = _dump(getattr(self, f, None), exclude_none)
            if exclude_none and v is None:
                continue
            out[f] = v
        return out

    def to_dict(self, **kw):
        return self.model_dump(exclude_none=True)

    def model_dump_json(self, *, indent=None, **_ignored):
        return _json.dumps(self.model_dump(), indent=indent)

    def to_json(self, *, indent=2, **_ignored):
        return _json.dumps(self.model_dump(exclude_none=True), indent=indent)

    def __repr__(self):
        parts = ", ".join("%s=%r" % (f, getattr(self, f, None)) for f in self._fields)
        return "%s(%s)" % (type(self).__name__, parts)

    def __eq__(self, other):
        return type(self) is type(other) and self.model_dump() == other.model_dump()


class TextBlock(BaseModel):
    _fields = ("citations", "text", "type")

    def __init__(self, **kw):
        kw.setdefault("type", "text")
        super().__init__(**kw)


class ToolUseBlock(BaseModel):
    _fields = ("id", "input", "name", "type")

    def __init__(self, **kw):
        kw.setdefault("type", "tool_use")
        super().__init__(**kw)


class ThinkingBlock(BaseModel):
    _fields = ("signature", "thinking", "type")

    def __init__(self, **kw):
        kw.setdefault("type", "thinking")
        super().__init__(**kw)


class RedactedThinkingBlock(BaseModel):
    _fields = ("data", "type")

    def __init__(self, **kw):
        kw.setdefault("type", "redacted_thinking")
        super().__init__(**kw)


class Usage(BaseModel):
    _fields = ("cache_creation_input_tokens", "cache_read_input_tokens", "input_tokens", "output_tokens")


class Message(BaseModel):
    _fields = ("id", "content", "model", "role", "stop_reason", "stop_sequence", "type", "usage")


class MessageTokensCount(BaseModel):
    _fields = ("input_tokens",)


class ModelInfo(BaseModel):
    _fields = ("id", "created_at", "display_name", "type")


class _Obj:
    """Plain attribute bag used for streaming events."""

    def __init__(self, **kw):
        self.__dict__.update(kw)

    def __repr__(self):
        return "%s(%s)" % (type(self).__name__, ", ".join("%s=%r" % kv for kv in self.__dict__.items()))


def _block_from_dict(d):
    t = d.get("type")
    if t == "text":
        return TextBlock(text=d.get("text", ""), citations=d.get("citations"))
    if t == "tool_use":
        return ToolUseBlock(id=d["id"], name=d["name"], input=dict(d.get("input") or {}))
    if t == "thinking":
        return ThinkingBlock(thinking=d.get("thinking", ""), signature=d.get("signature", "sig_offline"))
    return TextBlock(text=str(d))

# ------------------------------------------------------------------ models

_CURRENT = ("claude-opus-5-5", "claude-sonnet-5-5", "claude-haiku-5-5", "claude-fable-5-2")
_NO_FORCED_TOOLS = ("claude-opus-5-5", "claude-sonnet-5-5", "claude-fable-5-2")
_MODELS = {
    "claude-opus-5-5": "Claude Opus 5.5",
    "claude-sonnet-5-5": "Claude Sonnet 5.5",
    "claude-haiku-5-5": "Claude Haiku 5.5",
    "claude-fable-5-2": "Claude Fable 5.2",
    "claude-opus-5": "Claude Opus 5",
    "claude-sonnet-5": "Claude Sonnet 5",
    "claude-opus-4-8": "Claude Opus 4.8",
    "claude-haiku-4-5": "Claude Haiku 4.5",
}
_MAX_OUTPUT = 128000
_CONTEXT_LIMIT = 1000000
_EFFORTS = ("low", "medium", "high", "xhigh", "max")
_TOOL_NAME = _re.compile(r"^[a-zA-Z0-9_-]{1,64}$")
_BLOCK_TYPES = ("text", "image", "document", "tool_use", "tool_result", "thinking", "redacted_thinking",
                "search_result", "server_tool_use", "web_search_tool_result")


def _tokens(text):
    text = text or ""
    return (len(text) + 3) // 4

# ------------------------------------------------------------------ request helpers


def _plain(value):
    if isinstance(value, BaseModel):
        return value.model_dump(exclude_none=True)
    if isinstance(value, dict):
        return {k: _plain(v) for k, v in value.items()}
    if isinstance(value, (list, tuple)):
        return [_plain(v) for v in value]
    return value


def _text_of(content):
    if content is None:
        return ""
    if isinstance(content, str):
        return content
    parts = []
    for b in content:
        if isinstance(b, dict) and b.get("type") == "text":
            parts.append(b.get("text", ""))
    return "\n".join(parts)


def _system_text(system):
    if system is None:
        return ""
    if isinstance(system, str):
        return system
    return _text_of(system)


def _last_user_text(req):
    for m in reversed(req["messages"]):
        if m.get("role") == "user":
            return _text_of(m.get("content"))
    return ""


def _check_schema_objects(schema, path):
    if isinstance(schema, dict):
        if schema.get("type") == "object" or "properties" in schema:
            if schema.get("additionalProperties", True) is not False:
                raise _bad("output_config.format.schema%s: For 'object' type, 'additionalProperties' must be explicitly set to false" % path)
        for key, sub in schema.items():
            if key == "properties" and isinstance(sub, dict):
                for name, s in sub.items():
                    _check_schema_objects(s, path + ".properties." + name)
            elif key in ("items", "anyOf", "allOf", "oneOf", "$defs", "definitions"):
                if isinstance(sub, list):
                    for i, s in enumerate(sub):
                        _check_schema_objects(s, "%s.%s.%d" % (path, key, i))
                elif isinstance(sub, dict) and key in ("$defs", "definitions"):
                    for name, s in sub.items():
                        _check_schema_objects(s, "%s.%s.%s" % (path, key, name))
                else:
                    _check_schema_objects(sub, path + "." + key)


def _validate(req, counting=False):
    model = req.get("model")
    if not isinstance(model, str):
        raise _bad("model: Input should be a valid string")
    if model not in _MODELS:
        raise NotFoundError("model: %s" % model)
    current = model in _CURRENT
    if not counting:
        mt = req.get("max_tokens")
        if not isinstance(mt, int) or isinstance(mt, bool) or mt < 1:
            raise _bad("max_tokens: Input should be an integer greater than or equal to 1")
        if mt > _MAX_OUTPUT:
            raise _bad("max_tokens: %d > %d, which is the maximum allowed number of output tokens for %s" % (mt, _MAX_OUTPUT, model))
    for p in ("temperature", "top_p", "top_k"):
        if p in req:
            raise _bad("%s: this sampling parameter is not supported on the current API version. Remove it from the request." % p)
    system = req.get("system")
    if system is not None:
        if isinstance(system, list):
            for i, b in enumerate(system):
                if not isinstance(b, dict) or b.get("type") != "text" or not isinstance(b.get("text"), str):
                    raise _bad("system.%d: system blocks must be text blocks like {'type': 'text', 'text': '...'}" % i)
        elif not isinstance(system, str):
            raise _bad("system: Input should be a valid string or a list of text blocks")
    tools = req.get("tools")
    names = []
    if tools is not None:
        if not isinstance(tools, list):
            raise _bad("tools: Input should be a valid list")
        for i, t in enumerate(tools):
            if not isinstance(t, dict):
                raise _bad("tools.%d: Input should be a valid dictionary" % i)
            if "type" in t and t.get("type") not in ("custom",):
                names.append(t.get("name"))
                continue
            name = t.get("name")
            if not isinstance(name, str) or not _TOOL_NAME.match(name):
                raise _bad("tools.%d.name: String should match pattern '^[a-zA-Z0-9_-]{1,64}$'" % i)
            if name in names:
                raise _bad("tools: Tool names must be unique (duplicate: %s)" % name)
            schema = t.get("input_schema")
            if not isinstance(schema, dict):
                raise _bad("tools.%d.input_schema: Field required" % i)
            if schema.get("type") != "object":
                raise _bad("tools.%d.input_schema.type: Input should be 'object'" % i)
            for k in t:
                if k not in ("name", "description", "input_schema", "strict", "cache_control", "type", "input_examples"):
                    raise _bad("tools.%d.%s: Extra inputs are not permitted" % (i, k))
            names.append(name)
    choice = req.get("tool_choice")
    if choice is not None:
        if not isinstance(choice, dict) or choice.get("type") not in ("auto", "any", "tool", "none"):
            raise _bad("tool_choice: Input should be {'type': 'auto'}, {'type': 'any'}, {'type': 'tool', 'name': ...} or {'type': 'none'}")
        if choice["type"] != "none" and not tools:
            raise _bad("tool_choice: tool_choice may only be specified while providing tools")
        if choice["type"] in ("any", "tool") and model in _NO_FORCED_TOOLS:
            raise _bad("tool_choice: type '%s' is not supported with %s. Use {'type': 'auto'} and tell the model in the prompt when to use the tool." % (choice["type"], model))
        if choice["type"] == "tool" and choice.get("name") not in names:
            raise _bad("tool_choice.name: no tool named %r was provided" % choice.get("name"))
    thinking = req.get("thinking")
    if thinking is not None:
        ttype = thinking.get("type") if isinstance(thinking, dict) else None
        if ttype not in ("adaptive", "disabled", "enabled"):
            raise _bad("thinking: Input should be {'type': 'adaptive'} or {'type': 'disabled'}")
        if ttype == "enabled":
            if current:
                raise _bad("thinking: type 'enabled' with budget_tokens is not supported on %s. Use thinking={'type': 'adaptive'} instead." % model)
            bt = thinking.get("budget_tokens")
            if not isinstance(bt, int) or bt < 1024 or (not counting and bt >= req.get("max_tokens", 0)):
                raise _bad("thinking.budget_tokens: must be at least 1024 and less than max_tokens")
    oc = req.get("output_config")
    if oc is not None:
        if not isinstance(oc, dict):
            raise _bad("output_config: Input should be a valid dictionary")
        for k in oc:
            if k not in ("effort", "format"):
                raise _bad("output_config.%s: Extra inputs are not permitted" % k)
        if "effort" in oc and oc["effort"] not in _EFFORTS:
            raise _bad("output_config.effort: Input should be 'low', 'medium', 'high', 'xhigh' or 'max'")
        if "format" in oc:
            fmt = oc["format"]
            if not isinstance(fmt, dict) or fmt.get("type") != "json_schema" or not isinstance(fmt.get("schema"), dict):
                raise _bad("output_config.format: Input should be {'type': 'json_schema', 'schema': {...}}")
            _check_schema_objects(fmt["schema"], "")
    stops = req.get("stop_sequences")
    if stops is not None:
        if not isinstance(stops, list) or not all(isinstance(s, str) and s.strip() for s in stops):
            raise _bad("stop_sequences: each stop sequence must be a string containing non-whitespace characters")
    md = req.get("metadata")
    if md is not None:
        if not isinstance(md, dict) or any(k != "user_id" for k in md):
            raise _bad("metadata: only 'user_id' is allowed")

    messages = req.get("messages")
    if not isinstance(messages, list) or not messages:
        raise _bad("messages: at least one message is required")
    pending_ids = None
    uses_tools = False
    for i, m in enumerate(messages):
        if not isinstance(m, dict):
            raise _bad("messages.%d: Input should be a valid dictionary like {'role': 'user', 'content': '...'}" % i)
        role = m.get("role")
        if role not in ("user", "assistant"):
            raise _bad("messages.%d.role: Input should be 'user' or 'assistant'" % i)
        if i == 0 and role != "user":
            raise _bad("messages.0.role: the first message must use the 'user' role")
        for k in m:
            if k not in ("role", "content"):
                raise _bad("messages.%d.%s: Extra inputs are not permitted" % (i, k))
        content = m.get("content")
        if "content" not in m:
            raise _bad("messages.%d.content: Field required" % i)
        blocks = [{"type": "text", "text": content}] if isinstance(content, str) else content
        if not isinstance(blocks, list):
            raise _bad("messages.%d.content: Input should be a valid string or a list of content blocks" % i)
        if not blocks:
            raise _bad("messages.%d: all messages must have non-empty content" % i)
        ids_here = []
        results_here = []
        for j, b in enumerate(blocks):
            if not isinstance(b, dict) or b.get("type") not in _BLOCK_TYPES:
                raise _bad("messages.%d.content.%d: Input tag does not match any of the expected block types" % (i, j))
            t = b["type"]
            if t == "text":
                if not isinstance(b.get("text"), str) or not b["text"]:
                    raise _bad("messages.%d.content.%d.text: text content blocks must be non-empty" % (i, j))
            elif t == "tool_use":
                uses_tools = True
                if role != "assistant":
                    raise _bad("messages.%d.content.%d: tool_use blocks can only appear in assistant messages" % (i, j))
                if not isinstance(b.get("input"), dict) or not b.get("id") or not b.get("name"):
                    raise _bad("messages.%d.content.%d: tool_use blocks need 'id', 'name' and an 'input' dictionary" % (i, j))
                ids_here.append(b["id"])
            elif t == "tool_result":
                uses_tools = True
                if role != "user":
                    raise _bad("messages.%d.content.%d: tool_result blocks can only appear in user messages" % (i, j))
                c = b.get("content", "")
                if not (isinstance(c, (str, list))):
                    raise _bad("messages.%d.content.%d.content: Input should be a string or a list of content blocks" % (i, j))
                results_here.append((j, b.get("tool_use_id")))
        if pending_ids is not None:
            answered = [rid for _, rid in results_here]
            missing = [x for x in pending_ids if x not in answered]
            if role != "user" or missing:
                raise _bad("messages.%d: tool_use ids were found without tool_result blocks immediately after: %s. Each tool_use block must have a corresponding tool_result block in the next message." % (i - 1, ", ".join(missing or pending_ids)))
        for j, rid in results_here:
            if pending_ids is None or rid not in pending_ids:
                raise _bad("messages.%d.content.%d: unexpected tool_use_id found in tool_result blocks: %s. Each tool_result block must have a corresponding tool_use block in the previous message." % (i, j, rid))
        pending_ids = ids_here or None
    if messages[-1].get("role") == "assistant" and current:
        raise _bad("messages: This model does not support assistant message prefill. The conversation must end with a user message.")
    if uses_tools and not tools:
        raise _bad("Requests which include tool_use or tool_result blocks must define tools.")

# ------------------------------------------------------------------ token accounting


def _components(req):
    """(tokens, cache_marked, fingerprint) for every piece of the prompt, in prompt order."""
    out = []
    for t in req.get("tools") or []:
        clean = {k: v for k, v in t.items() if k != "cache_control"}
        fp = _json.dumps(clean, sort_keys=True)
        out.append((_tokens(fp), "cache_control" in t, fp))
    system = req.get("system")
    if isinstance(system, str):
        out.append((_tokens(system), False, "S:" + system))
    elif isinstance(system, list):
        for b in system:
            out.append((_tokens(b.get("text", "")), "cache_control" in b, "S:" + b.get("text", "")))
    for m in req["messages"]:
        content = m["content"]
        blocks = [{"type": "text", "text": content}] if isinstance(content, str) else content
        first = True
        for b in blocks:
            t = b.get("type")
            if t == "text":
                text = b.get("text", "")
            elif t == "tool_use":
                text = b.get("name", "") + _json.dumps(b.get("input", {}), sort_keys=True)
            elif t == "tool_result":
                c = b.get("content", "")
                text = c if isinstance(c, str) else _text_of(c)
            elif t in ("thinking", "redacted_thinking"):
                text = ""
            else:
                text = _json.dumps(b, sort_keys=True)
            n = _tokens(text) + (3 if first else 0)
            first = False
            fp = m["role"] + ":" + _json.dumps({k: v for k, v in b.items() if k != "cache_control"}, sort_keys=True)
            out.append((n, "cache_control" in b, fp))
    if "cache_control" in req and out:
        n, _, fp = out[-1]
        out[-1] = (n, True, fp)
    return out

# ------------------------------------------------------------------ the local "model"

_STOP = set("a an the and or but if of to in on at for from by with about is are was were be been am do does did "
            "what whats which who whom whose when where why how can could would should will shall may might must "
            "i me my you your we our they them their he she it its this that these those there here please tell "
            "show give get got have has had not no yes so than then just also any some all into out up down over "
            "much many more most very".split())
_POSITIVE = ("love", "great", "excellent", "amazing", "happy", "good", "fantastic", "wonderful", "perfect", "best", "fast", "helpful", "thanks", "thank")
_NEGATIVE = ("hate", "terrible", "awful", "bad", "broken", "worst", "angry", "slow", "refund", "disappointed", "poor", "never", "useless", "late")
_CAPITALS = {"france": "Paris", "japan": "Tokyo", "italy": "Rome", "germany": "Berlin", "spain": "Madrid",
             "canada": "Ottawa", "australia": "Canberra", "brazil": "Brasilia", "egypt": "Cairo",
             "kenya": "Nairobi", "india": "New Delhi", "mexico": "Mexico City", "philippines": "Manila"}
_QUESTION_WORDS = set("What Who How When Where Why Is Are Can Could Would Should Please The I Tell Show Give Do Does "
                      "Hi Hello Hey Find Look Get Check Use Thanks Thank A An My Our It This That Summarize".split())
_STORY = ("Once upon a time, a small robot named Pip lived in a lighthouse by the sea. "
          "Every night Pip polished the great lamp so that ships could find their way home. "
          "One stormy evening the lamp flickered and went dark, and Pip climbed the spiral stairs as fast as its wheels allowed. "
          "Rain hammered the windows while Pip searched the tangled wires for the loose connection. "
          "Far below, a fishing boat tossed on the waves, its crew straining to see the shore. "
          "At last Pip found the broken wire, twisted it back into place, and the lamp blazed to life. "
          "The boat turned toward the light and slipped safely into the harbour. ")


def _words(text):
    return [w for w in _re.findall(r"[a-z0-9]+", (text or "").lower())]


def _content_words(text):
    return set(w for w in _words(text) if len(w) >= 3 and w not in _STOP)


def _sentences(text):
    return [s.strip() for s in _re.split(r"(?<=[.!?])\s+|\n+", text or "") if s.strip()]


def _fmt_num(x):
    if isinstance(x, float) and x.is_integer():
        return str(int(x))
    if isinstance(x, float):
        return ("%.4f" % x).rstrip("0").rstrip(".")
    return str(x)


def _proper_nouns(text):
    m = _re.findall(r"\b(?:in|for|at|to|from|of|about|named|called)\s+([A-Z][a-zA-Z]+(?:\s+[A-Z][a-zA-Z]+)*)", text or "")
    if m:
        return m
    return [w for w in _re.findall(r"\b[A-Z][a-zA-Z]+\b", text or "") if w not in _QUESTION_WORDS]


def _first_number(text):
    m = _re.search(r"-?\d+(?:\.\d+)?", text or "")
    return m.group(0) if m else None


def _guess_string(name, schema, text):
    name = (name or "").lower()
    enum = schema.get("enum")
    if enum:
        low = (text or "").lower()
        for option in enum:
            if isinstance(option, str) and option.lower() in low:
                return option
        if any(str(o).lower() in ("positive", "negative") for o in enum):
            words = _words(text)
            pos = sum(w in _POSITIVE for w in words)
            neg = sum(w in _NEGATIVE for w in words)
            want = "positive" if pos > neg else "negative" if neg > pos else "neutral"
            for option in enum:
                if str(option).lower() == want:
                    return option
        return enum[0]
    quoted = _re.search(r"[\"']([^\"']{2,})[\"']", text or "")
    if any(k in name for k in ("email",)):
        m = _re.search(r"[\w.+-]+@[\w-]+\.[\w.]+", text or "")
        return m.group(0) if m else "unknown@example.com"
    if any(k in name for k in ("id", "number", "code", "sku", "order")):
        m = _re.search(r"#?([A-Za-z]*-?\d[\w-]*)", text or "")
        if m:
            return m.group(1)
    if any(k in name for k in ("query", "question", "text", "topic", "search", "prompt", "message")):
        return quoted.group(1) if quoted else (text or "").strip()
    if any(k in name for k in ("summary", "answer", "description", "reason", "explanation", "title")):
        s = _sentences(text)
        return " ".join((s[0] if s else "").split()[:20]) or "No details provided."
    if quoted:
        return quoted.group(1)
    nouns = _proper_nouns(text)
    if nouns:
        return nouns[0]
    return (text or "").strip()[:60] or "unknown"


def _example(schema, text, name=None):
    if not isinstance(schema, dict):
        return None
    if "const" in schema:
        return schema["const"]
    if "enum" in schema and schema.get("type") != "string":
        return schema["enum"][0]
    t = schema.get("type")
    if isinstance(t, list):
        t = next((x for x in t if x != "null"), "null")
    if t is None and "anyOf" in schema:
        return _example(schema["anyOf"][0], text, name)
    if t == "object" or "properties" in schema:
        return {k: _example(s, text, k) for k, s in (schema.get("properties") or {}).items()}
    if t == "array":
        n = max(1, schema.get("minItems", 1))
        return [_example(schema.get("items", {"type": "string"}), text, name) for _ in range(n)]
    if t == "string":
        return _guess_string(name, schema, text)
    if t in ("integer", "number"):
        raw = _first_number(text)
        value = float(raw) if raw is not None else float(schema.get("minimum", 0))
        if "minimum" in schema:
            value = max(value, schema["minimum"])
        if "maximum" in schema:
            value = min(value, schema["maximum"])
        return int(value) if t == "integer" else value
    if t == "boolean":
        return False
    return None


def _pick_tool(tools, text):
    generic = set("get set fetch lookup look find search list create make run tool call check info data current do the".split())
    words = _words(text)
    best, best_score = None, 0
    for t in tools:
        name = t.get("name") or ""
        if "input_schema" not in t:
            continue
        parts = [p.lower() for p in _re.findall(r"[A-Z]?[a-z]+|[0-9]+", name)]
        keys = [p for p in parts if p not in generic and len(p) >= 3]
        score = 0
        for k in keys:
            stem = k[:5] if len(k) > 5 else k
            if any(w.startswith(stem) for w in words):
                score += 1
        if score > best_score:
            best, best_score = t, score
    return best


def _tool_input(tool, text):
    schema = tool.get("input_schema") or {}
    props = schema.get("properties") or {}
    wanted = schema.get("required") or list(props)
    out = {}
    for k in wanted:
        s = props.get(k, {"type": "string"})
        if s.get("type") == "string":
            if any(x in k.lower() for x in ("city", "location", "place", "country", "town")):
                nouns = _proper_nouns(text)
                out[k] = nouns[0] if nouns else _guess_string(k, s, text)
            else:
                out[k] = _guess_string(k, s, text)
        else:
            out[k] = _example(s, text, k)
    return out


def _context_answer(source, question):
    m = _re.search(r"<(context|documents?|docs)>(.*?)</\1>", source, _re.S | _re.I)
    if m:
        context = m.group(2)
    else:
        m = _re.search(r"Context:\s*(.*?)(?:\n\s*Question:|$)", source, _re.S | _re.I)
        context = m.group(1) if m else ""
    if not context.strip():
        return None
    qwords = _content_words(question)
    best, best_score = None, 0
    for s in _sentences(_re.sub(r"<[^>]+>", "\n", context)):
        score = len(qwords & _content_words(s))
        if score > best_score:
            best, best_score = s, score
    if best is None:
        return "I don't know based on the provided context."
    return best


def _answer(req, text):
    system = _system_text(req.get("system"))
    low = text.lower().strip()
    history = [_text_of(m.get("content")) for m in req["messages"][:-1] if m.get("role") == "user"]
    reply = None

    qm = _re.search(r"<question>(.*?)</question>", text, _re.S | _re.I) or _re.search(r"Question:\s*(.*)$", text, _re.S | _re.I)
    question = qm.group(1).strip() if qm else text
    if _re.search(r"<(context|documents?|docs)>|Context:", text + "\n" + system, _re.I):
        reply = _context_answer(text, question) or _context_answer(system, question)
    if reply is None:
        name = _re.search(r"\bmy name is ([A-Z]?[a-zA-Z]+)", text, _re.I)
        if name:
            reply = "Nice to meet you, %s!" % name.group(1).capitalize()
        elif _re.search(r"\bwhat(?:'s| is) my name\b", low):
            known = None
            for h in history:
                mm = _re.search(r"\bmy name is ([A-Z]?[a-zA-Z]+)", h, _re.I)
                if mm:
                    known = mm.group(1).capitalize()
            reply = ("Your name is %s." % known) if known else "I don't know your name yet. You haven't told me in this conversation."
    if reply is None and _re.search(r"\b(sentiment)\b", low):
        body = text.split(":", 1)[1] if ":" in text else text
        words = _words(body)
        pos = sum(w in _POSITIVE for w in words)
        neg = sum(w in _NEGATIVE for w in words)
        reply = "positive" if pos > neg else "negative" if neg > pos else "neutral"
    if reply is None and _re.match(r"^(summari[sz]e|tl;dr)", low):
        body = text.split(":", 1)[1] if ":" in text else text.split("\n", 1)[-1]
        s = _sentences(body)
        reply = " ".join((s[0] if s else body).split()[:30])
    if reply is None:
        mm = _re.search(r"(-?\d+(?:\.\d+)?)\s*([-+*/x])\s*(-?\d+(?:\.\d+)?)", text)
        if mm and _re.search(r"\b(what|calculate|compute|how much)\b|\?", low):
            a, op, b = float(mm.group(1)), mm.group(2), float(mm.group(3))
            if op == "/" and b == 0:
                reply = "You can't divide by zero."
            else:
                r = {"+": a + b, "-": a - b, "*": a * b, "x": a * b, "/": (a / b) if b else 0}[op]
                reply = "%s %s %s = %s" % (_fmt_num(a), op, _fmt_num(b), _fmt_num(r))
    if reply is None:
        cm = _re.search(r"capital of ([a-zA-Z ]+?)\??$", low)
        if cm and cm.group(1).strip() in _CAPITALS:
            reply = "The capital of %s is %s." % (cm.group(1).strip().title(), _CAPITALS[cm.group(1).strip()])
    if reply is None and _re.search(r"\b(story|essay|poem|in detail|long)\b", low):
        reply = (_STORY * 4).strip()
    if reply is None and _re.match(r"^(hi|hello|hey|good (morning|afternoon|evening))\b", low):
        reply = "Hello! How can I help you today?"
    if reply is None:
        snippet = " ".join(text.split())
        if len(snippet) > 60:
            snippet = snippet[:57] + "..."
        reply = "This is the offline simulator's reply to: \"%s\"" % snippet

    sl = system.lower()
    if _re.search(r"\b(one sentence|concise|brief|short)\b", sl):
        s = _sentences(reply)
        reply = s[0] if s else reply
    if "pirate" in sl:
        reply = "Arr! " + reply
    if _re.search(r"\b(uppercase|all caps|shout)\b", sl):
        reply = reply.upper()
    return reply


def _auto_spec(req):
    last = req["messages"][-1]
    content = last.get("content")
    blocks = content if isinstance(content, list) else []
    results = [b for b in blocks if b.get("type") == "tool_result"]
    text = _last_user_text(req)
    if results and not text.strip():
        parts, errors = [], []
        for b in results:
            c = b.get("content", "")
            c = c if isinstance(c, str) else _text_of(c)
            (errors if b.get("is_error") else parts).append(c)
        if errors and not parts:
            return {"text": "Sorry, I couldn't complete that: %s" % "; ".join(errors)}
        msg = "Here is what I found: %s" % "; ".join(parts)
        if errors:
            msg += " (Some lookups failed: %s)" % "; ".join(errors)
        return {"text": msg}
    tools = req.get("tools") or []
    choice = (req.get("tool_choice") or {}).get("type", "auto")
    if tools and choice != "none":
        tool = _pick_tool(tools, text)
        if tool is not None:
            return {"text": "I'll use the %s tool to help with that." % tool["name"],
                    "tool_calls": [(tool["name"], _tool_input(tool, text), None)]}
    fmt = (req.get("output_config") or {}).get("format")
    if fmt:
        return {"json": _example(fmt["schema"], text)}
    return {"text": _answer(req, text)}

# ------------------------------------------------------------------ offline controls


class _Failure:
    def __init__(self, make):
        self.make = make


class _Offline:
    """Lesson controls for the offline simulator. NOT part of the real Anthropic SDK."""

    MIN_CACHEABLE_TOKENS = 1024

    def __init__(self):
        self.reset()

    def reset(self):
        self.requests = []
        self.responses = []
        self.token_count_requests = []
        self.attempts = 0
        self.retries = 0
        self.sleeps = []
        self._queue = []
        self._rules = []
        self._cache = set()
        self._ids = 0

    @property
    def last(self):
        return self.requests[-1] if self.requests else None

    @property
    def pending(self):
        return len(self._queue)

    def count_tokens(self, text):
        """The simulator's token approximation: ceil(len(text) / 4)."""
        return _tokens(text)

    def reply(self, text=None, *, json=None, stop_reason=None, thinking=None):
        self._queue.append({"text": text, "json": json, "stop_reason": stop_reason, "thinking": thinking})

    def tool_call(self, name, input=None, *, text=None, id=None):
        self._queue.append({"text": text, "tool_calls": [(name, dict(input or {}), id)]})

    def tool_calls(self, calls, *, text=None):
        self._queue.append({"text": text, "tool_calls": [(c[0], dict(c[1] or {}), c[2] if len(c) > 2 else None) for c in calls]})

    def refusal(self, text=""):
        self._queue.append({"text": text or None, "stop_reason": "refusal"})

    def fail(self, error, message=None, *, times=1, retry_after=None, status_code=None):
        def make():
            if isinstance(error, BaseException):
                return error
            if issubclass(error, APIStatusError):
                headers = {"retry-after": str(retry_after)} if retry_after is not None else {}
                return error(message or "", response=_Response(status_code or error.status_code, headers))
            if issubclass(error, APITimeoutError):
                return error()
            if issubclass(error, APIConnectionError):
                return error(message=message or "Connection error.")
            return error(message or "")
        for _ in range(times):
            self._queue.append(_Failure(make))

    def on(self, keyword, text=None, *, json=None, tool_call=None):
        spec = {"text": text, "json": json}
        if tool_call is not None:
            spec["tool_calls"] = [(tool_call[0], dict(tool_call[1] or {}), None)]
        self._rules.append((keyword.lower(), spec))

    # -- internals
    def _new_id(self, prefix):
        self._ids += 1
        return "%s_01OFFLINE%012d" % (prefix, self._ids)

    def _next(self, req):
        if self._queue:
            item = self._queue.pop(0)
            if isinstance(item, _Failure):
                return item.make()
            return _build(req, item)
        text = _last_user_text(req).lower()
        if text:
            for keyword, spec in self._rules:
                if keyword in text:
                    return _build(req, spec)
        return _build(req, _auto_spec(req))


offline = _Offline()


def _build(req, spec):
    blocks = []
    tools = req.get("tools") or []
    tool_names = [t.get("name") for t in tools]
    choice = (req.get("tool_choice") or {})
    stop_reason = spec.get("stop_reason")
    text = spec.get("text")
    if spec.get("json") is not None:
        text = _json.dumps(spec["json"])
    calls = list(spec.get("tool_calls") or [])
    if calls and (choice.get("type") == "none" or any(c[0] not in tool_names for c in calls)):
        missing = [c[0] for c in calls if c[0] not in tool_names]
        text = ("I don't have a tool called %s available, so I can't do that." % missing[0]) if missing else "I can't use tools for this request."
        calls = []
    if calls and choice.get("disable_parallel_tool_use"):
        calls = calls[:1]
    thinking = (req.get("thinking") or {}).get("type") in ("adaptive", "enabled")
    if thinking or spec.get("thinking"):
        thought = spec.get("thinking") or ("Let me think about this request: %s" % " ".join(_last_user_text(req).split()[:12]))
        blocks.append(ThinkingBlock(thinking=thought, signature="sig_offline_%d" % (offline._ids + 1)))
    if text:
        blocks.append(TextBlock(text=text))
    for name, inp, cid in calls:
        blocks.append(ToolUseBlock(id=cid or offline._new_id("toolu"), name=name, input=inp))
    stop_sequence = None
    for i, b in enumerate(blocks):
        if b.type == "text" and req.get("stop_sequences"):
            hits = [(b.text.find(s), s) for s in req["stop_sequences"] if s in b.text]
            if hits:
                pos, seq = min(hits)
                b.text = b.text[:pos]
                blocks = blocks[:i + 1]
                if not b.text:
                    blocks.pop()
                stop_reason, stop_sequence = "stop_sequence", seq
                break
    out_tokens = 0
    kept = []
    budget = req["max_tokens"]
    for b in blocks:
        if b.type == "text":
            n = _tokens(b.text)
        elif b.type == "thinking":
            n = _tokens(b.thinking)
        else:
            n = _tokens(b.name + _json.dumps(b.input))
        if out_tokens + n > budget:
            room = budget - out_tokens
            if b.type == "text" and room > 0:
                b.text = b.text[:room * 4]
                kept.append(b)
            elif b.type == "thinking" and room > 0:
                b.thinking = b.thinking[:room * 4]
                kept.append(b)
            out_tokens = budget
            stop_reason, stop_sequence = "max_tokens", None
            break
        out_tokens += n
        kept.append(b)
    blocks = kept
    if stop_reason is None:
        stop_reason = "tool_use" if any(b.type == "tool_use" for b in blocks) else "end_turn"

    comps = _components(req)
    total = sum(c[0] for c in comps)
    if total > _CONTEXT_LIMIT:
        raise _bad("prompt is too long: %d tokens > %d maximum" % (total, _CONTEXT_LIMIT))
    marks = [i for i, c in enumerate(comps) if c[1]]
    read = create = 0
    if marks:
        def key(i):
            return req["model"] + "|" + "|".join(c[2] for c in comps[:i + 1])

        def size(i):
            return sum(c[0] for c in comps[:i + 1])
        hit = None
        for i in reversed(marks):
            if key(i) in offline._cache:
                hit = i
                break
        last = marks[-1]
        if hit is not None:
            read = size(hit)
        if hit != last and size(last) >= offline.MIN_CACHEABLE_TOKENS:
            create = size(last) - read
        for i in marks:
            if size(i) >= offline.MIN_CACHEABLE_TOKENS:
                offline._cache.add(key(i))
    usage = Usage(input_tokens=total - read - create, output_tokens=max(out_tokens, 1),
                  cache_creation_input_tokens=create, cache_read_input_tokens=read)
    return Message(id=offline._new_id("msg"), type="message", role="assistant", model=req["model"],
                   content=blocks, stop_reason=stop_reason, stop_sequence=stop_sequence, usage=usage)

# ------------------------------------------------------------------ streaming


def _events(msg):
    start = Message(id=msg.id, type="message", role="assistant", model=msg.model, content=[],
                    stop_reason=None, stop_sequence=None,
                    usage=Usage(input_tokens=msg.usage.input_tokens, output_tokens=1,
                                cache_creation_input_tokens=msg.usage.cache_creation_input_tokens,
                                cache_read_input_tokens=msg.usage.cache_read_input_tokens))
    yield _Obj(type="message_start", message=start)
    for i, b in enumerate(msg.content):
        if b.type == "text":
            yield _Obj(type="content_block_start", index=i, content_block=TextBlock(text=""))
            for chunk in _re.findall(r"\S+\s*|\s+", b.text):
                yield _Obj(type="content_block_delta", index=i, delta=_Obj(type="text_delta", text=chunk))
        elif b.type == "thinking":
            yield _Obj(type="content_block_start", index=i, content_block=ThinkingBlock(thinking="", signature=""))
            yield _Obj(type="content_block_delta", index=i, delta=_Obj(type="thinking_delta", thinking=b.thinking))
            yield _Obj(type="content_block_delta", index=i, delta=_Obj(type="signature_delta", signature=b.signature))
        else:
            yield _Obj(type="content_block_start", index=i, content_block=ToolUseBlock(id=b.id, name=b.name, input={}))
            yield _Obj(type="content_block_delta", index=i, delta=_Obj(type="input_json_delta", partial_json=_json.dumps(b.input)))
        yield _Obj(type="content_block_stop", index=i)
    yield _Obj(type="message_delta", delta=_Obj(stop_reason=msg.stop_reason, stop_sequence=msg.stop_sequence),
               usage=_Obj(output_tokens=msg.usage.output_tokens))
    yield _Obj(type="message_stop")


class Stream:
    """What messages.create(..., stream=True) returns: an iterator of raw server events."""

    def __init__(self, msg):
        self._it = _events(msg)

    def __iter__(self):
        return self._it

    def __next__(self):
        return next(self._it)

    def close(self):
        self._it = iter(())

    def __enter__(self):
        return self

    def __exit__(self, *exc):
        self.close()
        return False


class MessageStream:
    """What 'with client.messages.stream(...) as stream' gives you."""

    def __init__(self, msg):
        self._final = msg
        self._raw = _events(msg)
        self._snapshot = ""
        self._done = False

    def _next_events(self):
        for event in self._raw:
            yield event
            if event.type == "content_block_delta" and event.delta.type == "text_delta":
                self._snapshot += event.delta.text
                yield _Obj(type="text", text=event.delta.text, snapshot=self._snapshot)
        self._done = True

    def __iter__(self):
        return self._next_events()

    @property
    def text_stream(self):
        for event in self._next_events():
            if event.type == "text":
                yield event.text

    def until_done(self):
        for _ in self._next_events():
            pass

    def get_final_message(self):
        self.until_done()
        return self._final

    def get_final_text(self):
        return "".join(b.text for b in self.get_final_message().content if b.type == "text")

    @property
    def current_message_snapshot(self):
        return self._final

    def close(self):
        self._done = True


class MessageStreamManager:
    def __init__(self, client, req):
        self._client = client
        self._req = req

    def __enter__(self):
        offline.requests.append(self._req)
        self._stream = MessageStream(self._client._send(self._req))
        return self._stream

    def __exit__(self, *exc):
        return False

# ------------------------------------------------------------------ client

_EXTRA = ("system", "tools", "tool_choice", "stop_sequences", "output_config", "thinking", "metadata",
          "temperature", "top_p", "top_k", "service_tier", "cache_control", "container", "mcp_servers",
          "context_management", "extra_headers", "extra_query", "extra_body", "timeout")
_COUNT_EXTRA = ("system", "tools", "tool_choice", "thinking", "output_config", "cache_control", "mcp_servers",
                "context_management", "extra_headers", "extra_query", "extra_body", "timeout")


def _check_kwargs(fn, kwargs, allowed):
    for k in kwargs:
        if k not in allowed:
            raise TypeError("%s() got an unexpected keyword argument '%s'" % (fn, k))


def _request(model, max_tokens, messages, kwargs):
    req = {"model": model}
    if max_tokens is not None:
        req["max_tokens"] = max_tokens
    req["messages"] = messages
    for k, v in kwargs.items():
        if k not in ("extra_headers", "extra_query", "timeout"):
            req[k] = v
    return _plain(req)


class Messages:
    def __init__(self, client):
        self._client = client

    def create(self, *, max_tokens, messages, model, stream=False, **kwargs):
        _check_kwargs("create", kwargs, _EXTRA)
        req = _request(model, max_tokens, messages, kwargs)
        if stream:
            req["stream"] = True
        offline.requests.append(req)
        msg = self._client._send(req)
        return Stream(msg) if stream else msg

    def stream(self, *, max_tokens, messages, model, **kwargs):
        _check_kwargs("stream", kwargs, _EXTRA)
        req = _request(model, max_tokens, messages, kwargs)
        req["stream"] = True
        return MessageStreamManager(self._client, req)

    def count_tokens(self, *, messages, model, **kwargs):
        _check_kwargs("count_tokens", kwargs, _COUNT_EXTRA)
        req = _request(model, None, messages, kwargs)
        offline.token_count_requests.append(req)
        _validate(req, counting=True)
        return MessageTokensCount(input_tokens=sum(c[0] for c in _components(req)))


class _Page:
    def __init__(self, data):
        self.data = data
        self.has_more = False

    def __iter__(self):
        return iter(self.data)


class Models:
    def __init__(self, client):
        self._client = client

    def list(self, **_ignored):
        return _Page([ModelInfo(id=k, display_name=v, created_at="2026-01-01T00:00:00Z", type="model") for k, v in _MODELS.items()])

    def retrieve(self, model_id, **_ignored):
        if model_id not in _MODELS:
            raise NotFoundError("model: %s" % model_id)
        return ModelInfo(id=model_id, display_name=_MODELS[model_id], created_at="2026-01-01T00:00:00Z", type="model")


class Anthropic:
    """Offline client. Accepts the real client's options; never touches the network."""

    def __init__(self, *, api_key=None, auth_token=None, base_url=None, timeout=DEFAULT_TIMEOUT,
                 max_retries=DEFAULT_MAX_RETRIES, default_headers=None, default_query=None, http_client=None):
        if not isinstance(max_retries, int) or max_retries < 0:
            raise TypeError("max_retries must be a non-negative integer")
        self.api_key = api_key
        self.auth_token = auth_token
        self.base_url = base_url or "https://api.anthropic.com"
        self.timeout = timeout
        self.max_retries = max_retries
        self.default_headers = dict(default_headers or {})
        self.messages = Messages(self)
        self.models = Models(self)

    def with_options(self, **options):
        kw = {"api_key": self.api_key, "auth_token": self.auth_token, "base_url": self.base_url,
              "timeout": self.timeout, "max_retries": self.max_retries, "default_headers": self.default_headers}
        kw.update(options)
        return Anthropic(**kw)

    copy = with_options

    def _send(self, req):
        _validate(req)
        attempts = self.max_retries + 1
        for attempt in range(attempts):
            offline.attempts += 1
            item = offline._next(req)
            if isinstance(item, BaseException):
                if _retryable(item) and attempt < attempts - 1:
                    offline.retries += 1
                    offline.sleeps.append(min(0.5 * (2 ** attempt), 8.0))
                    continue
                raise item
            offline.responses.append(item)
            return item


Client = Anthropic

from anthropic import types  # noqa: E402
`;

const ANTHROPIC_TYPES_SOURCE = String.raw`
"""anthropic.types (offline edition): response classes and request param aliases."""
from anthropic import (Message, TextBlock, ToolUseBlock, ThinkingBlock, RedactedThinkingBlock, Usage,
                       MessageTokensCount, ModelInfo)

ContentBlock = (TextBlock, ToolUseBlock, ThinkingBlock, RedactedThinkingBlock)
MessageParam = dict
TextBlockParam = dict
ToolParam = dict
ToolUseBlockParam = dict
ToolResultBlockParam = dict
ToolChoiceParam = dict
ContentBlockParam = dict
`;

export const ANTHROPIC_MODULES: Record<string, string> = {
  anthropic: ANTHROPIC_SOURCE,
  "anthropic.types": ANTHROPIC_TYPES_SOURCE,
};
