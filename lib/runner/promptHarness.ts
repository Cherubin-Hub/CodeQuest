import { SHELL_COMMON_SOURCE } from "./shellParser.ts";

/**
 * Zero-network AI prompt analyser & test runner. Plain-JS source, shared by the browser Web Worker
 * (lib/runner/runPrompt.ts) and the content checker (scripts/runners/extra.ts).
 * Kept as a string so it ships verbatim into a Blob worker.
 *
 *   __cq_prompt_run(files, source, tests) -> Promise<{ logs, error, results }>
 *
 * It never calls or imitates a language model: it reads the structure of the learner's prompt
 * (roles, sections, XML tags, placeholders, examples, format and length instructions) so lesson
 * tests can check that a technique was used without forcing exact wording.
 *
 * files[0] is the learner's prompt.md; a lesson's setup (if any) arrives as a second file named
 * "setup". Setup holds variable values for {{PLACEHOLDERS}}:
 *   NAME = single-line value
 *   ==> DOCUMENT <==
 *   multi-line value (until the next ==> NAME <== marker)
 * A setup without any markers is available as {{SETUP}}.
 *
 * Role layout: markdown headings "# System", "# User" (and "# Assistant", flagged because
 * prefilling the assistant turn is not supported on the newest Claude models).
 *
 * Test helpers: $text() $filled() $setup() $vars() $words() $tokens() $tags() $mentions()
 * $tag(name) $tagAll(name) $balanced() $tagProblems() $sections() $section(name) $hasSection(name)
 * $system() $user() $placeholders() $unfilled() $examples() $format() $shouting() $numbered()
 * $bullets() $has(strOrRegex) $count(strOrRegex) $pos(strOrRegex) $lastLine() $instructions()
 * $logs() $out()
 */
export const PROMPT_RUNNER =
  SHELL_COMMON_SOURCE +
  "\n" +
  String.raw`
function __cq_prompt_parse_setup(text) {
  var vars = {};
  var found = false;
  var lines = String(text || "").replace(/\r\n/g, "\n").split("\n");
  var cur = null;
  var buf = [];
  function flush() {
    if (cur !== null) vars[cur] = buf.join("\n").replace(/^\n+|\s+$/g, "");
  }
  for (var i = 0; i < lines.length; i++) {
    var line = lines[i];
    var m = /^==>\s*([A-Za-z_]\w*)\s*<==\s*$/.exec(line);
    if (m) { flush(); cur = m[1]; buf = []; found = true; continue; }
    if (cur === null) {
      var m2 = /^([A-Z][A-Z0-9_]*)\s*[:=]\s*(.*)$/.exec(line);
      if (m2) { vars[m2[1]] = m2[2].trim(); found = true; }
      continue;
    }
    buf.push(line);
  }
  flush();
  if (!found && String(text || "").trim()) vars.SETUP = String(text).replace(/\r\n/g, "\n").trim();
  return vars;
}

function __cq_prompt_analyse(raw, setupText) {
  var text = String(raw || "").replace(/\r\n/g, "\n");
  var vars = __cq_prompt_parse_setup(setupText);
  var PH = /\{\{\s*([A-Za-z_]\w*)\s*\}\}/g;

  // ---- placeholders ----
  var placeholders = [];
  var m;
  PH.lastIndex = 0;
  while ((m = PH.exec(text))) if (placeholders.indexOf(m[1]) === -1) placeholders.push(m[1]);
  var unfilled = placeholders.filter(function (p) { return !Object.prototype.hasOwnProperty.call(vars, p); });
  var filled = text.replace(PH, function (all, name) {
    return Object.prototype.hasOwnProperty.call(vars, name) ? vars[name] : all;
  });

  // ---- code fences are ignored for structure ----
  var fenceFree = text.replace(/^\x60\x60\x60[\s\S]*?^\x60\x60\x60\s*$/gm, "");

  // ---- XML tags ----
  // A tag written inside a sentence ("put it in <answer> tags", or quoted) is a mention, not markup.
  var fences = [];
  var FENCE = /^\x60\x60\x60[\s\S]*?^\x60\x60\x60\s*$/gm;
  while ((m = FENCE.exec(text))) fences.push([m.index, m.index + m[0].length]);
  function inFence(i) { return fences.some(function (r) { return i >= r[0] && i < r[1]; }); }
  var TAG = /<(\/?)([A-Za-z][\w.-]*)((?:\s[^<>]*)?)>/g;
  var tokens = [];
  while ((m = TAG.exec(text))) {
    if (inFence(m.index)) continue;
    var after = text.slice(m.index + m[0].length, m.index + m[0].length + 20);
    var before = m.index > 0 ? text.charAt(m.index - 1) : "";
    var lineStart = text.lastIndexOf("\n", m.index - 1) + 1;
    var lineEnd = text.indexOf("\n", m.index);
    if (lineEnd === -1) lineEnd = text.length;
    var lineBefore = text.slice(lineStart, m.index);
    var lineAfter = text.slice(m.index + m[0].length, lineEnd);
    var inProse = m[1] !== "/" && /[^\s>]\s*$/.test(lineBefore) &&
      lineAfter.toLowerCase().indexOf("</" + m[2].toLowerCase() + ">") === -1;
    var mention = /^\s*(tags?|blocks?|sections?|elements?)\b/i.test(after) || /["'\x60]/.test(before) || inProse;
    tokens.push({
      name: m[2].toLowerCase(), close: m[1] === "/", self: /\/\s*$/.test(m[3]),
      mention: mention, index: m.index, end: m.index + m[0].length
    });
  }
  var markup = tokens.filter(function (t) { return !t.mention && !t.self; });
  var closedNames = {};
  markup.forEach(function (t) { if (t.close) closedNames[t.name] = true; });
  var tags = [];
  var mentions = [];
  tokens.forEach(function (t) {
    if (t.self) return;
    if (!t.mention && closedNames[t.name]) { if (tags.indexOf(t.name) === -1) tags.push(t.name); }
    else if (mentions.indexOf(t.name) === -1) mentions.push(t.name);
  });
  mentions = mentions.filter(function (n) { return tags.indexOf(n) === -1 || tokens.some(function (t) { return t.name === n && t.mention; }); });
  var problems = [];
  var stack = [];
  var pairs = [];
  markup.forEach(function (t) {
    if (!closedNames[t.name]) return;
    if (!t.close) { stack.push(t); return; }
    var at = -1;
    for (var s = stack.length - 1; s >= 0; s--) if (stack[s].name === t.name) { at = s; break; }
    if (at === -1) { problems.push("</" + t.name + "> has no matching <" + t.name + ">"); return; }
    while (stack.length > at + 1) problems.push("<" + stack.pop().name + "> is not closed before </" + t.name + ">");
    var open = stack.pop();
    pairs.push({ name: t.name, start: open.index, innerStart: open.end, innerEnd: t.index, end: t.end });
  });
  while (stack.length) problems.push("<" + stack.pop().name + "> is never closed");
  var exampleCount = markup.filter(function (t) { return !t.close && t.name === "example"; }).length;
  pairs.sort(function (p, q) { return p.start - q.start; });
  function tagBodies(name) {
    var n = String(name).toLowerCase();
    return pairs.filter(function (p) { return p.name === n; }).map(function (p) { return text.slice(p.innerStart, p.innerEnd).trim(); });
  }
  // the text outside every top-level tag pair = the instructions
  var instructions = "";
  var cursor = 0;
  pairs.forEach(function (p) {
    if (p.start < cursor) return;
    instructions += text.slice(cursor, p.start) + " ";
    cursor = p.end;
  });
  instructions += text.slice(cursor);

  // ---- sections (markdown headings) ----
  var lines = fenceFree.split("\n");
  var heads = [];
  for (var i = 0; i < lines.length; i++) {
    var hm = /^(#{1,6})\s+(.+?)\s*#*\s*$/.exec(lines[i]);
    if (hm) heads.push({ level: hm[1].length, name: hm[2].trim(), line: i });
  }
  var sections = heads.map(function (h, hi) {
    var end = lines.length;
    for (var j = hi + 1; j < heads.length; j++) if (heads[j].level <= h.level) { end = heads[j].line; break; }
    return { name: h.name, key: h.name.toLowerCase().replace(/[:.]+$/, ""), level: h.level, body: lines.slice(h.line + 1, end).join("\n").trim() };
  });
  function findSection(name) {
    var k = String(name).toLowerCase();
    for (var s = 0; s < sections.length; s++) if (sections[s].key === k) return sections[s];
    for (var s2 = 0; s2 < sections.length; s2++) if (sections[s2].key.indexOf(k) === 0) return sections[s2];
    return null;
  }

  // ---- wording ----
  var lower = text.toLowerCase();
  var format = [];
  if (/\bjson\b/.test(lower)) format.push("json");
  if (/\bbullet/.test(lower)) format.push("bullets");
  if (/numbered list|numbered steps/.test(lower)) format.push("numbered list");
  if (/\btable\b/.test(lower)) format.push("table");
  if (/\bprose\b|\bparagraphs?\b/.test(lower)) format.push("prose");
  if (/\bmarkdown\b/.test(lower)) format.push("markdown");
  if (/\bcsv\b/.test(lower)) format.push("csv");
  if (mentions.length || /\btags?\b/.test(lower) && /<\w/.test(lower)) format.push("xml tags");
  if (/\b\d+\s*(words?|sentences?|paragraphs?|bullets?|bullet points|items|lines|characters|points)\b|\b(under|at most|no more than|up to|maximum of|fewer than|less than)\s+\d+|\b(one|two|three|four|five|a single)\s+(short\s+)?(sentences?|paragraphs?|lines?|bullets?|words?)\b/.test(lower)) format.push("length");

  var stripped = text.replace(PH, " ").replace(/<\/?[A-Za-z][^<>]*>/g, " ");
  var EMPH = ["MUST", "NEVER", "ALWAYS", "IMPORTANT", "CRITICAL", "NOT", "DON'T", "ABSOLUTELY", "ONLY", "URGENT", "REQUIRED", "EVER", "STRICTLY", "CIRCUMSTANCES", "WARNING", "MANDATORY"];
  var shouting = (stripped.match(/\b[A-Z][A-Z']+\b/g) || []).filter(function (w) { return EMPH.indexOf(w) !== -1; });
  var numbered = lines.filter(function (l) { return /^\s*\d+[.)]\s+\S/.test(l); }).length;
  var bullets = lines.filter(function (l) { return /^\s*[-*•]\s+\S/.test(l); }).length;
  var words = text.split(/\s+/).filter(Boolean).length;
  var tokensEst = Math.ceil(filled.trim().length / 4);

  return {
    text: text, filled: filled, setup: String(setupText || ""), vars: vars,
    placeholders: placeholders, unfilled: unfilled,
    tags: tags, mentions: mentions, problems: problems, exampleCount: exampleCount,
    sections: sections, findSection: findSection, tagBodies: tagBodies,
    format: format, shouting: shouting, numbered: numbered, bullets: bullets,
    words: words, tokens: tokensEst, instructions: instructions
  };
}

function __cq_prompt_report(a) {
  var out = [];
  out.push("Prompt analysis - a structural review only; no AI model was called.");
  if (!a.text.trim()) {
    out.push("Your prompt is empty. Write it in prompt.md, then run again.");
    return out;
  }
  out.push("Words: " + a.words + " | Estimated tokens: ~" + a.tokens + " (about 4 characters per token)");
  var roles = a.sections.filter(function (s) { return /^(system|user|assistant)$/.test(s.key); });
  if (roles.length) {
    out.push("Roles: " + roles.map(function (s) { return s.name + " (" + s.body.split(/\s+/).filter(Boolean).length + " words)"; }).join(", "));
  }
  var others = a.sections.filter(function (s) { return !/^(system|user|assistant)$/.test(s.key); });
  if (others.length) out.push("Sections: " + others.map(function (s) { return s.name; }).join(", "));
  if (!a.sections.length) out.push("Sections: none (single message)");
  if (a.findSection("assistant")) out.push("Note: an Assistant section reads as a prefill; the newest Claude models do not support prefilling. Describe the format in your instructions instead.");
  if (a.tags.length) {
    out.push("XML tags: " + a.tags.map(function (t) { return "<" + t + ">"; }).join(", ") + (a.problems.length ? "" : " (all balanced)"));
  } else {
    out.push("XML tags: none");
  }
  a.problems.forEach(function (p) { out.push("  Tag problem: " + p); });
  if (a.mentions.length) out.push("Tags mentioned in instructions: " + a.mentions.map(function (t) { return "<" + t + ">"; }).join(", "));
  if (a.placeholders.length) {
    out.push("Placeholders: " + a.placeholders.map(function (p) {
      return "{{" + p + "}}" + (a.unfilled.indexOf(p) === -1 ? " (filled from setup)" : " (no value in setup)");
    }).join(", "));
  }
  out.push("Examples (<example> tags): " + a.exampleCount);
  out.push("Output format hints: " + (a.format.length ? a.format.join(", ") : "none detected"));
  if (a.numbered) out.push("Numbered steps: " + a.numbered);
  if (a.shouting.length) out.push("Emphatic ALL-CAPS words: " + a.shouting.join(", ") + " (calm, plain wording usually works better)");
  if (a.placeholders.length) {
    out.push("");
    out.push("--- Filled-in prompt ---");
    a.filled.split("\n").forEach(function (l) { out.push(l); });
  }
  return out;
}

function __cq_prompt_run(files, source, tests) {
  var raw = files && files[0] ? String(files[0].content) : String(source || "");
  var setupFile = (files || []).filter(function (f) { return f && f.name === "setup"; })[0];
  var a = __cq_prompt_analyse(raw, setupFile ? setupFile.content : "");
  var logs = __cq_prompt_report(a);

  function asTest(x, s) {
    if (x instanceof RegExp) { x.lastIndex = 0; return x.test(s); }
    return s.toLowerCase().indexOf(String(x).toLowerCase()) !== -1;
  }
  var helpers = {
    $logs: function () { return logs.slice(); },
    $out: function () { return logs.join("\n").trim(); },
    $text: function () { return a.text; },
    $filled: function () { return a.filled; },
    $setup: function () { return a.setup; },
    $vars: function () { return a.vars; },
    $words: function (s) { return s === undefined ? a.words : String(s).split(/\s+/).filter(Boolean).length; },
    $tokens: function () { return a.tokens; },
    $tags: function () { return a.tags.slice(); },
    $mentions: function () { return a.mentions.slice(); },
    $tag: function (name) { var b = a.tagBodies(name); return b.length ? b[0] : null; },
    $tagAll: function (name) { return a.tagBodies(name); },
    $balanced: function () { return a.problems.length === 0; },
    $tagProblems: function () { return a.problems.slice(); },
    $sections: function () { return a.sections.map(function (s) { return s.key; }); },
    $section: function (name) { var s = a.findSection(name); return s ? s.body : ""; },
    $hasSection: function (name) { return !!a.findSection(name); },
    $system: function () { var s = a.findSection("system"); return s ? s.body : ""; },
    $user: function () { var s = a.findSection("user"); return s ? s.body : ""; },
    $placeholders: function () { return a.placeholders.slice(); },
    $unfilled: function () { return a.unfilled.slice(); },
    $examples: function () { return a.exampleCount; },
    $format: function () { return a.format.slice(); },
    $shouting: function () { return a.shouting.slice(); },
    $numbered: function () { return a.numbered; },
    $bullets: function () { return a.bullets; },
    $has: function (x, s) { return asTest(x, s === undefined ? a.text : String(s)); },
    $count: function (x, s) {
      var str = s === undefined ? a.text : String(s);
      if (x instanceof RegExp) {
        var flags = x.flags.indexOf("g") === -1 ? x.flags + "g" : x.flags;
        return (str.match(new RegExp(x.source, flags)) || []).length;
      }
      return str.toLowerCase().split(String(x).toLowerCase()).length - 1;
    },
    $pos: function (x) {
      if (x instanceof RegExp) { var r = new RegExp(x.source, x.flags.replace("g", "")).exec(a.text); return r ? r.index : -1; }
      return a.text.toLowerCase().indexOf(String(x).toLowerCase());
    },
    $lastLine: function () {
      var ls = a.text.split("\n").map(function (l) { return l.trim(); }).filter(Boolean);
      return ls.length ? ls[ls.length - 1] : "";
    },
    $instructions: function () { return a.instructions; }
  };
  return Promise.resolve(__cq_evaluate_tests(source, tests, logs, 0, null, helpers));
}
`;
