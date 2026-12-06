import { DART_ENGINE_SOURCE } from "./dartEngine.ts";

/**
 * Zero-network Flutter Material/Cupertino Widget runtime & interactive DOM renderer.
 * Shared by the preview iframe (lib/runner/flutterSandbox.ts) and scripts/verify-content.ts.
 *
 *   __cq_flutter_run(env, files, source, tests) -> Promise<{ logs, error, results, start, unmount }>
 */
export const FLUTTER_RUNNER =
  DART_ENGINE_SOURCE +
  "\n" +
  String.raw`
function __cq_flutter_run(env, inputFiles, source, tests) {
  var doc = env.document;
  var root = doc.getElementById("root");
  var initialLogs = [];
  var sink = null;
  var liveStateMap = new Map();
  var routeStack = [];
  var navRoutes = {};
  var activeApp = null;
  var currentVm = null;
  var alive = true;

  function toRegex(s) {
    var m = /^\/(.*)\/([a-z]*)$/.exec(s);
    return m ? new RegExp(m[1], m[2]) : new RegExp(s);
  }
  function errmsg(e) { return (e && e.name && e.name !== "Error" ? e.name + ": " : "") + (e && e.message ? e.message : String(e)); }
  function logLine(msg) {
    var line = String(msg);
    if (sink) sink.push(line);
    else initialLogs.push(line);
  }

  function makeWidgetClass(widgetName, defaults) {
    return {
      __dartClass: true,
      __hostClass: true,
      name: widgetName,
      statics: {},
      construct: function (ctorName, posVals, namedVals) {
        var props = Object.assign({}, defaults || {}, namedVals || {});
        if (widgetName === "EdgeInsets") {
          if (ctorName === "all" && posVals && posVals.length) props.__insets = { top: posVals[0], right: posVals[0], bottom: posVals[0], left: posVals[0] };
          else if (ctorName === "symmetric") props.__insets = { top: (namedVals && namedVals.vertical) || 0, bottom: (namedVals && namedVals.vertical) || 0, left: (namedVals && namedVals.horizontal) || 0, right: (namedVals && namedVals.horizontal) || 0 };
          else if (ctorName === "only") props.__insets = { top: (namedVals && namedVals.top) || 0, right: (namedVals && namedVals.right) || 0, bottom: (namedVals && namedVals.bottom) || 0, left: (namedVals && namedVals.left) || 0 };
          return { __flutterWidget: true, kind: widgetName, ctor: ctorName || "", props: props, key: props.key || null };
        }
        if (widgetName === "TextEditingController") {
          return {
            __dartInstance: true, __class: { name: "TextEditingController", allMethods: {}, allGetters: {}, allSetters: {} },
            fields: { text: (namedVals && namedVals.text) || (posVals && posVals[0]) || "" },
            hostInvoke: function (m) { if (m === "clear") this.fields.text = ""; if (m === "dispose") {} }
          };
        }
        if (posVals && posVals.length) {
          if (widgetName === "Text" || widgetName === "Icon") props.__primary = posVals[0];
          else if (widgetName === "BorderRadius" && ctorName === "circular") props.__radius = posVals[0];
          else if (widgetName === "Color") props.__color = "#" + (Number(posVals[0]) & 0xFFFFFF).toString(16).padStart(6, "0");
          else props.__pos = posVals;
        }
        return { __flutterWidget: true, kind: widgetName, ctor: ctorName || "", props: props, key: props.key || null };
      }
    };
  }

  function enumBag(entries) {
    var out = {};
    Object.keys(entries).forEach(function (k) { out[k] = entries[k]; });
    return out;
  }

  var COLORS = enumBag({
    blue: "#2563eb", red: "#dc2626", green: "#16a34a", amber: "#d97706", orange: "#ea580c",
    purple: "#9333ea", indigo: "#4f46e5", teal: "#0d9488", white: "#ffffff", black: "#111827",
    grey: "#6b7280", transparent: "transparent", pink: "#db2777", cyan: "#0891b2",
  });
  var ICONS = enumBag({
    add: "+", remove: "-", delete: "🗑", edit: "✎", check: "✓", close: "✕", home: "🏠",
    settings: "⚙", person: "👤", favorite: "♥", star: "★", search: "🔍", arrow_back: "←",
    arrow_forward: "→", shopping_cart: "🛒", email: "✉", list: "☰", info: "ℹ", refresh: "↻",
  });
  var MAIN_AXIS = enumBag({ start: "flex-start", center: "center", end: "flex-end", spaceBetween: "space-between", spaceAround: "space-around", spaceEvenly: "space-evenly" });
  var CROSS_AXIS = enumBag({ start: "flex-start", center: "center", end: "flex-end", stretch: "stretch" });
  var FONT_WEIGHT = enumBag({ normal: "400", bold: "700", w500: "500", w600: "600", w700: "700" });

  function renderInset(ei) {
    if (!ei || !ei.__flutterWidget || !ei.props.__insets) return "";
    var s = ei.props.__insets;
    return s.top + "px " + s.right + "px " + s.bottom + "px " + s.left + "px";
  }

  function resolveColor(c) {
    if (!c) return null;
    if (typeof c === "string") return c;
    if (c.__flutterWidget && c.props.__color) return c.props.__color;
    return null;
  }

  function makeContext() {
    return { __flutterContext: true };
  }

  async function renderWidget(w, pathKey) {
    if (!w) return doc.createElement("div");

    // User-defined StatelessWidget or StatefulWidget (Dart instance inheriting StatelessWidget/StatefulWidget)
    if (w.__dartInstance) {
      var supName = w.__class.superName;
      if (supName === "StatefulWidget") {
        var stateKey = pathKey + ":" + w.__class.name + ":" + (w.fields.key || "");
        var stateInst = liveStateMap.get(stateKey);
        if (!stateInst) {
          stateInst = await currentVm.callMember(w, "createState", [], {});
          stateInst.fields.widget = w;
          stateInst.__renderTrigger = scheduleRender;
          liveStateMap.set(stateKey, stateInst);
          if (stateInst.__class && stateInst.__class.allMethods && stateInst.__class.allMethods.initState) {
            await currentVm.callMember(stateInst, "initState", [], {});
          }
        } else {
          stateInst.fields.widget = w;
        }
        var built = await currentVm.callMember(stateInst, "build", [makeContext()], {});
        return await renderWidget(built, stateKey + "/s");
      }
      // StatelessWidget
      var builtS = await currentVm.callMember(w, "build", [makeContext()], {});
      return await renderWidget(builtS, pathKey + "/" + w.__class.name);
    }

    if (!w.__flutterWidget) {
      var sp = doc.createElement("span");
      sp.textContent = currentVm ? currentVm.fmtVal(w) : String(w);
      return sp;
    }

    var k = w.kind;
    var p = w.props || {};

    if (k === "MaterialApp") {
      navRoutes = {};
      if (p.routes && p.routes.__dartMap) {
        p.routes.entries.forEach(function (fn, rk) { navRoutes[rk] = fn; });
      }
      if (!routeStack.length) {
        if (p.initialRoute && navRoutes[p.initialRoute]) {
          var initW = await navRoutes[p.initialRoute](makeContext());
          routeStack.push({ name: p.initialRoute, widget: initW });
        } else if (p.home) {
          routeStack.push({ name: "/", widget: p.home });
        }
      }
      var top = routeStack[routeStack.length - 1];
      var appWrap = doc.createElement("div");
      appWrap.setAttribute("data-widget", "MaterialApp");
      appWrap.style.cssText = "display:flex;flex-direction:column;height:100%;font-family:system-ui,-apple-system,sans-serif;background:#f8fafc;color:#0f172a;";
      if (top) appWrap.appendChild(await renderWidget(top.widget, pathKey + "/route" + (routeStack.length - 1)));
      return appWrap;
    }

    if (k === "Scaffold") {
      var sc = doc.createElement("div");
      sc.setAttribute("data-widget", "Scaffold");
      sc.style.cssText = "display:flex;flex-direction:column;height:100%;position:relative;background:" + (resolveColor(p.backgroundColor) || "#ffffff") + ";";
      if (p.appBar) sc.appendChild(await renderWidget(p.appBar, pathKey + "/appBar"));
      var bodyWrap = doc.createElement("div");
      bodyWrap.setAttribute("data-role", "scaffold-body");
      bodyWrap.style.cssText = "flex:1;overflow:auto;padding:12px;";
      if (p.body) bodyWrap.appendChild(await renderWidget(p.body, pathKey + "/body"));
      sc.appendChild(bodyWrap);
      if (p.floatingActionButton) {
        var fab = await renderWidget(p.floatingActionButton, pathKey + "/fab");
        fab.style.position = "absolute";
        fab.style.right = "14px";
        fab.style.bottom = p.bottomNavigationBar ? "60px" : "14px";
        sc.appendChild(fab);
      }
      if (p.bottomNavigationBar) sc.appendChild(await renderWidget(p.bottomNavigationBar, pathKey + "/nav"));
      return sc;
    }

    if (k === "AppBar") {
      var bar = doc.createElement("header");
      bar.setAttribute("data-widget", "AppBar");
      bar.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 14px;background:" + (resolveColor(p.backgroundColor) || "#02569b") + ";color:#fff;font-weight:700;font-size:15px;";
      var left = doc.createElement("div");
      left.style.cssText = "display:flex;align-items:center;gap:8px;";
      if (routeStack.length > 1) {
        var backBtn = doc.createElement("button");
        backBtn.type = "button";
        backBtn.textContent = "←";
        backBtn.setAttribute("aria-label", "Back");
        backBtn.style.cssText = "background:transparent;border:0;color:#fff;font-size:16px;cursor:pointer;padding:2px 6px;";
        backBtn.onclick = function () { if (routeStack.length > 1) { routeStack.pop(); scheduleRender(); } };
        left.appendChild(backBtn);
      }
      if (p.title) left.appendChild(await renderWidget(p.title, pathKey + "/title"));
      bar.appendChild(left);
      if (Array.isArray(p.actions)) {
        var acts = doc.createElement("div");
        acts.style.cssText = "display:flex;gap:4px;";
        for (var ai = 0; ai < p.actions.length; ai++) acts.appendChild(await renderWidget(p.actions[ai], pathKey + "/act" + ai));
        bar.appendChild(acts);
      }
      return bar;
    }

    if (k === "Text") {
      var txt = doc.createElement("span");
      txt.setAttribute("data-widget", "Text");
      txt.textContent = p.__primary !== undefined ? String(p.__primary) : "";
      if (p.style && p.style.__flutterWidget) {
        var st = p.style.props;
        if (st.fontSize) txt.style.fontSize = st.fontSize + "px";
        if (st.fontWeight) txt.style.fontWeight = st.fontWeight;
        if (st.color) txt.style.color = resolveColor(st.color);
      }
      return txt;
    }

    if (k === "Icon") {
      var ic = doc.createElement("span");
      ic.setAttribute("data-widget", "Icon");
      ic.textContent = String(p.__primary || "★");
      if (p.color) ic.style.color = resolveColor(p.color);
      if (p.size) ic.style.fontSize = p.size + "px";
      return ic;
    }

    if (k === "Center") {
      var ctr = doc.createElement("div");
      ctr.style.cssText = "display:flex;align-items:center;justify-content:center;width:100%;height:100%;";
      if (p.child) ctr.appendChild(await renderWidget(p.child, pathKey + "/c"));
      return ctr;
    }

    if (k === "Padding") {
      var pd = doc.createElement("div");
      pd.style.padding = renderInset(p.padding) || "8px";
      if (p.child) pd.appendChild(await renderWidget(p.child, pathKey + "/p"));
      return pd;
    }

    if (k === "SizedBox") {
      var sb = doc.createElement("div");
      if (p.width) sb.style.width = p.width + "px";
      if (p.height) sb.style.height = p.height + "px";
      if (p.child) sb.appendChild(await renderWidget(p.child, pathKey + "/sb"));
      return sb;
    }

    if (k === "Expanded" || k === "Flexible") {
      var ex = doc.createElement("div");
      ex.style.flex = String(p.flex || 1);
      if (p.child) ex.appendChild(await renderWidget(p.child, pathKey + "/ex"));
      return ex;
    }

    if (k === "Container") {
      var ct = doc.createElement("div");
      ct.setAttribute("data-widget", "Container");
      if (p.padding) ct.style.padding = renderInset(p.padding);
      if (p.margin) ct.style.margin = renderInset(p.margin);
      if (p.width) ct.style.width = p.width + "px";
      if (p.height) ct.style.height = p.height + "px";
      if (p.color) ct.style.background = resolveColor(p.color);
      if (p.decoration && p.decoration.__flutterWidget) {
        var dec = p.decoration.props;
        if (dec.color) ct.style.background = resolveColor(dec.color);
        if (dec.borderRadius && dec.borderRadius.props.__radius) ct.style.borderRadius = dec.borderRadius.props.__radius + "px";
      }
      if (p.child) ct.appendChild(await renderWidget(p.child, pathKey + "/ct"));
      return ct;
    }

    if (k === "Column" || k === "Row" || k === "Wrap") {
      var flex = doc.createElement("div");
      flex.setAttribute("data-widget", k);
      flex.style.display = "flex";
      flex.style.flexDirection = k === "Row" || k === "Wrap" ? "row" : "column";
      if (k === "Wrap") { flex.style.flexWrap = "wrap"; flex.style.gap = (p.spacing || 6) + "px"; }
      else flex.style.gap = "8px";
      if (p.mainAxisAlignment) flex.style.justifyContent = p.mainAxisAlignment;
      if (p.crossAxisAlignment) flex.style.alignItems = p.crossAxisAlignment;
      var ch = p.children || [];
      for (var ci = 0; ci < ch.length; ci++) flex.appendChild(await renderWidget(ch[ci], pathKey + "/" + ci));
      return flex;
    }

    if (k === "Stack") {
      var stk = doc.createElement("div");
      stk.setAttribute("data-widget", "Stack");
      stk.style.cssText = "position:relative;min-height:48px;";
      var sc2 = p.children || [];
      for (var si = 0; si < sc2.length; si++) stk.appendChild(await renderWidget(sc2[si], pathKey + "/s" + si));
      return stk;
    }

    if (k === "Card") {
      var card = doc.createElement("div");
      card.setAttribute("data-widget", "Card");
      card.style.cssText = "background:#fff;border:1px solid #e2e8f0;border-radius:10px;padding:10px;box-shadow:0 1px 3px rgba(0,0,0,0.06);";
      if (p.child) card.appendChild(await renderWidget(p.child, pathKey + "/card"));
      return card;
    }

    if (k === "ListTile") {
      var tile = doc.createElement("div");
      tile.setAttribute("data-widget", "ListTile");
      tile.style.cssText = "display:flex;align-items:center;gap:10px;padding:8px 10px;border-bottom:1px solid #f1f5f9;" + (p.onTap ? "cursor:pointer;" : "");
      if (p.onTap) tile.onclick = async function () { await p.onTap(); scheduleRender(); };
      if (p.leading) tile.appendChild(await renderWidget(p.leading, pathKey + "/lead"));
      var mid = doc.createElement("div");
      mid.style.cssText = "flex:1;display:flex;flex-direction:column;gap:2px;";
      if (p.title) mid.appendChild(await renderWidget(p.title, pathKey + "/t"));
      if (p.subtitle) { var sub = await renderWidget(p.subtitle, pathKey + "/sub"); sub.style.fontSize = "12px"; sub.style.color = "#64748b"; mid.appendChild(sub); }
      tile.appendChild(mid);
      if (p.trailing) tile.appendChild(await renderWidget(p.trailing, pathKey + "/tr"));
      return tile;
    }

    if (k === "ListView") {
      var lv = doc.createElement("div");
      lv.setAttribute("data-widget", "ListView");
      lv.style.cssText = "display:flex;flex-direction:column;gap:6px;";
      if (w.ctor === "builder") {
        var cnt = Number(p.itemCount || 0);
        for (var li = 0; li < cnt; li++) {
          var itemW = await p.itemBuilder(makeContext(), li);
          lv.appendChild(await renderWidget(itemW, pathKey + "/i" + li));
        }
      } else {
        var lch = p.children || [];
        for (var lci = 0; lci < lch.length; lci++) lv.appendChild(await renderWidget(lch[lci], pathKey + "/" + lci));
      }
      return lv;
    }

    if (k === "GridView") {
      var gv = doc.createElement("div");
      gv.style.cssText = "display:grid;grid-template-columns:repeat(" + (p.crossAxisCount || 2) + ",1fr);gap:8px;";
      var gch = p.children || [];
      for (var gi = 0; gi < gch.length; gi++) gv.appendChild(await renderWidget(gch[gi], pathKey + "/" + gi));
      return gv;
    }

    if (k === "ElevatedButton" || k === "TextButton" || k === "OutlinedButton" || k === "IconButton" || k === "FloatingActionButton") {
      var btn = doc.createElement("button");
      btn.type = "button";
      btn.setAttribute("data-widget", k);
      btn.style.cssText = k === "ElevatedButton"
        ? "background:#02569b;color:#fff;border:0;border-radius:8px;padding:8px 14px;font-weight:600;cursor:pointer;"
        : k === "FloatingActionButton"
        ? "background:#02569b;color:#fff;border:0;border-radius:999px;width:44px;height:44px;font-size:18px;font-weight:700;cursor:pointer;box-shadow:0 3px 8px rgba(0,0,0,0.2);"
        : k === "OutlinedButton"
        ? "background:#fff;color:#02569b;border:1px solid #02569b;border-radius:8px;padding:7px 13px;font-weight:600;cursor:pointer;"
        : "background:transparent;color:#02569b;border:0;padding:6px 10px;font-weight:600;cursor:pointer;";
      if (p.onPressed) {
        btn.onclick = async function () { await p.onPressed(); scheduleRender(); };
      } else btn.disabled = true;
      var inner = p.child || p.icon;
      if (inner) btn.appendChild(await renderWidget(inner, pathKey + "/btn"));
      return btn;
    }

    if (k === "TextField") {
      var inp = doc.createElement("input");
      inp.type = "text";
      inp.setAttribute("data-widget", "TextField");
      if (p.decoration && p.decoration.props) {
        if (p.decoration.props.hintText) inp.placeholder = p.decoration.props.hintText;
        else if (p.decoration.props.labelText) inp.placeholder = p.decoration.props.labelText;
      }
      if (p.controller && p.controller.fields) inp.value = p.controller.fields.text || "";
      inp.style.cssText = "width:100%;box-sizing:border-box;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;";
      inp.oninput = async function (ev) {
        if (p.controller && p.controller.fields) p.controller.fields.text = ev.target.value;
        if (p.onChanged) { await p.onChanged(ev.target.value); scheduleRender(); }
      };
      return inp;
    }

    if (k === "Switch" || k === "Checkbox") {
      var chk = doc.createElement("input");
      chk.type = "checkbox";
      chk.setAttribute("data-widget", k);
      chk.checked = !!p.value;
      chk.onchange = async function (ev) { if (p.onChanged) { await p.onChanged(!!ev.target.checked); scheduleRender(); } };
      return chk;
    }

    if (k === "CircleAvatar") {
      var av = doc.createElement("div");
      av.style.cssText = "width:36px;height:36px;border-radius:999px;background:#e0f2fe;color:#0369a1;display:flex;align-items:center;justify-content:center;font-weight:700;";
      if (p.child) av.appendChild(await renderWidget(p.child, pathKey + "/av"));
      return av;
    }

    if (k === "Chip") {
      var cp = doc.createElement("span");
      cp.style.cssText = "display:inline-block;padding:4px 10px;border-radius:999px;background:#e2e8f0;font-size:12px;font-weight:600;";
      if (p.label) cp.appendChild(await renderWidget(p.label, pathKey + "/chp"));
      return cp;
    }

    if (k === "Divider") {
      var hr = doc.createElement("hr");
      hr.style.cssText = "border:0;border-top:1px solid #e2e8f0;width:100%;margin:4px 0;";
      return hr;
    }

    if (k === "FutureBuilder") {
      var fb = doc.createElement("div");
      try {
        var data = await p.future;
        var snap = { __dartInstance: true, __class: { name: "AsyncSnapshot", allMethods: {}, allGetters: {}, allSetters: {} }, fields: { hasData: true, hasError: false, data: data, connectionState: "done" } };
        var builtFb = await p.builder(makeContext(), snap);
        fb.appendChild(await renderWidget(builtFb, pathKey + "/fb"));
      } catch (err) {
        var snapErr = { __dartInstance: true, __class: { name: "AsyncSnapshot", allMethods: {}, allGetters: {}, allSetters: {} }, fields: { hasData: false, hasError: true, error: String(err), data: null } };
        var builtErr = await p.builder(makeContext(), snapErr);
        fb.appendChild(await renderWidget(builtErr, pathKey + "/fbErr"));
      }
      return fb;
    }

    var generic = doc.createElement("div");
    if (p.child) generic.appendChild(await renderWidget(p.child, pathKey + "/g"));
    return generic;
  }

  var renderSeq = 0;
  async function renderNow() {
    if (!alive || !activeApp || !root) return;
    var seq = ++renderSeq;
    var node = await renderWidget(activeApp, "root");
    if (seq !== renderSeq || !alive) return;
    root.innerHTML = "";
    root.appendChild(node);
  }

  var renderPromise = Promise.resolve();
  function scheduleRender() {
    renderPromise = renderPromise.then(renderNow);
    return renderPromise;
  }

  function makeStateSuperClass() {
    return {
      __dartClass: true,
      name: "State",
      fields: [],
      methods: {
        setState: {
          params: [{ name: "fn", mode: "pos", required: true }],
          body: { isAsync: true, isStar: false, stmts: [] },
        }
      },
      getters: {}, setters: {}, ctors: {}, statics: {},
      __hostClass: false,
      invoke: async function (_inst, name, posVals) {
        if (name === "setState" && typeof posVals[0] === "function") {
          await posVals[0]();
          await scheduleRender();
        }
      }
    };
  }

  function bootApp() {
    liveStateMap = new Map();
    routeStack = [];
    navRoutes = {};
    activeApp = null;
    alive = true;

    var stateSup = makeStateSuperClass();
    // Custom host override: calling setState inside State subclass invokes stateSup.invoke
    stateSup.__hostSuper = {
      invoke: function (_inst, name, posVals) {
        if (name === "setState" && typeof posVals[0] === "function") {
          return Promise.resolve(posVals[0]()).then(function () { return scheduleRender(); });
        }
      }
    };

    var builtins = {
      Colors: COLORS, Icons: ICONS, MainAxisAlignment: MAIN_AXIS, CrossAxisAlignment: CROSS_AXIS, FontWeight: FONT_WEIGHT,
      BuildContext: makeWidgetClass("BuildContext"),
      StatelessWidget: { __dartClass: true, name: "StatelessWidget", fields: [], methods: {}, getters: {}, setters: {}, ctors: {}, statics: {}, allMethods: {}, allGetters: {}, allSetters: {}, allFields: [] },
      StatefulWidget: { __dartClass: true, name: "StatefulWidget", fields: [], methods: {}, getters: {}, setters: {}, ctors: {}, statics: {}, allMethods: {}, allGetters: {}, allSetters: {}, allFields: [] },
      State: {
        __dartClass: true, name: "State", fields: [],
        methods: {
          setState: { params: [{ name: "fn", mode: "pos" }], body: { isAsync: false, stmts: [] } },
          initState: { params: [], body: { isAsync: false, stmts: [] } },
          dispose: { params: [], body: { isAsync: false, stmts: [] } },
        },
        getters: {}, setters: {}, ctors: {}, statics: {},
        __hostSuper: stateSup.__hostSuper
      },
      Navigator: {
        push: async function (_ctx, route) {
          if (route && route.props && route.props.builder) {
            var nextW = await route.props.builder(makeContext());
            routeStack.push({ name: "/pushed", widget: nextW });
            await scheduleRender();
          }
        },
        pushNamed: async function (_ctx, routeName) {
          if (navRoutes[routeName]) {
            var nextW = await navRoutes[routeName](makeContext());
            routeStack.push({ name: routeName, widget: nextW });
            await scheduleRender();
          }
        },
        pop: async function () { if (routeStack.length > 1) { routeStack.pop(); await scheduleRender(); } }
      },
      runApp: async function (w) { activeApp = w; await scheduleRender(); },
      EdgeInsets: makeWidgetClass("EdgeInsets"),
      BorderRadius: makeWidgetClass("BorderRadius"),
      BoxDecoration: makeWidgetClass("BoxDecoration"),
      TextStyle: makeWidgetClass("TextStyle"),
      InputDecoration: makeWidgetClass("InputDecoration"),
      TextEditingController: makeWidgetClass("TextEditingController"),
      MaterialPageRoute: makeWidgetClass("MaterialPageRoute"),
      Color: makeWidgetClass("Color"),
      MaterialApp: makeWidgetClass("MaterialApp"),
      Scaffold: makeWidgetClass("Scaffold"),
      AppBar: makeWidgetClass("AppBar"),
      Center: makeWidgetClass("Center"),
      Padding: makeWidgetClass("Padding"),
      SizedBox: makeWidgetClass("SizedBox"),
      Expanded: makeWidgetClass("Expanded"),
      Flexible: makeWidgetClass("Flexible"),
      Container: makeWidgetClass("Container"),
      Column: makeWidgetClass("Column"),
      Row: makeWidgetClass("Row"),
      Wrap: makeWidgetClass("Wrap"),
      Stack: makeWidgetClass("Stack"),
      Card: makeWidgetClass("Card"),
      ListTile: makeWidgetClass("ListTile"),
      ListView: makeWidgetClass("ListView"),
      GridView: makeWidgetClass("GridView"),
      Text: makeWidgetClass("Text"),
      Icon: makeWidgetClass("Icon"),
      CircleAvatar: makeWidgetClass("CircleAvatar"),
      Chip: makeWidgetClass("Chip"),
      Divider: makeWidgetClass("Divider"),
      ElevatedButton: makeWidgetClass("ElevatedButton"),
      TextButton: makeWidgetClass("TextButton"),
      OutlinedButton: makeWidgetClass("OutlinedButton"),
      IconButton: makeWidgetClass("IconButton"),
      FloatingActionButton: makeWidgetClass("FloatingActionButton"),
      TextField: makeWidgetClass("TextField"),
      Switch: makeWidgetClass("Switch"),
      Checkbox: makeWidgetClass("Checkbox"),
      FutureBuilder: makeWidgetClass("FutureBuilder"),
    };

    // Wrap State.methods.setState execution inside dartEngine via builtins monkeypatch on State class
    currentVm = __cq_dart_engine(inputFiles, source, { onPrint: logLine, builtins: builtins });
    Object.keys(builtins).forEach(function (k) { currentVm.registerClass(k, builtins[k]); });
    // Ensure State.setState triggers scheduleRender when invoked from user State subclass
    builtins.State.methods.setState = {
      params: [{ name: "fn", mode: "pos" }],
      body: { isAsync: true, expr: null, stmts: [{ type: "exprStmt", expr: { type: "call", callee: { type: "id", name: "__cq_flutter_setState" }, args: [{ name: null, expr: { type: "id", name: "fn" } }] } }] }
    };
    currentVm.registerGlobal("__cq_flutter_setState", async function (fn) {
      if (typeof fn === "function") await fn();
      await scheduleRender();
    });
    return currentVm.run().then(function () { return renderPromise; });
  }

  function makeHelpers() {
    var normText = function () { return (root ? root.textContent || "" : "").replace(/\s+/g, " ").trim(); };
    async function click(selOrText) {
      var el = root ? root.querySelector(selOrText) : null;
      if (!el && root) {
        var all = root.querySelectorAll("button, [data-widget='ListTile']");
        for (var i = 0; i < all.length; i++) {
          if ((all[i].textContent || "").indexOf(selOrText) !== -1) { el = all[i]; break; }
        }
      }
      if (!el) throw new Error("Element not found for click: " + selOrText);
      if (el.tagName === "INPUT" && el.type === "checkbox") {
        el.checked = !el.checked;
        if (typeof el.onchange === "function") await el.onchange({ target: el });
      } else if (typeof el.onclick === "function") await el.onclick();
      else el.click();
      await renderPromise;
    }
    async function type(selOrHint, val) {
      var el = root ? root.querySelector(selOrHint) : null;
      if (!el && root) {
        var inps = root.querySelectorAll("input");
        for (var i = 0; i < inps.length; i++) {
          if ((inps[i].placeholder || "").indexOf(selOrHint) !== -1 || selOrHint === "input") { el = inps[i]; break; }
        }
      }
      if (!el) throw new Error("Input not found: " + selOrHint);
      el.value = String(val);
      if (typeof el.oninput === "function") await el.oninput({ target: el });
      await renderPromise;
    }
    return {
      $logs: function () { return initialLogs.slice(); },
      $out: function () { return initialLogs.join("\n").trim(); },
      $text: normText,
      $html: function () { return root ? root.innerHTML : ""; },
      $el: function (s) { return root ? root.querySelector(s) : null; },
      $els: function (s) { return root ? Array.from(root.querySelectorAll(s)) : []; },
      $exists: function (s) { return !!(root && root.querySelector(s)); },
      $click: click,
      $type: type,
      $route: function () { return routeStack.length ? routeStack[routeStack.length - 1].name : "/"; },
    };
  }

  var initialError = null;
  return bootApp().catch(function (e) { initialError = errmsg(e); }).then(function () {
    var outText = initialLogs.join("\n").replace(/[ \t]+$/gm, "").trim();
    var results = [];
    var chain = Promise.resolve();
    tests.forEach(function (t) {
      chain = chain.then(async function () {
        if (t.type === "code") { results.push({ name: t.name, passed: toRegex(t.value).test(source) }); return; }
        if (t.type === "nocode") { results.push({ name: t.name, passed: !toRegex(t.value).test(source) }); return; }
        if (initialError) { results.push({ name: t.name, passed: false, message: initialError }); return; }
        if (t.type === "output") {
          var exp = String(t.value).replace(/\\n/g, "\n").trim();
          results.push({ name: t.name, passed: outText === exp, message: outText === exp ? undefined : "Expected output:\n" + exp });
          return;
        }
        if (t.type === "includes") {
          var exp2 = String(t.value).replace(/\\n/g, "\n").trim();
          results.push({ name: t.name, passed: outText.indexOf(exp2) !== -1 });
          return;
        }
        if (t.type === "expr") {
          try {
            alive = false;
            await bootApp();
            var h = makeHelpers();
            var names = Object.keys(h);
            var vals = names.map(function (k) { return h[k]; });
            var fn = new Function(names.join(","), '"use strict"; return (async function(){ return (' + t.value + '); })();');
            var ok = await fn.apply(null, vals);
            results.push({ name: t.name, passed: !!ok });
          } catch (e) {
            results.push({ name: t.name, passed: false, message: errmsg(e) });
          }
          return;
        }
        results.push({ name: t.name, passed: false, message: "Unknown test type" });
      });
    });
    return chain.then(function () {
      function start(onLog) {
        if (initialError) return Promise.resolve();
        sink = { push: onLog };
        alive = false;
        return bootApp().catch(function (e) { onLog(errmsg(e)); });
      }
      function unmount() { alive = false; sink = null; if (root) root.innerHTML = ""; }
      return { logs: initialLogs, error: initialError, results: results, start: start, unmount: unmount };
    });
  });
}
`;
