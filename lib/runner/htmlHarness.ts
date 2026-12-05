// HTML & CSS lessons. Shared by the browser (lib/runner/runHtml.ts) and scripts/verify-content.ts.
//
// Learner code is one HTML document (CSS goes in <style> tags or style="" attributes).
// It is parsed with DOMParser, which never runs scripts or loads anything, and the CSS is read by
// a small parser that lives in this file. Neither depends on layout, so the browser and the content
// checker (jsdom) always agree on a test result.
//
// Test types:
//   expr   — JS expression using the helpers below, must be truthy
//   code   — /regex/flags must match the source
//   nocode — /regex/flags must NOT match the source
//
// Helpers inside expr tests:
//   doc                  the parsed document
//   $(sel) / $$(sel)     first element / array of elements (querySelector)
//   count(sel)           number of matching elements
//   text(sel?)           trimmed text with whitespace collapsed (default: body)
//   attr(sel, name)      attribute value of the first match, or null
//   css(sel, prop, media?) value declared for prop in a rule whose selector list contains sel
//                        (last one wins), lowercased with whitespace collapsed and without
//                        !important; media = text the @media condition must contain. undefined if none.
//   inline(sel, prop)    value of prop in the first match's style="" attribute (same normalizing)
//   rule(sel, media?)    true if any rule targets sel
//   important(sel, prop) true if that declaration uses !important
//   color(v)             any CSS color (hex, rgb(a), hsl(a), named) as "#rrggbb" (alpha dropped), else null
//   alpha(v)             alpha of a color value (1 when not given)
//   px(v)                number from a length like "16px" / "1.5rem" (just the number), NaN if none
//   cssVar(name)         value of a custom property declared on :root (or html)
//   keyframes(name)      true if @keyframes name exists
//   mediaRules()         array of @media condition texts
//   hasFont(v, name)     true if a font-family list includes name (quotes ignored)

import type { LessonTest, RunResult } from "./harness";

export const HTML_RUNNER = String.raw`
var __cq_named = "aliceblue:f0f8ff,antiquewhite:faebd7,aqua:00ffff,aquamarine:7fffd4,azure:f0ffff,beige:f5f5dc,bisque:ffe4c4,black:000000,blanchedalmond:ffebcd,blue:0000ff,blueviolet:8a2be2,brown:a52a2a,burlywood:deb887,cadetblue:5f9ea0,chartreuse:7fff00,chocolate:d2691e,coral:ff7f50,cornflowerblue:6495ed,cornsilk:fff8dc,crimson:dc143c,cyan:00ffff,darkblue:00008b,darkcyan:008b8b,darkgoldenrod:b8860b,darkgray:a9a9a9,darkgreen:006400,darkgrey:a9a9a9,darkkhaki:bdb76b,darkmagenta:8b008b,darkolivegreen:556b2f,darkorange:ff8c00,darkorchid:9932cc,darkred:8b0000,darksalmon:e9967a,darkseagreen:8fbc8f,darkslateblue:483d8b,darkslategray:2f4f4f,darkslategrey:2f4f4f,darkturquoise:00ced1,darkviolet:9400d3,deeppink:ff1493,deepskyblue:00bfff,dimgray:696969,dimgrey:696969,dodgerblue:1e90ff,firebrick:b22222,floralwhite:fffaf0,forestgreen:228b22,fuchsia:ff00ff,gainsboro:dcdcdc,ghostwhite:f8f8ff,gold:ffd700,goldenrod:daa520,gray:808080,green:008000,greenyellow:adff2f,grey:808080,honeydew:f0fff0,hotpink:ff69b4,indianred:cd5c5c,indigo:4b0082,ivory:fffff0,khaki:f0e68c,lavender:e6e6fa,lavenderblush:fff0f5,lawngreen:7cfc00,lemonchiffon:fffacd,lightblue:add8e6,lightcoral:f08080,lightcyan:e0ffff,lightgoldenrodyellow:fafad2,lightgray:d3d3d3,lightgreen:90ee90,lightgrey:d3d3d3,lightpink:ffb6c1,lightsalmon:ffa07a,lightseagreen:20b2aa,lightskyblue:87cefa,lightslategray:778899,lightslategrey:778899,lightsteelblue:b0c4de,lightyellow:ffffe0,lime:00ff00,limegreen:32cd32,linen:faf0e6,magenta:ff00ff,maroon:800000,mediumaquamarine:66cdaa,mediumblue:0000cd,mediumorchid:ba55d3,mediumpurple:9370db,mediumseagreen:3cb371,mediumslateblue:7b68ee,mediumspringgreen:00fa9a,mediumturquoise:48d1cc,mediumvioletred:c71585,midnightblue:191970,mintcream:f5fffa,mistyrose:ffe4e1,moccasin:ffe4b5,navajowhite:ffdead,navy:000080,oldlace:fdf5e6,olive:808000,olivedrab:6b8e23,orange:ffa500,orangered:ff4500,orchid:da70d6,palegoldenrod:eee8aa,palegreen:98fb98,paleturquoise:afeeee,palevioletred:db7093,papayawhip:ffefd5,peachpuff:ffdab9,peru:cd853f,pink:ffc0cb,plum:dda0dd,powderblue:b0e0e6,purple:800080,rebeccapurple:663399,red:ff0000,rosybrown:bc8f8f,royalblue:4169e1,saddlebrown:8b4513,salmon:fa8072,sandybrown:f4a460,seagreen:2e8b57,seashell:fff5ee,sienna:a0522d,silver:c0c0c0,skyblue:87ceeb,slateblue:6a5acd,slategray:708090,slategrey:708090,snow:fffafa,springgreen:00ff7f,steelblue:4682b4,tan:d2b48c,teal:008080,thistle:d8bfd8,tomato:ff6347,turquoise:40e0d0,violet:ee82ee,wheat:f5deb3,white:ffffff,whitesmoke:f5f5f5,yellow:ffff00,yellowgreen:9acd32";
var __cq_colors = {};
__cq_named.split(",").forEach(function (p) { var kv = p.split(":"); __cq_colors[kv[0]] = "#" + kv[1]; });

function __cq_regex(s) {
  var m = /^\/(.*)\/([a-z]*)$/.exec(s);
  return m ? new RegExp(m[1], m[2]) : new RegExp(s);
}

function __cq_norm_value(v) {
  // Lowercase everything except quoted strings; collapse whitespace; tidy commas and parentheses.
  var out = "", q = null;
  for (var i = 0; i < v.length; i++) {
    var ch = v[i];
    if (q) { out += ch; if (ch === q) q = null; continue; }
    if (ch === "'" || ch === '"') { q = ch; out += ch; continue; }
    out += ch.toLowerCase();
  }
  return out.replace(/\s+/g, " ").replace(/\s*,\s*/g, ", ").replace(/\(\s+/g, "(").replace(/\s+\)/g, ")").trim();
}

function __cq_norm_media(s) {
  return __cq_norm_value(s).replace(/\s*:\s*/g, ": ");
}

function __cq_norm_selector(s) {
  return s.replace(/\s+/g, " ").replace(/\s*([>+~])\s*/g, " $1 ").replace(/\s*,\s*/g, ",").trim();
}

function __cq_strip_comments(css) {
  var out = "", i = 0, q = null;
  while (i < css.length) {
    var ch = css[i];
    if (q) { out += ch; if (ch === "\\") { out += css[i + 1] || ""; i += 2; continue; } if (ch === q) q = null; i++; continue; }
    if (ch === "'" || ch === '"') { q = ch; out += ch; i++; continue; }
    if (ch === "/" && css[i + 1] === "*") { var end = css.indexOf("*/", i + 2); i = end === -1 ? css.length : end + 2; continue; }
    out += ch; i++;
  }
  return out;
}

// Split on a separator character, ignoring it inside strings and parentheses.
function __cq_split(s, sep) {
  var parts = [], cur = "", depth = 0, q = null;
  for (var i = 0; i < s.length; i++) {
    var ch = s[i];
    if (q) { cur += ch; if (ch === q) q = null; continue; }
    if (ch === "'" || ch === '"') { q = ch; cur += ch; continue; }
    if (ch === "(") depth++;
    if (ch === ")") depth = Math.max(0, depth - 1);
    if (ch === sep && depth === 0) { parts.push(cur); cur = ""; continue; }
    cur += ch;
  }
  parts.push(cur);
  return parts;
}

function __cq_decls(body) {
  var list = [];
  __cq_split(body, ";").forEach(function (d) {
    var c = d.indexOf(":");
    if (c === -1) return;
    var prop = d.slice(0, c).trim();
    var value = d.slice(c + 1).trim();
    if (!prop || !value) return;
    var imp = /!\s*important\s*$/i.test(value);
    if (imp) value = value.replace(/!\s*important\s*$/i, "").trim();
    list.push({ prop: prop.indexOf("--") === 0 ? prop : prop.toLowerCase(), value: prop.indexOf("--") === 0 ? value.trim() : __cq_norm_value(value), important: imp });
  });
  return list;
}

// Parse a stylesheet into { rules: [{selectors, decls, media}], keyframes: [], media: [], problems: [] }.
function __cq_parse_css(css, out, media) {
  var i = 0, n = css.length;
  function readBlock(start) {
    var depth = 0, q = null;
    for (var j = start; j < n; j++) {
      var ch = css[j];
      if (q) { if (ch === q) q = null; continue; }
      if (ch === "'" || ch === '"') { q = ch; continue; }
      if (ch === "{") depth++;
      else if (ch === "}") { depth--; if (depth === 0) return j; }
    }
    return -1;
  }
  while (i < n) {
    var open = css.indexOf("{", i);
    var semi = css.indexOf(";", i);
    if (open === -1) {
      if (css.slice(i).trim()) out.problems.push("Unexpected text at the end of your CSS: " + css.slice(i).trim().slice(0, 40));
      break;
    }
    var prelude = css.slice(i, open).trim();
    if (prelude.charAt(0) === "@" && semi !== -1 && semi < open) { i = semi + 1; continue; } // @import, @charset
    var close = readBlock(open);
    if (close === -1) { out.problems.push("A { in your CSS is never closed (after: " + prelude.slice(0, 40) + ")"); close = n; }
    var body = css.slice(open + 1, close);
    var stray = prelude.lastIndexOf("}");
    if (stray !== -1) { out.problems.push("There is an extra } in your CSS"); prelude = prelude.slice(stray + 1).trim(); }
    if (/^@media/i.test(prelude)) {
      var cond = __cq_norm_media(prelude.replace(/^@media/i, ""));
      out.media.push(cond);
      __cq_parse_css(body, out, media ? media + " and " + cond : cond);
    } else if (/^@(supports|layer|container)/i.test(prelude)) {
      __cq_parse_css(body, out, media);
    } else if (/^@(-webkit-)?keyframes/i.test(prelude)) {
      out.keyframes.push(prelude.replace(/^@(-webkit-)?keyframes/i, "").trim().replace(/["']/g, ""));
    } else if (prelude.charAt(0) === "@") {
      // @font-face and friends: not a selector rule.
    } else if (prelude) {
      out.rules.push({
        selectors: __cq_split(prelude, ",").map(__cq_norm_selector).filter(Boolean),
        decls: __cq_decls(body),
        media: media || "",
      });
    }
    i = close + 1;
  }
  return out;
}

function __cq_hex(h) {
  h = h.replace("#", "").toLowerCase();
  if (h.length === 3 || h.length === 4) h = h.slice(0, 3).split("").map(function (c) { return c + c; }).join("");
  else if (h.length === 8) h = h.slice(0, 6);
  return /^[0-9a-f]{6}$/.test(h) ? "#" + h : null;
}

function __cq_color_parts(v) {
  if (v === undefined || v === null) return null;
  v = String(v).trim().toLowerCase();
  if (__cq_colors[v]) return { hex: __cq_colors[v], a: 1 };
  if (v === "transparent") return { hex: "#000000", a: 0 };
  if (v.charAt(0) === "#") {
    var raw = v.slice(1), hex = __cq_hex(v);
    if (!hex) return null;
    var a = 1;
    if (raw.length === 4) a = parseInt(raw[3] + raw[3], 16) / 255;
    if (raw.length === 8) a = parseInt(raw.slice(6), 16) / 255;
    return { hex: hex, a: Math.round(a * 100) / 100 };
  }
  var m = /^(rgba?|hsla?)\((.*)\)$/.exec(v);
  if (!m) return null;
  var nums = m[2].replace(/\//g, " ").replace(/,/g, " ").trim().split(/\s+/);
  function num(s, scale) { return /%$/.test(s) ? parseFloat(s) * scale / 100 : parseFloat(s); }
  var alpha = nums.length > 3 ? (/%$/.test(nums[3]) ? parseFloat(nums[3]) / 100 : parseFloat(nums[3])) : 1;
  var r, g, b;
  if (m[1].charAt(0) === "r") {
    r = num(nums[0], 255); g = num(nums[1], 255); b = num(nums[2], 255);
  } else {
    var hh = ((parseFloat(nums[0]) % 360) + 360) % 360 / 360, s = parseFloat(nums[1]) / 100, l = parseFloat(nums[2]) / 100;
    function f(t) { t = (t + 1) % 1; if (t < 1 / 6) return p + (qq - p) * 6 * t; if (t < 1 / 2) return qq; if (t < 2 / 3) return p + (qq - p) * (2 / 3 - t) * 6; return p; }
    var qq = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - qq;
    r = f(hh + 1 / 3) * 255; g = f(hh) * 255; b = f(hh - 1 / 3) * 255;
  }
  if ([r, g, b].some(function (x) { return isNaN(x); })) return null;
  function h2(x) { x = Math.max(0, Math.min(255, Math.round(x))); return (x < 16 ? "0" : "") + x.toString(16); }
  return { hex: "#" + h2(r) + h2(g) + h2(b), a: Math.round(alpha * 100) / 100 };
}

function __cq_html_run(parse, code, tests) {
  var doc = parse(code);
  var sheet = { rules: [], keyframes: [], media: [], problems: [] };
  Array.prototype.forEach.call(doc.querySelectorAll("style"), function (s) {
    __cq_parse_css(__cq_strip_comments(s.textContent || ""), sheet, "");
  });

  function $(sel) { return doc.querySelector(sel); }
  function $$(sel) { return Array.prototype.slice.call(doc.querySelectorAll(sel)); }
  function count(sel) { return doc.querySelectorAll(sel).length; }
  function text(sel) {
    var el = sel ? doc.querySelector(sel) : doc.body;
    return el ? (el.textContent || "").replace(/\s+/g, " ").trim() : "";
  }
  function attr(sel, name) { var el = doc.querySelector(sel); return el ? el.getAttribute(name) : null; }
  function matches(r, sel, media) {
    if (r.selectors.indexOf(__cq_norm_selector(sel)) === -1) return false;
    if (media === undefined || media === null) return true;
    return r.media.indexOf(__cq_norm_media(media)) !== -1;
  }
  function find(sel, prop, media) {
    var hit;
    sheet.rules.forEach(function (r) {
      if (!matches(r, sel, media)) return;
      // Without a media argument, prefer rules outside @media (the base styles).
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
        var fn = new Function("doc", "$", "$$", "count", "text", "attr", "css", "inline", "rule", "important", "color", "alpha", "px", "cssVar", "keyframes", "mediaRules", "hasFont", '"use strict"; return (' + t.value + ");");
        return { name: t.name, passed: !!fn(doc, $, $$, count, text, attr, css, inline, rule, important, color, alpha, px, cssVar, keyframes, mediaRules, hasFont) };
      } catch (e) {
        return { name: t.name, passed: false, message: String(e && e.message || e) };
      }
    }
    return { name: t.name, passed: false, message: "Unknown test type" };
  });
  return { logs: logs, results: results };
}
`;

type HtmlRun = (parse: (code: string) => Document, code: string, tests: LessonTest[]) => RunResult;

/** Compile the shared runner once per environment. */
export function makeHtmlRunner(parse: (code: string) => Document) {
  const run = new Function(`${HTML_RUNNER}; return __cq_html_run;`)() as HtmlRun;
  return (code: string, tests: LessonTest[]): RunResult => run(parse, code, tests);
}
