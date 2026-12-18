(() => {
  if (location.origin !== "https://www.irctc.co.in") return null;
  // Never serialize a DOM node, URL, error message, input value or profile.
  const key = "__railDiagnosticsV1";
  if (!Array.isArray(window.__railExecution)) window.__railExecution = [];
  if (!Array.isArray(window.__railActionReports)) window.__railActionReports = [];
  const classes = /^(?:SL|[123]A|3E|2S|CC|EC|EA)$/;
  function visible(node) {
    return Boolean(node && node.getClientRects && node.getClientRects().length);
  }
  function currentRoute() {
    const path = String(location.pathname || "").toLowerCase();
    const matched = ["payment","review","passenger","booking","train-list","train-search"].find(name => path.includes(name));
    if (matched) return matched;
    if (/(?:^|\/)(?:psgninput|traveller|add-passenger|pax)(?:\/|$)/.test(path)) return "passenger";
    const bodyText = document.body?.innerText || "";
    if (/\bpassengers\s*\(\s*\d+\s*\)/i.test(bodyText) ||
        (/\b(add\s+(?:new\s+)?passenger|travel\s+insurance)\b/i.test(bodyText) && /\b(calculate|check)\s+fare\b/i.test(bodyText))) {
      return "booking";
    }
    return "other";
  }
  function netCategory(rawUrl) {
    try {
      const p = new URL(String(rawUrl || ""), location.origin).pathname.toLowerCase();
      if (/captcha/.test(p)) return "captcha";
      if (/auth|login|token|otp|validateuser/.test(p)) return "auth";
      if (/search/.test(p)) return "search";
      if (/train|schedule/.test(p)) return "train";
      if (/avl|avail/.test(p)) return "availability";
      if (/fare|enq/.test(p)) return "fare";
      if (/pay|pg|upi/.test(p)) return "payment";
      if (/book|psgn|pax|boarding|confirm/.test(p)) return "booking";
    } catch (_) {}
    return "api";
  }
  function control(node) {
    const text = (node?.innerText || node?.getAttribute?.("aria-label") || "").trim().replace(/\s+/g," ").toUpperCase();
    const seatLabel = text.match(/^(?:SECOND SITTING|SLEEPER|AC CHAIR CAR|AC FIRST CLASS|AC 2 TIER|AC 3 TIER|EXECUTIVE CLASS) \(([A-Z0-9]{2})\)$/);
    if (seatLabel && classes.test(seatLabel[1])) return "class_" + seatLabel[1];
    if (/^QUOTA\b/.test(text)) return "quota";
    if (/^(NEW|ADD|EXISTING) PASSENGER$/.test(text)) return "passenger";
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
    if (/^(?:NO,\s*I\s*DON'?T\s*WANT(?:\s*TRAVEL\s*INSURANCE)?|YES,\s*I\s*ACCEPT|TRAVEL\s*INSURANCE)|^(?:I\s+OPT\s+FOR\s+)?TRAVEL\s*INSURANCE\b/.test(text)) return "insurance";
    if (/^(?:PAY\s+THROUGH\s+)?BHIM\s*\/?\s*UPI$|^UPI$/.test(text)) return "upi";
    if (/CAPTCHA/i.test(node?.id || node?.name || node?.getAttribute?.("placeholder") || "")) return "captcha";
    if (node?.getAttribute?.("role") === "gridcell" || (/^(?:[1-9]|[12][0-9]|3[01])$/.test(text) && node?.closest?.('[role=grid],[role=gridcell],table'))) return "calendar_cell";
    return "other";
  }
  if (!window[key]) {
    const state = window[key] = {events: [], details: [], taps: []};
    function record(event, detail) {
      if (state.events.length >= 32) return;
      state.events.push(event);
      state.details.push(detail);
    }
    // Match a completed pointer gesture to the same control. No coordinates,
    // form values, URLs, or DOM references go into the exported record.
    let gesture = null;
    function reset() { gesture = null; }
    function targetOf(e) {
      if (currentRoute() === "payment" ||
          e.target?.closest?.('input,textarea,[contenteditable=true],[role=textbox],iframe')) return null;
      return e.target?.closest?.('button,[role=button],[role=gridcell],[role=option],a') || e.target;
    }
    function down(e) {
      reset();
      if (!e.isTrusted || e.isPrimary === false || e.button > 0) return;
      const node = targetOf(e);
      if (node) gesture = {node, id:e.pointerId, start:Date.now(), route:currentRoute()};
    }
    function up(e) {
      if (!e.isTrusted || !gesture || e.pointerId !== gesture.id ||
          targetOf(e) !== gesture.node || Date.now()-gesture.start > 1200) return reset();
      gesture.end = Date.now();
    }
    function action(e) {
      if (currentRoute() === "payment") return reset();
      if (e.type !== "click") {
        if (!e.target?.closest?.('input,textarea,[contenteditable=true],[role=textbox]'))
          record((e.isTrusted ? "trusted" : "synthetic") + "_" + e.type,"other");
        return;
      }
      const node = targetOf(e);
      if (!node) return reset();
      const now = Date.now();
      const route = currentRoute();
      const matched = e.isTrusted && gesture && gesture.end && now-gesture.end <= 700 &&
        gesture.node === node && gesture.route === route;
      if (e.isTrusted) reset();
      let name = control(node);
      // A tap on a nested station label may target a span inside the card.
      if (name === "other" && route === "train-search") {
        let parent = node.parentElement;
        for (let i=0; i<2 && parent; i++,parent=parent.parentElement) {
          if ((parent.innerText || "").length > 80) break;
          const kind = control(parent);
          if (["from","to","date","quota"].includes(kind)) { name = kind; break; }
        }
      }
      record(e.isTrusted ? "trusted_click" : "synthetic_click",name);
      if (name === "other" || state.taps.length >= 48) return;
      let source = matched ? "manual" : "unknown";
      if (!e.isTrusted) {
        // Only attribute a script click to our app when its frame is present.
        const stack = String(new Error().stack || "");
        source = /rail-autofill\.js:\d+:\d+/.test(stack) ? "automatic" : "script";
      }
      state.taps.push({at:now,route,control:name,source});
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
    const listeners = [["pointerdown",down],["pointerup",up],["pointercancel",reset],
      ["scroll",reset],["pagehide",reset],["click",action],["change",action],["input",action],
      ["error",error],["unhandledrejection",rejection]];
    listeners.forEach(([name,fn]) => window.addEventListener(name,fn,true));

    // Passive network error capture (status code + path category only; never URLs, payloads or headers).
    const origFetch = typeof window.fetch === "function" ? window.fetch : null;
    if (origFetch) {
      window.fetch = function (input, init) {
        const reqUrl = typeof input === "string" ? input : input?.url || "";
        const cat = netCategory(reqUrl);
        return origFetch.apply(this, arguments).then(res => {
          try {
            if (currentRoute() !== "payment" && res && res.status >= 400) {
              record("http_error", res.status + ":" + cat);
            }
          } catch (_) {}
          return res;
        }, err => {
          try {
            if (currentRoute() !== "payment") record("http_error", "0:" + cat);
          } catch (_) {}
          throw err;
        });
      };
    }
    const XHR = typeof window.XMLHttpRequest === "function" ? window.XMLHttpRequest : null;
    const origOpen = XHR && XHR.prototype && XHR.prototype.open;
    const origSend = XHR && XHR.prototype && XHR.prototype.send;
    if (origOpen && origSend) {
      XHR.prototype.open = function (method, url) {
        this.__railCat = netCategory(url);
        return origOpen.apply(this, arguments);
      };
      XHR.prototype.send = function () {
        try {
          this.addEventListener("loadend", () => {
            if (currentRoute() !== "payment" && (this.status >= 400 || this.status === 0)) {
              record("http_error", (this.status || 0) + ":" + (this.__railCat || "api"));
            }
          });
        } catch (_) {}
        return origSend.apply(this, arguments);
      };
    }

    state.stop = () => {
      listeners.forEach(([name,fn]) => window.removeEventListener(name,fn,true));
      if (origFetch) window.fetch = origFetch;
      if (origOpen && XHR && XHR.prototype) XHR.prototype.open = origOpen;
      if (origSend && XHR && XHR.prototype) XHR.prototype.send = origSend;
      delete window.__railExecution;
      delete window.__railActionReports;
      delete window[key];
    };
  }
  const route = currentRoute();
  const report = {route, events: window[key].events.splice(0), fields: [], errors: []};
  report.taps = window[key].taps.splice(0);
  report.execution = window.__railExecution.splice(0,96);
  report.autoActions = Array.isArray(window.__railActionReports) ? window.__railActionReports.splice(0,64) : [];
  report.details = window[key].details.splice(0);
  report.loadMs = Math.round(window.performance?.getEntriesByType?.("navigation")?.[0]?.loadEventEnd || 0);
  report.controls = [];
  const expected = window.__tatkalLastConfig?.travelClass;
  if (classes.test(expected)) report.expectedClass = expected;
  if (route === "payment") return report;
  const controls = document.querySelectorAll("button,[role=button],[role=option],a,[aria-selected],input[type=date],[role=grid]");
  const seen = new Set();
  report.inventory = [];
  for (const node of Array.from(controls).slice(0,1000)) {
    const kind = node.getAttribute?.("role") === "grid" ? "calendar" :
      node.type === "date" ? "date" : control(node);
    if (kind === "other") continue;
    const status = !node.getClientRects().length ? "hidden" :
      node.disabled || node.getAttribute?.("aria-disabled") === "true" ? "disabled" :
      node.getAttribute?.("aria-selected") === "true" || node.getAttribute?.("aria-pressed") === "true" ? "selected" : "visible";
    const entry = kind + ":" + status;
    const tag = ["button","a","input","span","div","td"].includes(node.localName) ? node.localName : "other";
    const signature = entry + ":" + tag;
    if (report.inventory.length < 80 || report.inventory.some(item=>item.key===signature)) {
      const prior = report.inventory.find(item=>item.key===signature);
      if (prior) prior.count++;
      else report.inventory.push({key:signature,count:1});
    }
    if (!seen.has(entry)) report.controls.push(entry);
    seen.add(entry);
  }
  const page = document.body?.innerText || "";
  if (/invalid (from|source) station/i.test(page)) report.errors.push("invalid_from");
  if (/invalid (destination|to) station/i.test(page)) report.errors.push("invalid_to");
  if (/invalid (journey )?date/i.test(page)) report.errors.push("invalid_date");
  const alertText = Array.from(document.querySelectorAll('[role="alert"], .alert, .toast, [class*="error" i], [class*="snack" i], p-toast, .p-toast-message'))
    .filter(visible)
    .map(n => n.innerText || n.textContent || "")
    .join(" ");
  if (alertText) {
    if (/invalid\s+captcha|captcha\s*(?:mismatch|incorrect|expired|failed)/i.test(alertText)) report.errors.push("irctc_invalid_captcha");
    if (/invalid\s*(?:user|password|credentials)|incorrect\s*password/i.test(alertText)) report.errors.push("irctc_invalid_credentials");
    if (/session\s*(?:expired|timed?\s*out)|please\s*login\s*again|unauthorized/i.test(alertText)) report.errors.push("irctc_session_expired");
    if (/no\s*trains?\s*(?:found|available)|no\s*direct\s*trains/i.test(alertText)) report.errors.push("irctc_no_trains");
    if (/unable\s*to\s*process|server\s*(?:busy|error)|try\s*again\s*later|something\s*went\s*wrong|service\s*unavailable|too\s*many\s*requests/i.test(alertText)) report.errors.push("irctc_server_busy");
    if (/\b(?:regret|booking\s*not\s*allowed)\b/i.test(alertText)) report.errors.push("irctc_not_available");
  }

  const hasCaptcha = Boolean(Array.from(document.querySelectorAll(
    'app-captcha input, input[formcontrolname="captcha"], input#captcha, input[placeholder*="Captcha" i], input[name*="captcha" i], img[src*="captcha" i]'
  )).find(visible));
  const cfg = window.__tatkalLastConfig || {};

  if (route === "passenger" || route === "booking") {
    const paxMatch = page.match(/\bpassengers\s*\(\s*(\d+)\s*\)/i);
    const modalOpen = Boolean(Array.from(document.querySelectorAll('input[placeholder*="Full Name" i], input[placeholder*="Govt" i]')).find(visible));
    let insState = "missing";
    const insRadios = Array.from(document.querySelectorAll('input[type="radio"][name*="travelInsuranceOpted" i]'));
    if (insRadios.length) {
      const checked = insRadios.find(r => r.checked);
      const lbl = checked?.closest?.("label")?.textContent || "";
      insState = !checked ? "unselected" : /yes/i.test(lbl) ? "yes" : "no";
    } else {
      const insBtns = Array.from(document.querySelectorAll("button,[role=button],[role=radio],input[type=checkbox]")).filter(visible);
      const noBtn = insBtns.find(b => /^no(?:,\s*i\s*don'?t\s*want(?:\s*travel\s*insurance)?)?$/i.test((b.innerText || b.textContent || "").replace(/\s+/g," ").trim()));
      const yesBtn = insBtns.find(b => /^yes(?:,\s*i\s*accept.*)?$/i.test((b.innerText || b.textContent || "").replace(/\s+/g," ").trim()));
      if (noBtn || yesBtn) {
        const isSel = b => Boolean(b && (b.checked || b.getAttribute?.("aria-checked")==="true" || b.getAttribute?.("aria-pressed")==="true"));
        insState = isSel(yesBtn) ? "yes" : isSel(noBtn) ? "no" : "unselected";
      } else {
        const insBoxMatch = n => {
          const texts = [
            n.getAttribute?.("aria-label") || "",
            ...(Array.from(n.labels || []).map(l => l.textContent || ""))
          ];
          const lbl = n.closest?.("label");
          if (lbl && (lbl.querySelectorAll?.('input[type="checkbox"]').length || 0) <= 1) {
            texts.push(lbl.innerText || lbl.textContent || "");
          }
          for (let p = n.parentElement, i = 0; p && i < 6; p = p.parentElement, i++) {
            if ((p.querySelectorAll?.('input[type="checkbox"]').length || 0) > 1) break;
            const pText = String(p.innerText || p.textContent || "").replace(/\s+/g, " ").trim();
            if (!pText || pText.length > 260 || /auto[\s_-]*upgrad|confirm(?:ed)?\s*berths/i.test(pText)) break;
            texts.push(pText);
          }
          const sib = n.nextElementSibling || n.parentElement?.nextElementSibling;
          if (sib && !sib.querySelector?.('input[type="checkbox"],[role="checkbox"],[role="switch"]')) {
            texts.push(sib.innerText || sib.textContent || "");
          }
          return texts.some(raw => {
            const clean = String(raw || "").replace(/\s+/g, " ").trim();
            return clean.length < 260 && /travel\s*insurance/i.test(clean) && !/auto[\s_-]*upgrad|confirm(?:ed)?\s*berths/i.test(clean);
          });
        };
        const insBox = Array.from(document.querySelectorAll('input[type="checkbox"],[role="checkbox"],[role="switch"]')).find(n => {
          if (!insBoxMatch(n)) return false;
          if (visible(n)) return true;
          if (Array.from(n.labels || []).some(visible)) return true;
          const lbl = n.closest?.("label");
          if (lbl && visible(lbl)) return true;
          for (let p = n.parentElement, i = 0; p && i < 6; p = p.parentElement, i++) {
            if ((p.querySelectorAll?.('input[type="checkbox"]').length || 0) > 1) break;
            if (visible(p)) return true;
          }
          return false;
        });
        if (insBox) {
          const isChecked = insBox.type === "checkbox" ? Boolean(insBox.checked) : insBox.getAttribute?.("aria-checked") === "true";
          insState = isChecked ? "yes" : "no";
        } else {
          const compactSquare = el => {
            if (!el || !visible(el) || el.localName === "a") return false;
            const r = el.getBoundingClientRect?.();
            return Boolean(r && r.width >= 10 && r.width <= 44 && r.height >= 10 && r.height <= 44 && Math.abs(r.width - r.height) <= 10);
          };
          const boxMarked = box => {
            if (!box) return false;
            if (box.getAttribute?.("aria-checked") === "true" || box.getAttribute?.("aria-pressed") === "true" || box.getAttribute?.("data-state") === "checked") return true;
            const svgs = Array.from(box.querySelectorAll?.("svg") || []).filter(visible);
            if (svgs.some(s => s.querySelector?.("path,polyline,polygon,line"))) return true;
            if (typeof getComputedStyle === "function") {
              try {
                const bg = String(getComputedStyle(box)?.backgroundColor || "").toLowerCase();
                const m = bg.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([0-9.]+))?\s*\)$/);
                if (m && (m[4] === undefined || Number(m[4]) >= 0.2) && !(Number(m[1]) >= 225 && Number(m[2]) >= 225 && Number(m[3]) >= 225)) return true;
                const ok = bg.match(/^oklch\(\s*([0-9.%]+)\s+([0-9.]+)/);
                if (ok && !(parseFloat(ok[1]) >= 0.88 && parseFloat(ok[2]) < 0.05)) return true;
              } catch (_) {}
            }
            return /[✓✔☑]/.test(box.textContent || "");
          };
          let customRow = null;
          let customArea = 999999999;
          for (const el of Array.from(document.querySelectorAll("div,label,button,[role=button],li,section,p,span"))) {
            if (!visible(el) || el.localName === "a" || el.closest?.("header,nav,[role=dialog],a")) continue;
            const txt = String(el.innerText || el.textContent || "").replace(/\s+/g," ").trim();
            if (!txt || txt.length > 260 || !/(?:opt\s+for\s+)?travel\s*insurance/i.test(txt)) continue;
            if (/auto[\s_-]*upgrad|confirm(?:ed)?\s*berths|\bfare\b|\bpassenger\s*\(/i.test(txt)) continue;
            const sq = Array.from(el.querySelectorAll?.("button,[role=checkbox],div,span,i,label") || []).find(c => !c.closest?.("a") && compactSquare(c));
            if (!sq) continue;
            const r = el.getBoundingClientRect?.();
            const area = r ? r.width * r.height : 1;
            if (area > 0 && area < customArea) {
              customArea = area;
              customRow = { el, sq };
            }
          }
          if (customRow) {
            insState = boxMarked(customRow.sq) || boxMarked(customRow.el) ? "yes" : "no";
          }
        }
      }
    }
    let upiState = "missing";
    const wantWallet = cfg.paymentMode === "IRCTC_EWALLET" || cfg.upiApp === "IRCTC_EWALLET";
    const upiNodes = Array.from(document.querySelectorAll('input[type="radio"],[role="radio"],button,[role="button"],label')).filter(visible);
    const upiNode = upiNodes.find(n => {
      const txt = (n.innerText || n.textContent || n.getAttribute?.("aria-label") || "").replace(/\s+/g," ").trim();
      return wantWallet
        ? /\b(?:pay\s+through\s+)?(?:irctc\s*)?(?:e[\s-]*wallet|r[\s-]*wallet|rail\s*wallet)\b|\bcredit.*wallet|\bwallets?\b/i.test(txt)
        : /^(?:pay\s+through\s+)?bhim\s*\/?\s*upi$|^upi$/i.test(txt);
    });
    if (upiNode) {
      const sel = Boolean(upiNode.checked || upiNode.getAttribute?.("aria-checked")==="true" || upiNode.getAttribute?.("aria-pressed")==="true" || upiNode.querySelector?.('input[type="radio"]:checked'));
      upiState = sel ? "selected" : "unselected";
    }
    const fareButtons = Array.from(document.querySelectorAll("button,[role=button],a")).filter(b =>
      /^(?:calculate|check)\s+fare$/i.test((b.innerText || b.textContent || "").replace(/\s+/g," ").trim())
    );
    const visFare = fareButtons.find(visible);
    const fareState = !fareButtons.length ? "missing" : !visFare ? "hidden" : (visFare.disabled || visFare.getAttribute?.("aria-disabled")==="true") ? "disabled" : "enabled";
    report.pageState = {
      paxCount: paxMatch ? Math.min(12, Number(paxMatch[1])) : 0,
      expectedPax: Array.isArray(cfg.passengers) ? Math.min(12, cfg.passengers.length) : 0,
      insurance: insState,
      upi: upiState,
      fare: fareState,
      modal: modalOpen ? "open" : "closed",
      captcha: hasCaptcha ? "visible" : "hidden"
    };
  }

  if (route !== "train-search") return report;

  const passIn = Array.from(document.querySelectorAll('input[type="password"]')).find(visible);
  const userIn = Array.from(document.querySelectorAll(
    'input[autocomplete="username"], app-login input[formcontrolname="userid"], input[formcontrolname="userid"], input[formcontrolname="userId"], input[placeholder*="User" i], input[placeholder*="IRCTC" i]'
  )).find(visible);
  const loginOpen = Boolean(passIn || Array.from(document.querySelectorAll('[role=dialog] input[autocomplete=username], app-login input[autocomplete=username]')).find(visible));

  const code = s => (String(s || "").match(/(?:^|\s+-\s+)([A-Z]{2,5})\s*$/) || [])[1];
  const stationShape = text => {
    const clean = String(text || "").replace(/\s+/g, " ").trim().toUpperCase();
    if (!clean || /^(SELECT|TYPE TO SEARCH)/i.test(clean)) return "empty";
    if (/(?:^|\s+-\s+)[A-Z0-9]{2,5}$/.test(clean)) return "code_last";
    if (/^[A-Z0-9]{2,5}\s*[-–]/.test(clean)) return "code_first";
    if (/\([A-Z0-9]{2,5}\)/.test(clean)) return "code_paren";
    if (/\b[A-Z0-9]{2,5}\b/.test(clean)) return "code_embedded";
    return "text_only";
  };
  const nodes = Array.from(document.querySelectorAll("label,div,span,button,p")).slice(0,1500);
  const months = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");
  const shapes = { From: "missing", To: "missing" };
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
      shapes[label] = stationShape(text);
      field.expected = code(value);
      field.actual = code(text) || (String(text).toUpperCase().match(/\b([A-Z]{2,5})\b/) || [])[1];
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
  report.pageState = {
    loginOverlay: loginOpen ? "open" : "closed",
    loginUser: !userIn ? "missing" : userIn.value ? "filled" : "empty",
    loginPass: !passIn ? "missing" : passIn.value ? "filled" : "empty",
    captcha: hasCaptcha ? "visible" : "hidden",
    fromShape: shapes.From,
    toShape: shapes.To
  };
  return report;
})()

