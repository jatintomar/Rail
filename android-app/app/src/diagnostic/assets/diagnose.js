(() => {
  if (location.origin !== "https://www.irctc.co.in") return null;
  // Never serialize a DOM node, URL, error message, input value or profile.
  const key = "__railDiagnosticsV1";
  if (!window[key]) {
    const state = window[key] = {events: []};
    const record = event => {
      if (state.events.length < 16) state.events.push(event);
    };
    const action = e => record((e.isTrusted ? "trusted" : "synthetic") + "_" + e.type);
    const error = e => record(e.error instanceof TypeError ? "type_error" : "js_error");
    const rejection = () => record("promise_error");
    const listeners = [["click",action],["change",action],["input",action],
      ["error",error],["unhandledrejection",rejection]];
    listeners.forEach(([name,fn]) => window.addEventListener(name,fn,true));
    state.stop = () => {
      listeners.forEach(([name,fn]) => window.removeEventListener(name,fn,true));
      delete window[key];
    };
  }
  const route = ["train-search","train-list","passenger","review","payment"]
    .find(name => location.pathname.includes(name)) || "other";
  const report = {route, events: window[key].events.splice(0), fields: [], errors: []};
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
