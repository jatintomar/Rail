(() => {
  if (location.origin !== "https://www.irctc.co.in") return null;
  // Never serialize a DOM node, URL, error message, input value or profile.
  const key = "__railDiagnosticsV1";
  if (!Array.isArray(window.__railExecution)) window.__railExecution = [];
  const classes = /^(?:SL|[123]A|3E|2S|CC|EC|EA)$/;
  function control(node) {
    const text = (node?.innerText || "").trim().toUpperCase();
    if (classes.test(text)) return "class_" + text;
    if (/^(GET|CHECK|REFRESH) AVAILABILITY$/.test(text)) return "availability";
    if (/^(SEARCH TRAINS|SEARCH)$/.test(text)) return "search";
    if (/^(CHECK|CALCULATE) FARE$/.test(text)) return "fare";
    if (/^(GO TO PAYMENT|PROCEED TO PAY)$/.test(text)) return "payment";
    if (/^(LOGIN|LOG IN|SIGN IN)$/.test(text)) return "login";
    if (/^BOOK( NOW)?$/.test(text)) return "book";
    if (/^DATE\b/.test(text)) return "date";
    if (/^FROM\b/.test(text)) return "from";
    if (/^TO\b/.test(text)) return "to";
    if (node?.getAttribute?.("role") === "gridcell" || (/^(?:[1-9]|[12][0-9]|3[01])$/.test(text) && node?.closest?.('[role=grid],[role=gridcell],table'))) return "calendar_cell";
    return "other";
  }
  if (!window[key]) {
    const state = window[key] = {events: [], details: []};
    function record(event, detail) {
      if (state.events.length >= 32) return;
      state.events.push(event);
      state.details.push(detail);
    }
    function action(e) {
      const target = e.target?.closest?.("button,[role=button],[role=gridcell],a") || e.target;
      record((e.isTrusted ? "trusted" : "synthetic") + "_" + e.type,
        e.type === "click" ? control(target) : "other");
    }
    function error(e) {
      if (e.target?.localName && !e.message) {
        const kind = ["img","link","script","video","audio"].includes(e.target.localName) ? e.target.localName : "other";
        return record("resource_error",kind);
      }
      const reason = /not a function/i.test(e.message) ? "not_callable" :
        /cannot read|cannot set/i.test(e.message) ? "property_access" :
        /not defined/i.test(e.message) ? "undefined_symbol" :
        /syntax/i.test(e.message) ? "syntax" : "unknown";
      const source = /(?:^|\/)rail-autofill\.js$/.test(e.filename || "") ? "autofill" : !e.filename ? "unknown" : e.filename.startsWith(location.origin + "/") ? "site" : "external";
      try {
        // Retain only source categories and numeric positions, never full URLs or messages.
        const frames = [];
        for (const line of String(e.error?.stack || "").split("\n").slice(1,12)) {
          const pos = line.match(/:(\d{1,7}):(\d{1,7})\)?$/);
          if (!pos) continue;
          const category = line.includes("rail-autofill.js:") ? "autofill" :
            line.includes(location.origin + "/") ? "site" : "external";
          frames.push(category + ":" + pos[1] + ":" + pos[2]);
          if (frames.length === 4) break;
        }
        const buffer = window.__railExecution;
        if (Array.isArray(buffer)) {
          if (buffer.length >= 96) buffer.shift();
          buffer.push({stage:"page",reason:"exception",at:Date.now(),frames,
            kind:e.error instanceof TypeError ? "type" : "other"});
        }
      } catch (_) {}
      record(e.error instanceof TypeError ? "type_error" : "js_error",
        [reason,source,e.lineno || 0,e.colno || 0].join(":"));
    }
    const rejection = () => record("promise_error","unknown");
    const listeners = [["click",action],["change",action],["input",action],
      ["error",error],["unhandledrejection",rejection]];
    listeners.forEach(([name,fn]) => window.addEventListener(name,fn,true));
    state.stop = () => {
      listeners.forEach(([name,fn]) => window.removeEventListener(name,fn,true));
      delete window.__railExecution;
      delete window[key];
    };
  }
  const route = ["train-search","train-list","passenger","review","payment"]
    .find(name => location.pathname.includes(name)) || "other";
  const report = {route, events: window[key].events.splice(0), fields: [], errors: []};
  report.execution = window.__railExecution.splice(0,96);
  report.details = window[key].details.splice(0);
  report.loadMs = Math.round(window.performance?.getEntriesByType?.("navigation")?.[0]?.loadEventEnd || 0);
  report.controls = [];
  const expected = window.__tatkalLastConfig?.travelClass;
  if (classes.test(expected)) report.expectedClass = expected;
  if (route === "payment") return report;
  const controls = document.querySelectorAll("button,[role=button],[role=option],a,[aria-selected],input[type=date],[role=grid]");
  const seen = new Set();
  for (const node of Array.from(controls).slice(0,1000)) {
    const kind = node.getAttribute?.("role") === "grid" ? "calendar" :
      node.type === "date" ? "date" : control(node);
    if (kind === "other") continue;
    const status = !node.getClientRects().length ? "hidden" :
      node.disabled || node.getAttribute?.("aria-disabled") === "true" ? "disabled" :
      node.getAttribute?.("aria-selected") === "true" || node.getAttribute?.("aria-pressed") === "true" ? "selected" : "visible";
    const entry = kind + ":" + status;
    if (!seen.has(entry)) report.controls.push(entry);
    seen.add(entry);
  }
  if (route !== "train-search") return report;
  const page = document.body?.innerText || "";
  if (/invalid (from|source) station/i.test(page)) report.errors.push("invalid_from");
  if (/invalid (destination|to) station/i.test(page)) report.errors.push("invalid_to");
  if (/invalid (journey )?date/i.test(page)) report.errors.push("invalid_date");
  const cfg = window.__tatkalLastConfig || {};
  const code = s => (String(s || "").match(/(?:^|\s+-\s+)([A-Z]{2,5})\s*$/) || [])[1];
  const nodes = Array.from(document.querySelectorAll("label,div,span,button,p")).slice(0,1500);
  const months = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");
  for (const [label,value] of [["From",cfg.srcStation],["To",cfg.dstStation],["Date",cfg.journeyDate],["Quota",cfg.quota]]) {
    const field = {label,status:"missing"};
    const labels = nodes.filter(n => n.childElementCount < 3 && n.textContent.trim() === label);
    let node = labels.find(n => n.getClientRects().length);
    if (!node) {
      if (labels.length) field.status = "hidden";
      report.fields.push(field);
      continue;
    }
    for (let i=0; i<4 && node.parentElement && node.innerText.trim() === label; i++) node = node.parentElement;
    field.tag = node.localName;
    field.disabled = node.matches(":disabled,[aria-disabled=true]") || !!node.querySelector("input:disabled");
    const text = node.innerText.trim().slice(label.length).trim();
    field.status = !text || /^(select|type to search)/i.test(text) ? "empty" : "unknown";
    if (label === "From" || label === "To") {
      field.expected = code(value);
      field.actual = code(text);
    } else if (label === "Date") {
      const m = text.match(/^(\d\d?) ([A-Z][a-z]{2}) (\d{4})$/);
      if (m && months.includes(m[2])) field.actual = [m[3],String(months.indexOf(m[2])+1).padStart(2,"0"),m[1].padStart(2,"0")].join("-");
      if (/^\d{4}-\d\d-\d\d$/.test(value)) field.expected = value;
    } else {
      if (/^(GENERAL|TATKAL|PREMIUM TATKAL)$/i.test(text)) field.actual = text.toUpperCase();
      if (/^(GENERAL|TATKAL|PREMIUM TATKAL)$/i.test(value)) field.expected = value.toUpperCase();
    }
    if (field.actual && field.expected) field.status = field.actual === field.expected ? "match" : "mismatch";
    report.fields.push(field);
  }
  return report;
})()
