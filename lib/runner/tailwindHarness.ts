// Tailwind CSS lesson runner, shared by the browser (lib/runner/runTailwind.ts)
// and scripts/verify-content.ts (jsdom). Reuses HTML_RUNNER's CSS parser and helpers,
// compiling Tailwind utility classes + @theme/@apply rules via compileTailwindDocument.

import type { LessonTest, RunResult } from "./harness.ts";
import { HTML_RUNNER } from "./htmlHarness.ts";
import { compileTailwindDocument, compileUtility, type ThemeVars } from "./compileTailwind.ts";

export const TAILWIND_RUNNER = String.raw`
function __cq_tailwind_run(parse, compiledData, compileUtilityFn, code, tests) {
  var doc = parse(code);
  var sheet = { rules: [], keyframes: [], media: [], problems: (compiledData.problems || []).slice() };
  var allCss = [compiledData.utilitiesCss || "", compiledData.customCss || ""].filter(Boolean).join("\n");
  __cq_parse_css(__cq_strip_comments(allCss), sheet, "");

  function $(sel) { return doc.querySelector(sel); }
  function $$(sel) { return Array.prototype.slice.call(doc.querySelectorAll(sel)); }
  function count(sel) { return doc.querySelectorAll(sel).length; }
  function text(sel) {
    var el = sel ? doc.querySelector(sel) : doc.body;
    return el ? (el.textContent || "").replace(/\s+/g, " ").trim() : "";
  }
  function attr(sel, name) { var el = doc.querySelector(sel); return el ? el.getAttribute(name) : null; }
  function classes(sel) {
    var el = typeof sel === "string" ? doc.querySelector(sel) : sel;
    if (!el) return [];
    return String(el.getAttribute("class") || "").trim().split(/\s+/).filter(Boolean);
  }
  function hasClass(sel, cls) { return classes(sel).indexOf(cls) !== -1; }

  function tw(sel, variant) {
    var vTarget = variant ? String(variant).trim() : "";
    var out = {};
    classes(sel).forEach(function (tok) {
      var u = compileUtilityFn(tok, compiledData.theme);
      if (!u) return;
      var vStr = (u.variants || []).join(":");
      if (vStr !== vTarget) return;
      Object.keys(u.decls || {}).forEach(function (k) {
        out[k.toLowerCase()] = __cq_norm_value(String(u.decls[k]));
      });
    });
    return out;
  }
  function twProp(sel, prop, variant) {
    var map = tw(sel, variant);
    return map[String(prop).toLowerCase()];
  }

  function matches(r, sel, media) {
    if (r.selectors.indexOf(__cq_norm_selector(sel)) === -1) return false;
    if (media === undefined || media === null) return true;
    return r.media.indexOf(__cq_norm_media(media)) !== -1;
  }
  function find(sel, prop, media) {
    var hit;
    sheet.rules.forEach(function (r) {
      if (!matches(r, sel, media)) return;
      if ((media === undefined || media === null) && r.media) return;
      r.decls.forEach(function (d) { if (d.prop === prop.toLowerCase() || d.prop === prop) hit = d; });
    });
    return hit;
  }
  function css(sel, prop, media) { var d = find(sel, prop, media); return d ? d.value : undefined; }
  function important(sel, prop) { var d = find(sel, prop); return !!(d && d.important); }
  function rule(sel, media) { return sheet.rules.some(function (r) { return matches(r, sel, media) && (media || !r.media); }); }
  function inline(sel, prop) {
    var el = doc.querySelector(sel);
    if (!el) return undefined;
    var hit;
    __cq_decls(el.getAttribute("style") || "").forEach(function (d) { if (d.prop === prop.toLowerCase()) hit = d.value; });
    return hit;
  }
  function color(v) { var c = __cq_color_parts(v); return c ? c.hex : null; }
  function alpha(v) { var c = __cq_color_parts(v); return c ? c.a : null; }
  function px(v) { var m = /-?\d*\.?\d+/.exec(String(v === undefined ? "" : v)); return m ? parseFloat(m[0]) : NaN; }
  function cssVar(name) {
    var d = find(":root", name) || find("html", name);
    return d ? d.value : undefined;
  }
  function keyframes(name) { return sheet.keyframes.indexOf(name) !== -1; }
  function mediaRules() { return sheet.media.slice(); }
  function hasFont(v, name) {
    return String(v || "").split(",").some(function (f) { return f.replace(/["']/g, "").trim().toLowerCase() === name.toLowerCase(); });
  }

  var logs = sheet.problems.slice();
  var results = tests.map(function (t) {
    if (t.type === "code") return { name: t.name, passed: __cq_regex(t.value).test(code) };
    if (t.type === "nocode") return { name: t.name, passed: !__cq_regex(t.value).test(code) };
    if (t.type === "expr") {
      try {
        var fn = new Function(
          "doc", "$", "$$", "count", "text", "attr", "classes", "hasClass", "tw", "twProp",
          "css", "inline", "rule", "important", "color", "alpha", "px", "cssVar", "keyframes", "mediaRules", "hasFont",
          '"use strict"; return (' + t.value + ");"
        );
        return {
          name: t.name,
          passed: !!fn(doc, $, $$, count, text, attr, classes, hasClass, tw, twProp, css, inline, rule, important, color, alpha, px, cssVar, keyframes, mediaRules, hasFont),
        };
      } catch (e) {
        return { name: t.name, passed: false, message: String(e && e.message || e) };
      }
    }
    return { name: t.name, passed: false, message: "Unknown test type" };
  });
  return { logs: logs, results: results };
}
`;

type TailwindRun = (
  parse: (code: string) => Document,
  compiledData: { utilitiesCss: string; customCss: string; problems: string[]; theme: ThemeVars },
  compileUtilityFn: typeof compileUtility,
  code: string,
  tests: LessonTest[],
) => RunResult;

/** Compile the shared Tailwind runner once per environment. */
export function makeTailwindRunner(parse: (code: string) => Document) {
  const run = new Function(`${HTML_RUNNER}\n${TAILWIND_RUNNER}; return __cq_tailwind_run;`)() as TailwindRun;
  return (code: string, tests: LessonTest[]): RunResult => {
    const compiled = compileTailwindDocument(code);
    return run(parse, compiled, compileUtility, code, tests);
  };
}
