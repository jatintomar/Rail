(function (globalScope) {
  "use strict";

  function railTrace() {}
  function railTraceOnce() {}
  function railReportAction() {}
  function flushReportToDiagnostics() {}

  function railStep(stepLabel) {
    try {
      if (globalScope.__TATKAL_SIMULATOR_MODE__ || !stepLabel) return;
      var clean = String(stepLabel).trim();
      if (!clean || globalScope.__railLastStepSent === clean) return;
      globalScope.__railLastStepSent = clean;
      if (globalScope.AndroidBridge && typeof globalScope.AndroidBridge.onStepChanged === "function") {
        globalScope.AndroidBridge.onStepChanged(clean);
      }
    } catch (_) {}
  }

  var FALLBACK_SELECTORS = {
    login_user: [
      'app-login input[formcontrolname="userid"]',
      'app-login input[autocomplete="username"]',
      '[role="dialog"] input[autocomplete="username"]',
      'input[autocomplete="username"]',
      'input[formcontrolname="userid"]',
      'input[formcontrolname="userId"]',
      'input[formcontrolname="username"]',
      'input[name="username"]',
      'input[placeholder*="User Name" i]',
      'input[placeholder*="User ID" i]',
      'input[placeholder*="Username" i]',
      'input[placeholder*="IRCTC" i]',
      'input[placeholder*="Email" i]',
      'input[placeholder*="Mobile" i]',
      'input[name="userid"]',
      'input[name="userId"]',
      'input#userId'
    ],
    login_pass: [
      'app-login input[formcontrolname="password"]',
      'input[formcontrolname="password"]',
      'input[type="password"]',
      'input[placeholder*="Password" i]'
    ],
    login_captcha: [
      'app-captcha input#captcha',
      'input[formcontrolname="captcha"]',
      'input#captcha',
      'input[placeholder*="Captcha" i]',
      'input[name*="captcha" i]'
    ],
    login_submit: [
      'app-login button[type="submit"]',
      'form button[type="submit"]'
    ],
    security_ans: [
      'input[formcontrolname="securityAnswer"]',
      'input[placeholder*="Security" i]'
    ],
    src_station: [
      'p-autocomplete#origin input',
      '#origin input',
      '[formcontrolname="origin"] input',
      '[formcontrolname="origin"]',
      'input[placeholder*="From" i]',
      'input[placeholder*="Source" i]',
      'input[aria-label*="From" i]'
    ],
    dst_station: [
      'p-autocomplete#destination input',
      '#destination input',
      '[formcontrolname="destination"] input',
      '[formcontrolname="destination"]',
      'input[placeholder*="Destination" i]',
      'input[placeholder="To*"]',
      'input[aria-label*="Destination" i]',
      'input[aria-label*="To Station" i]'
    ],
    boarding_station: [
      '[formcontrolname="boardingStation"] input',
      '[formcontrolname="boardingStation"]',
      'input[placeholder*="Boarding" i]'
    ],
    journey_date: [
      'p-calendar#jDate input',
      '#jDate input',
      '#journeyDate input',
      '[formcontrolname="jDate"] input',
      '[formcontrolname="journeyDate"] input',
      '[formcontrolname="jDate"]',
      'input[placeholder*="Journey Date" i]'
    ],
    train_no: [
      '[formcontrolname="trainNumber"]',
      'input[placeholder*="Train Number" i]',
      'input[placeholder*="Train No" i]',
      'input[name*="train" i]'
    ],
    quota_select: [
      'p-dropdown#journeyQuota',
      '#journeyQuota',
      '[formcontrolname="journeyQuota"]',
      'select[aria-label*="Quota" i]',
      'select[name*="quota" i]'
    ],
    class_select: [
      'p-dropdown#journeyClass',
      '#journeyClass',
      '[formcontrolname="journeyClass"]',
      'select[aria-label*="Class" i]',
      'select[name*="class" i]'
    ],
    search_trains_btn: [
      'app-jp-input button[type="submit"].search_btn',
      'app-jp-input button[type="submit"]',
      'button.search_btn',
      'button[type="submit"]'
    ],
    psgn_name: [
      'app-passenger p-autocomplete input',
      'app-passenger input[formcontrolname="passengerName"]',
      '[formcontrolname="passengerName"] input',
      '[formcontrolname="passengerName"]',
      'input[placeholder*="Full Name" i]',
      'input[placeholder*="Govt" i]',
      'input[placeholder*="Passenger Name" i]'
    ],
    psgn_age: [
      'app-passenger input[formcontrolname="passengerAge"]',
      'input[formcontrolname="passengerAge"]',
      'input[placeholder*="Age" i]'
    ],
    psgn_gender: [
      'app-passenger select[formcontrolname="passengerGender"]',
      'select[formcontrolname="passengerGender"]',
      '[formcontrolname="passengerGender"]'
    ],
    psgn_berth: [
      'app-passenger select[formcontrolname="passengerBerthChoice"]',
      'select[formcontrolname="passengerBerthChoice"]',
      '[formcontrolname="passengerBerthChoice"]'
    ],
    psgn_meal: [
      'app-passenger select[formcontrolname="passengerFoodChoice"]',
      'select[formcontrolname="passengerFoodChoice"]',
      '[formcontrolname="passengerFoodChoice"]'
    ],
    psgn_nationality: [
      'select[formcontrolname="passengerCountry"]',
      'select[formcontrolname="passengerNationality"]',
      '[formcontrolname="passengerNationality"]'
    ],
    add_psgn_btn: [
      'button[aria-label="Add Passenger"]',
      'app-passenger-input p-panel .prenext'
    ],
    child_name: [
      'app-infant input[formcontrolname="name"]',
      '[formcontrolname="infantName"]',
      'input[placeholder*="Infant" i]'
    ],
    child_age: [
      'app-infant select[formcontrolname="age"]',
      '[formcontrolname="infantAge"]'
    ],
    child_gender: [
      'app-infant select[formcontrolname="gender"]',
      '[formcontrolname="infantGender"]'
    ],
    add_child_btn: [
      'button[aria-label="Add Infant"]'
    ],
    auto_upgrade_chk: [
      'input#autoUpgradation',
      '[formcontrolname="autoUpgradation"]'
    ],
    confirm_berth_chk: [
      'input#confirmberths',
      '[formcontrolname="confirmberths"]',
      '[formcontrolname="bookOnlyIfConfirm"]'
    ],
    gst_number: [
      '[formcontrolname="gstNumber"]',
      'input[placeholder*="GST" i]'
    ],
    payment_method: [
      '[formcontrolname="paymentMethod"]',
      'select[aria-label*="Payment" i]'
    ],
    upi_vpa: [
      '[formcontrolname="upiId"]',
      'input[placeholder*="UPI" i]',
      'input[placeholder*="@" i]'
    ],
    pay_btn: [
      'button[aria-label="Pay"]',
      'button.btn-primary.ng-star-inserted'
    ]
  };

  var KNOWN_STATION_NAME_CODES = {
    "MATHURA": "MTJ",
    "MATHURA JN": "MTJ",
    "NEW DELHI": "NDLS",
    "DELHI": "DLI",
    "HAZRAT NIZAMUDDIN": "NZM",
    "ANAND VIHAR": "ANVT",
    "GWALIOR": "GWL",
    "GWALIOR JN": "GWL",
    "MORENA": "MRA",
    "AGRA": "AGC",
    "AGRA CANTT": "AGC",
    "JHANSI": "VGLJ",
    "BHOPAL": "BPL",
    "RANI KAMALAPATI": "RKMP",
    "MUMBAI": "CSMT",
    "PUNE": "PUNE",
    "LUCKNOW": "LKO",
    "KANPUR": "CNB",
    "VARANASI": "BSB",
    "PATNA": "PNBE",
    "HOWRAH": "HWH",
    "KOLKATA": "KOAA",
    "CHENNAI": "MAS",
    "BENGALURU": "SBC",
    "HYDERABAD": "SC",
    "JAIPUR": "JP",
    "AHMEDABAD": "ADI",
    "SURAT": "ST",
    "INDORE": "INDB"
  };

  var QUOTA_TEXT_MAP = {
    GN: ["general", "gn"],
    TQ: ["tatkal", "tq"],
    PT: ["premium tatkal", "pt"],
    LD: ["ladies", "ld"],
    SS: ["lower berth", "sr.citizen", "senior", "ss"],
    HP: ["divyaang", "divyang", "handicapped", "hp"],
    DP: ["duty pass", "dp"]
  };

  var CLASS_TEXT_MAP = {
    "1A": ["ac first class", "first ac", "1a"],
    "2A": ["ac 2 tier", "2a"],
    "3A": ["ac 3 tier", "3a"],
    "3E": ["ac 3 economy", "3e"],
    "SL": ["sleeper", "sl"],
    "CC": ["ac chair car", "chair car", "cc"],
    "EC": ["exec. chair car", "executive", "ec"],
    "EA": ["anubhuti", "ea"],
    "2S": ["second sitting", "2s"]
  };

  var GENDER_PILL_MAP = {
    M: ["male"],
    F: ["female"],
    T: ["transgender", "other"]
  };

  var BERTH_PILL_MAP = {
    LB: ["lower"],
    MB: ["middle"],
    UB: ["upper"],
    SL: ["side lower"],
    SU: ["side upper"],
    WS: ["window side", "window"],
    "": ["no preference"]
  };

  var MEAL_PILL_MAP = {
    V: ["veg", "veg.", "vegetarian", "veg meal"],
    N: ["non veg", "non-veg", "non vegetarian", "non-vegetarian", "non veg meal"],
    D: ["no food", "no meal", "none", "dont want food", "don't want food"]
  };

  var UPI_PROVIDER_TEXT_MAP = {
    BHIM_UPI: ["bhim", "upi", "paytm"],
    GPAY: ["google pay", "gpay", "bhim", "upi"],
    PHONEPE: ["phonepe", "phone pe", "bhim", "upi"],
    PAYTM: ["paytm", "bhim", "upi"],
    IRCTC_EWALLET: ["irctc ewallet", "irctc e-wallet", "ewallet", "e-wallet", "r-wallet", "rail wallet"]
  };

  function isWalletPaymentMode(config) {
    if (!config) return false;
    var mode = String(config.paymentMode || "").toUpperCase();
    var app = String(config.upiApp || "").toUpperCase();
    return mode === "IRCTC_EWALLET" || app === "IRCTC_EWALLET";
  }

  var MONTH_NAMES_SHORT = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
  var MONTH_NAMES_FULL = [
    "january", "february", "march", "april", "may", "june",
    "july", "august", "september", "october", "november", "december"
  ];
  if (!globalScope.__tatkalPendingStationTimers) {
    globalScope.__tatkalPendingStationTimers = [];
  }

  function scheduleStationTimer(fn, delayMs) {
    var timers = globalScope.__tatkalPendingStationTimers;
    var id = setTimeout(function () {
      var index = timers.indexOf(id);
      if (index < 0) return;
      timers.splice(index, 1);
      if (globalScope.__tatkalManualPaused) return cancelPendingStationQueue();
      try {
        fn();
      } catch (error) {
        railTrace("timer","exception",error);
        // A failed DOM update must not leave the queue permanently busy.
        cancelPendingStationQueue();
        throw error;
      }
    }, delayMs);
    timers.push(id);
    return id;
  }

  function cancelPendingStationQueue() {
    railTrace("queue","cancel");
    var timers = globalScope.__tatkalPendingStationTimers || [];
    while (timers.length > 0) {
      clearTimeout(timers.pop());
    }
    globalScope.__tatkalStationQueueRunning = false;
  }

  function wasStationOverlayRecentlyTouched() {
    if (globalScope.__TATKAL_SIMULATOR_MODE__) return false;
    var last = globalScope.__tatkalLastStationTouchAt || 0;
    return Date.now() - last < 2500;
  }

  function isUserLockedNode(el) {
    if (!el) return false;
    if (el.getAttribute && el.getAttribute("data-user-edited") === "true") return true;
    return false;
  }

  function parseJsonInput(input) {
    if (!input) return {};
    if (typeof input === "string") {
      try {
        return JSON.parse(input);
      } catch (_err) {
        return {};
      }
    }
    return typeof input === "object" ? input : {};
  }

  function isVisible(el) {
    if (!el || el.nodeType !== 1) return false;
    try {
      var style = (el.ownerDocument.defaultView || window).getComputedStyle(el);
      if (style.display === "none" || style.visibility === "hidden" || parseFloat(style.opacity || "1") === 0) {
        return false;
      }
      var rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) return true;
      var tag = el.tagName.toLowerCase();
      if (tag === "p-dropdown" || tag === "p-autocomplete" || tag === "p-calendar") {
        var child = el.querySelector("input, select, div, span");
        if (child) {
          var cr = child.getBoundingClientRect();
          return cr.width > 0 && cr.height > 0;
        }
      }
    } catch (_err) {
      return true;
    }
    return false;
  }

  function isExcluded(el, excludeNodes) {
    if (!el || !excludeNodes || excludeNodes.length === 0) return false;
    for (var i = 0; i < excludeNodes.length; i++) {
      if (excludeNodes[i] === el) return true;
    }
    return false;
  }

  function queryFirst(scope, selector, excludeNodes) {
    if (!selector || typeof selector !== "string") return null;
    try {
      var all = scope.querySelectorAll(selector);
      for (var i = 0; i < all.length; i++) {
        if (!isExcluded(all[i], excludeNodes) && isVisible(all[i])) return all[i];
      }
      for (var j = 0; j < all.length; j++) {
        if (!isExcluded(all[j], excludeNodes)) return all[j];
      }
      return null;
    } catch (_err) {
      return null;
    }
  }

  function queryAll(scope, selector) {
    if (!selector || typeof selector !== "string") return [];
    try {
      return Array.prototype.slice.call(scope.querySelectorAll(selector));
    } catch (_err) {
      return [];
    }
  }

  function resolveField(scope, selectorsMap, key, excludeNodes) {
    var primarySel = selectorsMap && selectorsMap[key];
    if (primarySel) {
      var found = queryFirst(scope, primarySel, excludeNodes);
      if (found) return found;
    }
    var fallbacks = FALLBACK_SELECTORS[key] || [];
    for (var i = 0; i < fallbacks.length; i++) {
      var candidate = queryFirst(scope, fallbacks[i], excludeNodes);
      if (candidate) return candidate;
    }
    return findSmartFieldByHint(scope, key, excludeNodes);
  }

  function resolveAllFields(scope, selectorsMap, key) {
    var primarySel = selectorsMap && selectorsMap[key];
    if (primarySel) {
      var matched = queryAll(scope, primarySel).filter(isVisible);
      if (matched.length > 0) return matched;
    }
    var fallbacks = FALLBACK_SELECTORS[key] || [];
    for (var i = 0; i < fallbacks.length; i++) {
      var cand = queryAll(scope, fallbacks[i]).filter(isVisible);
      if (cand.length > 0) return cand;
    }
    var smart = findSmartFieldByHint(scope, key, []);
    return smart ? [smart] : [];
  }

  function getFieldLabelText(el, scope) {
    var parts = [];
    if (el.id) {
      try {
        var lblFor = (scope || document).querySelector('label[for="' + el.id + '"]');
        if (lblFor && lblFor.textContent) parts.push(lblFor.textContent);
      } catch (_err) {}
    }
    var parentField = el.closest ? el.closest(".p-field, .field, .form-group, div") : null;
    for (var depth = 0; depth < 2 && parentField; depth++) {
      var lbl = parentField.querySelector("label, span, p");
      if (lbl && lbl.textContent && lbl.textContent.length < 60) {
        parts.push(lbl.textContent);
      }
      parentField = parentField.parentElement;
    }
    return parts.join(" ");
  }

  function findSmartFieldByHint(scope, key, excludeNodes) {
    var patterns = {
      login_user: /user\s*id|user\s*name|username|userid|mobile\s*number|email/i,
      login_pass: /password|passwd/i,
      login_captcha: /captcha|verification\s*code|security\s*code/i,
      src_station: /\bfrom\b|source\s*station|origin/i,
      dst_station: /\bto\b|destination/i,
      train_no: /train\s*number|train\s*no/i,
      journey_date: /journey\s*date/i,
      quota_select: /quota/i,
      class_select: /\bclass\b/i,
      psgn_name: /full\s*name|govt\.?\s*id|passenger\s*name/i,
      psgn_age: /\bage\b/i
    };
    var regex = patterns[key];
    if (!regex) return null;

    var inputs = scope.querySelectorAll("input, select");
    for (var i = 0; i < inputs.length; i++) {
      var el = inputs[i];
      if (isExcluded(el, excludeNodes) || !isVisible(el)) continue;
      var type = (el.getAttribute("type") || "").toLowerCase();
      if (type === "hidden" || type === "checkbox" || type === "radio") continue;
      var sig = [
        el.getAttribute("placeholder") || "",
        el.getAttribute("aria-label") || "",
        el.getAttribute("name") || "",
        el.getAttribute("id") || "",
        el.getAttribute("formcontrolname") || "",
        el.getAttribute("autocomplete") || "",
        getFieldLabelText(el, scope)
      ].join(" ");
      if (regex.test(sig)) {
        if (key === "login_user" && type === "password") continue;
        if (key === "src_station" && /destination|\bto\b/i.test(sig)) continue;
        if (key === "dst_station" && /\bfrom\b|origin|source/i.test(sig)) continue;
        if (key === "psgn_age" && /full\s*name|govt/i.test(el.getAttribute("placeholder") || "")) continue;
        return el;
      }
    }
    return null;
  }

  function dispatchAngularEvents(target) {
    var events = ["focus", "compositionstart", "input", "keydown", "keyup", "compositionend", "change", "blur"];
    for (var i = 0; i < events.length; i++) {
      try {
        target.dispatchEvent(new Event(events[i], { bubbles: true, cancelable: true }));
      } catch (_err) {}
    }
  }

  function fieldIdentity(el) {
    if (!el || !el.getAttribute) return "";
    var labels = Array.from(el.labels || []).map(function (label) { return label.textContent; });
    var previous = el.previousElementSibling;
    if (previous && /^(LABEL|SPAN|P)$/.test(previous.tagName)) labels.push(previous.textContent);
    for (var parent = el.parentElement, depth = 0; parent && depth < 2; parent = parent.parentElement, depth++) {
      if (parent.querySelectorAll("input,select").length !== 1) break;
      var prev = parent.previousElementSibling;
      if (prev && /^(LABEL|SPAN|P)$/.test(prev.tagName)) labels.push(prev.textContent);
      Array.from(parent.children || []).forEach(function (child) {
        if (/^(LABEL|SPAN|P)$/.test(child.tagName) && !child.querySelector("input,select") &&
            (child.textContent || "").trim().length < 48) {
          labels.push(child.textContent);
        }
      });
    }
    return ["name","id","placeholder","aria-label","formcontrolname","autocomplete"].map(function (key) {
      return el.getAttribute(key) || "";
    }).concat(labels).join(" ");
  }

  function identityField(el) {
    return /birth|bday|dob|passport|travel[\s_-]*document|id[\s_-]*(card|number|proof)|document[\s_-]*(no|number)/i.test(fieldIdentity(el));
  }

  function normalized(value) {
    return String(value || "").trim().replace(/\s+/g," ").toUpperCase();
  }

  function countrySelect(root) {
    var choices = Array.from(root.querySelectorAll("select")).filter(function (el) {
      if (!isVisible(el) || identityField(el)) return false;
      if (/nationality|citizenship|passengerCountry/i.test(fieldIdentity(el))) return true;
      var parent = el.parentElement;
      for (var i = 0; parent && i < 3; i++, parent = parent.parentElement) {
        if (parent.querySelectorAll("select").length !== 1) break;
        if (Array.from(parent.querySelectorAll("label,span,p")).some(function (label) {
          return /^(nationality|citizenship)\s*[:*]?$/i.test(label.textContent.trim());
        })) return true;
      }
      return false;
    });
    return choices.length === 1 ? choices[0] : null;
  }

  function matchCountry(select, requested, write) {
    var country = normalized(requested);
    if (!select || !select.options || !country || country === "OTHER" || identityField(select)) return false;
    var india = /^(IN|IND|INDIA|INDIAN)$/.test(country);
    var options = Array.from(select.options).filter(function (opt) {
      if (opt.disabled) return false;
      var text = normalized(opt.textContent || opt.text);
      return india ? /^(INDIA|INDIAN|INDIA \(IN\)|INDIA \(IND\)|IN - INDIA)$/.test(text)
        : text === country || normalized(opt.value) === country ||
          text.indexOf(country + " (") === 0 || text.indexOf("(" + country + ")") !== -1;
    });
    if (options.length !== 1) return false;
    var index = Array.from(select.options).indexOf(options[0]);
    if (select.selectedIndex === index) return true;
    if (!write || select.disabled || isUserLockedNode(select)) return false;
    select.selectedIndex = index;
    select.dispatchEvent(new Event("input", {bubbles:true}));
    select.dispatchEvent(new Event("change", {bubbles:true}));
    return select.selectedIndex === index;
  }

  function isCompactSquareIndicator(el) {
    if (!el || !el.getBoundingClientRect || !isVisible(el)) return false;
    var tag = el.tagName ? el.tagName.toLowerCase() : "";
    if (tag === "a") return false;
    var r = el.getBoundingClientRect();
    return r.width >= 10 && r.width <= 44 && r.height >= 10 && r.height <= 44 &&
      Math.abs(r.width - r.height) <= 10;
  }

  function elementHasCheckMark(node) {
    if (!node) return false;
    if (node.querySelectorAll) {
      var svgs = node.querySelectorAll("svg");
      for (var i = 0; i < svgs.length; i++) {
        var svg = svgs[i];
        if (!isVisible(svg)) continue;
        if (svg.querySelector("path, polyline, polygon, line")) return true;
        var children = svg.children || [];
        if (children.length && !svg.querySelector("rect")) return true;
      }
      var icons = node.querySelectorAll('i, span[class*="check" i], [class*="tick" i]');
      for (var j = 0; j < icons.length; j++) {
        var ic = icons[j];
        if (!isVisible(ic)) continue;
        var cls = typeof ic.className === "string" ? ic.className : "";
        if (/\b(?:pi-check|fa-check|check|tick)\b/i.test(cls) && !/\buncheck/i.test(cls)) return true;
      }
    }
    var txt = (node.textContent || "").trim();
    return /[✓✔☑]/.test(txt);
  }

  function isColoredCheckboxBg(node) {
    if (!node || typeof globalScope.getComputedStyle !== "function") return null;
    try {
      var style = globalScope.getComputedStyle(node);
      if (!style) return null;
      var bg = String(style.backgroundColor || "").trim().toLowerCase();
      if (!bg || bg === "transparent") return false;
      var m = bg.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([0-9.]+))?\s*\)$/);
      if (m) {
        var r = Number(m[1]), g = Number(m[2]), b = Number(m[3]);
        var a = m[4] !== undefined ? Number(m[4]) : 1;
        if (a < 0.2) return false;
        if (r >= 225 && g >= 225 && b >= 225) return false;
        return true;
      }
      var ok = bg.match(/^oklch\(\s*([0-9.%]+)\s+([0-9.]+)\s+[0-9.]+(?:\s*\/\s*([0-9.%]+))?\s*\)$/);
      if (ok) {
        var lVal = ok[1].indexOf("%") !== -1 ? parseFloat(ok[1]) / 100 : parseFloat(ok[1]);
        var cVal = parseFloat(ok[2]);
        var oAlpha = ok[3] ? (ok[3].indexOf("%") !== -1 ? parseFloat(ok[3]) / 100 : parseFloat(ok[3])) : 1;
        if (oAlpha < 0.2) return false;
        if (lVal >= 0.88 && cVal < 0.05) return false;
        return true;
      }
      return null;
    } catch (_err) {
      return null;
    }
  }

  function detectCheckboxState(row, boxNode) {
    var nativeInput = row && row.querySelector ? row.querySelector('input[type="checkbox"]') : null;
    if (nativeInput) return Boolean(nativeInput.checked);
    if (row && row.type === "checkbox") return Boolean(row.checked);

    var nodes = [];
    if (boxNode) nodes.push(boxNode);
    if (row && row !== boxNode) nodes.push(row);
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (!n || !n.getAttribute) continue;
      var aria = n.getAttribute("aria-checked");
      if (aria === "true") return true;
      if (aria === "false") return false;
      var pressed = n.getAttribute("aria-pressed");
      if (pressed === "true") return true;
      if (pressed === "false") return false;
      var dataState = n.getAttribute("data-state");
      if (dataState === "checked") return true;
      if (dataState === "unchecked") return false;
      var dataChecked = n.getAttribute("data-checked");
      if (dataChecked === "true") return true;
      if (dataChecked === "false") return false;
      var cls = typeof n.className === "string" ? n.className : "";
      if (cls) {
        var tokens = cls.toLowerCase().split(/\s+/);
        for (var t = 0; t < tokens.length; t++) {
          var tok = tokens[t];
          if (!tok || tok.indexOf(":") !== -1) continue;
          if (/^(?:checked|is-checked|p-highlight|p-checkbox-checked|mat-checkbox-checked|ant-checkbox-checked)$/.test(tok)) return true;
          if (/^(?:unchecked|is-unchecked)$/.test(tok)) return false;
        }
      }
    }

    var visualBox = boxNode || findVisualBoxNode(row);
    if (visualBox) {
      if (elementHasCheckMark(visualBox)) return true;
      var colored = isColoredCheckboxBg(visualBox);
      if (colored === true) return true;
      if (colored === false && isVisible(visualBox)) return false;
      if (visualBox.querySelectorAll && visualBox.querySelectorAll("svg, path").length === 0 &&
          typeof globalScope.getComputedStyle !== "function") {
        return false;
      }
    }
    return null;
  }

  function findVisualBoxNode(row) {
    if (!row) return null;
    if (row.matches && row.matches('input[type="checkbox"], [role="checkbox"], [role="switch"]')) return row;
    var rowRect = row.getBoundingClientRect ? row.getBoundingClientRect() : null;
    var ariaBox = row.querySelector ? row.querySelector('input[type="checkbox"], [role="checkbox"], [role="switch"]') : null;
    if (ariaBox && isVisible(ariaBox)) return ariaBox;
    if (!row.querySelectorAll) return isCompactSquareIndicator(row) ? row : null;
    var candidates = Array.from(row.querySelectorAll('button, [role="checkbox"], [role="button"], div, span, i, label'));
    var best = null;
    var bestScore = -1;
    for (var i = 0; i < candidates.length; i++) {
      var c = candidates[i];
      if (!isCompactSquareIndicator(c)) continue;
      if (c.closest && c.closest("a")) continue;
      var r = c.getBoundingClientRect();
      var score = 1;
      if (c.tagName && c.tagName.toLowerCase() === "button") score += 4;
      if (c.getAttribute && (c.getAttribute("role") === "checkbox" || c.getAttribute("tabindex") != null)) score += 3;
      if (elementHasCheckMark(c)) score += 3;
      if (isColoredCheckboxBg(c) === true) score += 2;
      if (rowRect && rowRect.width > 60 && r.left <= rowRect.left + rowRect.width * 0.45) score += 2;
      if (score > bestScore) {
        bestScore = score;
        best = c;
      }
    }
    return best || (isCompactSquareIndicator(row) ? row : null);
  }

  function checkboxClickTarget(el) {
    if (!el) return null;
    if (el.nodeType === 1 && !el.matches('input[type="checkbox"], [role="checkbox"], [role="switch"]')) {
      var box = findVisualBoxNode(el);
      if (box && isVisible(box)) {
        var boxTag = box.tagName ? box.tagName.toLowerCase() : "";
        var ptrNone = false;
        if (typeof globalScope.getComputedStyle === "function") {
          try { ptrNone = globalScope.getComputedStyle(box).pointerEvents === "none"; } catch (_err) {}
        }
        if (!ptrNone && (boxTag === "button" || box.getAttribute("role") === "checkbox" ||
            box.getAttribute("tabindex") != null || !isVisible(el))) {
          return box;
        }
        if (!ptrNone && box !== el) return box;
      }
      if (isVisible(el) && !(el.closest && el.closest("a"))) return el;
    }
    if (isVisible(el)) return el;
    var visLabel = Array.from(el.labels || []).find(isVisible);
    if (visLabel) return visLabel;
    var wrappedLabel = el.closest && el.closest("label");
    if (wrappedLabel && isVisible(wrappedLabel)) return wrappedLabel;
    for (var p = el.parentElement, i = 0; p && i < 6; p = p.parentElement, i++) {
      if (p.querySelectorAll('input[type="checkbox"]').length > 1) break;
      var roleNode = p.querySelector('[role="checkbox"],[role="switch"],label');
      if (roleNode && isVisible(roleNode)) return roleNode;
      if (isVisible(p)) return p;
    }
    var sib = el.nextElementSibling || (el.parentElement && el.parentElement.nextElementSibling);
    if (sib && isVisible(sib) && !(sib.closest && sib.closest("a"))) return sib;
    return null;
  }

  function checkboxRowMatch(box, matcher, excludeMatcher) {
    if (!box) return false;
    var aria = normalized(box.getAttribute && box.getAttribute("aria-label"));
    if (aria && matcher.test(aria) && (!excludeMatcher || !excludeMatcher.test(aria))) return true;
    var lblMatch = Array.from(box.labels || []).some(function (l) {
      var t = normalized(l.textContent);
      return t && t.length < 260 && matcher.test(t) && (!excludeMatcher || !excludeMatcher.test(t));
    });
    if (lblMatch) return true;
    var closestLabel = box.closest && box.closest("label");
    if (closestLabel && closestLabel.querySelectorAll('input[type="checkbox"]').length <= 1) {
      var cTxt = normalized(closestLabel.innerText || closestLabel.textContent);
      if (cTxt && cTxt.length < 260 && matcher.test(cTxt) && (!excludeMatcher || !excludeMatcher.test(cTxt))) return true;
    }
    for (var p = box.parentElement, i = 0; p && i < 7; p = p.parentElement, i++) {
      if (p.querySelectorAll('input[type="checkbox"]').length > 1) break;
      var roleBoxes = p.querySelectorAll('[role="checkbox"],[role="switch"]');
      if (!p.querySelector('input[type="checkbox"]') && roleBoxes.length > 1) break;
      var pTxt = normalized(p.innerText || p.textContent);
      if (!pTxt || pTxt.length > 260) break;
      if (excludeMatcher && excludeMatcher.test(pTxt)) break;
      if (matcher.test(pTxt)) return true;
    }
    var sibs = [box.nextElementSibling, box.parentElement && box.parentElement.nextElementSibling];
    for (var s = 0; s < sibs.length; s++) {
      var sib = sibs[s];
      if (!sib || (sib.querySelector && sib.querySelector('input[type="checkbox"],[role="checkbox"],[role="switch"]'))) continue;
      var sTxt = normalized(sib.innerText || sib.textContent);
      if (sTxt && sTxt.length < 260 && matcher.test(sTxt) && (!excludeMatcher || !excludeMatcher.test(sTxt))) return true;
    }
    return false;
  }

  function findCustomPreferenceRow(scope, matcher, excludeMatcher) {
    var nodes = Array.from(scope.querySelectorAll("div, label, button, [role='button'], li, section, p, span"));
    var best = null;
    var bestArea = 999999999;
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (!isVisible(el)) continue;
      var tag = el.tagName ? el.tagName.toLowerCase() : "";
      if (tag === "a" || (el.closest && el.closest("header, nav, app-header, app-login, [role='dialog'], .cdk-overlay-pane, a"))) continue;
      var txt = normalized(el.innerText || el.textContent);
      if (!txt || txt.length > 260 || !matcher.test(txt)) continue;
      if (excludeMatcher && excludeMatcher.test(txt)) continue;
      var box = findVisualBoxNode(el);
      if (!box) continue;
      var rect = el.getBoundingClientRect();
      var area = rect.width * rect.height;
      if (area > 0 && area < bestArea) {
        best = el;
        bestArea = area;
      }
    }
    return best;
  }

  function preferenceControl(scope, selectors, key, label, excludeLabel) {
    var exclude = excludeLabel || /TRAVEL\s*INSURANCE|TERMS\s*&?\s*CONDITIONS/;
    var choices = Array.from(scope.querySelectorAll('input[type="checkbox"],[role="checkbox"],[role="switch"]'));
    var matches = choices.filter(function (box) {
      if (box.closest && box.closest("header, nav, app-header, app-login, [role='dialog']")) return false;
      return checkboxRowMatch(box, label, exclude);
    });
    if (matches.length === 1) return matches[0];
    if (matches.length > 1) return null;
    var fallback = resolveField(scope, selectors, key);
    if (fallback) {
      var box = fallback.matches('input[type="checkbox"],[role="checkbox"],[role="switch"]') ? fallback :
        fallback.querySelector('input[type="checkbox"],[role="checkbox"],[role="switch"]');
      if (box && (label.test(normalized(fieldIdentity(box))) || label.test(normalized(fieldIdentity(fallback))))) {
        return box;
      }
    }
    return findCustomPreferenceRow(scope, label, exclude);
  }

  function setCheckboxValue(el, desiredState) {
    if (!el || typeof desiredState !== "boolean" || isUserLockedNode(el) ||
        el.disabled || (el.getAttribute && el.getAttribute("aria-disabled") === "true")) return false;
    var boxNode = el.matches && el.matches('input[type="checkbox"],[role="checkbox"],[role="switch"]') ? el : findVisualBoxNode(el);
    function checked() {
      return detectCheckboxState(el, boxNode);
    }
    var current = checked();
    if (current === null) return false;
    if (current === desiredState) return false;
    var target = checkboxClickTarget(el);
    if (!target || isUserLockedNode(target) || (target.closest && target.closest("a"))) return false;
    // Allow re-enforcing if the page resets the state later, while avoiding double-toggle within 400ms.
    var lastAt = Number((el.getAttribute && el.getAttribute("data-rail-toggle-at")) || "0");
    if (el.getAttribute && el.getAttribute("data-rail-pref") === String(desiredState) &&
        Date.now() - lastAt < 400) return false;
    if (el.setAttribute) {
      el.setAttribute("data-rail-pref", String(desiredState));
      el.setAttribute("data-rail-toggle-at", String(Date.now()));
      el.setAttribute("data-rail-toggling", "true");
    }
    if (target !== el && target.setAttribute) target.setAttribute("data-rail-toggling", "true");
    try { target.click(); } finally {
      if (el.removeAttribute) el.removeAttribute("data-rail-toggling");
      if (target !== el && target.removeAttribute) target.removeAttribute("data-rail-toggling");
    }
    return checked() === desiredState;
  }

  function extractStationCode(val) {
    var trimmed = String(val || "").trim().toUpperCase();
    if (!trimmed) return "";

    if (trimmed.indexOf(" - ") !== -1) {
      var parts = trimmed.split(" - ");
      var afterDash = parts[parts.length - 1]
        .split("(")[0]
        .trim()
        .split(/\s+/)[0] || "";
      if (/^[A-Z0-9]{2,5}$/.test(afterDash)) return afterDash;
      var beforeDash = parts[0].trim();
      if (/^[A-Z0-9]{2,5}$/.test(beforeDash)) return beforeDash;
    }

    var parenMatch = trimmed.match(/\(([A-Z0-9]{2,5})\)/);
    if (parenMatch) return parenMatch[1];

    if (/^[A-Z0-9]{2,5}$/.test(trimmed)) return trimmed;

    return KNOWN_STATION_NAME_CODES[trimmed] || "";
  }

  function setNativeInputValue(target, text) {
    var tag = target.tagName ? target.tagName.toLowerCase() : "input";
    var proto =
      tag === "textarea"
        ? globalScope.HTMLTextAreaElement && globalScope.HTMLTextAreaElement.prototype
        : globalScope.HTMLInputElement && globalScope.HTMLInputElement.prototype;
    var descriptor = proto ? Object.getOwnPropertyDescriptor(proto, "value") : null;
    if (descriptor && typeof descriptor.set === "function") {
      descriptor.set.call(target, text);
    } else {
      target.value = text;
    }
    target.setAttribute("data-autofilled", "true");
    try {
      target.dispatchEvent(new Event("focus", { bubbles: true }));
      target.dispatchEvent(new Event("input", { bubbles: true, cancelable: true }));
      target.dispatchEvent(new KeyboardEvent("keydown", { key: text.slice(-1) || "a", bubbles: true }));
      target.dispatchEvent(new KeyboardEvent("keyup", { key: text.slice(-1) || "a", bubbles: true }));
      target.dispatchEvent(new Event("change", { bubbles: true }));
    } catch (_err) {}
  }

  /**
   * Finds custom IRCTC BETA (eticket) interactive cards by leading label ("From", "To", "Date", "Quota").
   */
  function findBetaFieldCard(scope, labelRegex, oppositeRegex, excludeNodes) {
    var blocks = scope.querySelectorAll("div, button, [role='button'], [tabindex]");
    var best = null;
    var bestArea = 999999999;

    for (var i = 0; i < blocks.length; i++) {
      var el = blocks[i];
      if (isExcluded(el, excludeNodes) || !isVisible(el)) continue;
      if (el.closest && el.closest("header, nav, app-header, [role='dialog'], .cdk-overlay-pane")) continue;

      var rect = el.getBoundingClientRect();
      if (rect.width < 120 || rect.height < 36 || rect.height > 150) continue;

      var rawText = (el.innerText || el.textContent || "").replace(/\s+/g, " ").trim();
      if (!rawText || rawText.length > 140) continue;
      if (!labelRegex.test(rawText)) continue;
      if (oppositeRegex && oppositeRegex.test(rawText.split(/\s+/).slice(0, 3).join(" "))) continue;

      var area = rect.width * rect.height;
      if (area < bestArea) {
        best = el;
        bestArea = area;
      }
    }
    return best;
  }

  function findActiveOverlaySearchInput(doc) {
    var overlaySelectors = [
      '[role="dialog"] input',
      '.cdk-overlay-pane input',
      '.p-dialog input',
      '.modal input',
      'input[type="search"]',
      'input[placeholder*="Search" i]',
      'input[placeholder*="Station" i]',
      'input[placeholder*="Enter" i]'
    ];
    for (var s = 0; s < overlaySelectors.length; s++) {
      var candidates = doc.querySelectorAll(overlaySelectors[s]);
      for (var i = 0; i < candidates.length; i++) {
        var inp = candidates[i];
        if (!isVisible(inp)) continue;
        var t = (inp.getAttribute("type") || "").toLowerCase();
        if (t === "password" || t === "checkbox" || t === "radio" || t === "hidden") continue;
        var sig = ((inp.getAttribute("placeholder") || "") + " " + (inp.id || "")).toLowerCase();
        if (/captcha|user|pass|full name|age/.test(sig)) continue;
        return inp;
      }
    }
    if (doc.activeElement && doc.activeElement.tagName && doc.activeElement.tagName.toLowerCase() === "input") {
      if (isVisible(doc.activeElement)) return doc.activeElement;
    }
    return null;
  }

  function clickExactStationOption(doc, stationCode, fullStationValue) {
    if (!stationCode) return false;
    var codeUpper = stationCode.toUpperCase();
    var exactDashRegex = new RegExp("(^|\\s|-|\\()" + codeUpper + "($|\\s|\\)|-)", "i");
    var cityUpper = String(fullStationValue || "")
      .split("-")[0]
      .replace(/\(.*\)/, "")
      .trim()
      .toUpperCase();

    var selectors = [
      ".ui-autocomplete-items li",
      ".p-autocomplete-items li",
      ".p-autocomplete-item",
      "ul[role='listbox'] li",
      "[role='option']",
      ".cdk-overlay-pane li",
      ".cdk-overlay-pane button",
      ".cdk-overlay-pane a",
      ".cdk-overlay-pane div",
      "[role='dialog'] li",
      "[role='dialog'] button",
      "[role='dialog'] a",
      "[role='dialog'] div",
      ".p-overlaypanel li",
      ".p-overlaypanel div",
      "[class*='modal'] li",
      "[class*='modal'] button",
      "[class*='modal'] div",
      "[class*='sheet'] li",
      "[class*='sheet'] button",
      "[class*='sheet'] div",
      "[class*='station'] li",
      "[class*='station'] button",
      "[class*='station'] div"
    ].join(", ");

    var items = doc.querySelectorAll(selectors);
    var bestItem = null;
    var bestScore = -1;
    var bestArea = 999999999;

    for (var i = 0; i < items.length; i++) {
      var item = items[i];
      if (!isVisible(item)) continue;
      if (item.closest && item.closest("header, nav, app-header")) continue;
      if (item.querySelector && item.querySelector("input")) continue;

      var rect = item.getBoundingClientRect ? item.getBoundingClientRect() : null;
      if (rect && (rect.height < 24 || rect.height > 130 || rect.width < 120)) continue;

      var txt = (item.innerText || item.textContent || "").replace(/\s+/g, " ").trim().toUpperCase();
      if (!txt || txt.length < 3 || txt.length > 140) continue;
      if (/^(CLOSE|CANCEL|CLEAR|BACK|OK|SELECT STATION|SEARCH|FROM|TO)$/.test(txt)) continue;
      if (/NO\s*(RESULTS?|STATIONS?)\s*FOUND/.test(txt)) continue;

      var hasCode = exactDashRegex.test(txt);
      var hasCity = cityUpper.length >= 4 && txt.indexOf(cityUpper) !== -1;
      if (!hasCode && (betaPage("train-search") || !hasCity)) continue;

      var score = (hasCode ? 10 : 0) + (hasCity ? 5 : 0);
      if (item.tagName && /^(LI|BUTTON|A)$/.test(item.tagName.toUpperCase())) score += 2;
      var area = rect ? rect.width * rect.height : txt.length;

      if (score > bestScore || (score === bestScore && area < bestArea)) {
        bestScore = score;
        bestArea = area;
        bestItem = item;
      }
    }

    if (bestItem) {
      bestItem.click();
      return true;
    }
    return false;
  }

  function closeDanglingStationOverlay(doc) {
    try {
      doc.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", keyCode: 27, bubbles: true }));
    } catch (_err) {}
    var closeBtns = doc.querySelectorAll('[role="dialog"] button[aria-label*="close" i], .cdk-overlay-pane button[aria-label*="close" i]');
    for (var i = 0; i < closeBtns.length; i++) {
      if (isVisible(closeBtns[i])) {
        closeBtns[i].click();
        break;
      }
    }
  }

  function setClassicAutocompleteInput(target, valueStr, onDone) {
    var doc = target.ownerDocument || document;
    if (isUserLockedNode(target) || wasStationOverlayRecentlyTouched()) {
      if (onDone) onDone(false);
      return false;
    }

    var stationCode = extractStationCode(valueStr);
    if (!stationCode) {
      if (globalScope.__TATKAL_SIMULATOR_MODE__) {
        setNativeInputValue(target, valueStr);
        if (onDone) onDone(true);
        return true;
      }
      if (onDone) onDone(false);
      return false;
    }

    var currentUpper = (target.value || "").toUpperCase();
    if (new RegExp("\\b" + stationCode + "\\b").test(currentUpper)) {
      if (onDone) onDone(false);
      return false;
    }

    if (target.getAttribute("data-tatkal-ac-done") === stationCode) {
      if (onDone) onDone(false);
      return false;
    }

    if (globalScope.__TATKAL_SIMULATOR_MODE__) {
      target.setAttribute("data-tatkal-ac-done", stationCode);
      setNativeInputValue(target, valueStr);
      if (onDone) onDone(true);
      return true;
    }

    target.setAttribute("data-tatkal-ac-done", stationCode);
    try { target.focus(); } catch (_err) {}
    setNativeInputValue(target, stationCode);

    scheduleStationTimer(function () {
      if (globalScope.__tatkalManualPaused || wasStationOverlayRecentlyTouched() || isUserLockedNode(target)) {
        if (onDone) onDone(false);
        return;
      }
      var clicked = clickExactStationOption(doc, stationCode);
      if (!clicked) {
        scheduleStationTimer(function () {
          var retryClicked = false;
          if (!globalScope.__tatkalManualPaused && !wasStationOverlayRecentlyTouched()) {
            retryClicked = clickExactStationOption(doc, stationCode);
          }
          if (onDone) onDone(retryClicked);
        }, 300);
      } else {
        if (onDone) onDone(true);
      }
    }, 520);

    return true;
  }

  function hasInvalidStationAlert(doc, taskKey) {
    var bodyTxt = (doc.body && (doc.body.innerText || doc.body.textContent)) || "";
    if (taskKey === "src_station") {
      return /invalid\s+(from|source|origin)\s+station/i.test(bodyTxt);
    }
    if (taskKey === "dst_station") {
      return /invalid\s+(destination|to)\s+station/i.test(bodyTxt);
    }
    return false;
  }

  function clearBetaStationCardIfPossible(cardEl) {
    if (!cardEl) return false;
    var btns = cardEl.querySelectorAll("button, [role='button'], span, svg");
    for (var i = btns.length - 1; i >= 0; i--) {
      var b = btns[i];
      if (!isVisible(b)) continue;
      var aria = (b.getAttribute("aria-label") || "").toLowerCase();
      var txt = (b.textContent || "").trim().toLowerCase();
      var rect = b.getBoundingClientRect ? b.getBoundingClientRect() : null;
      if (/clear|remove|close/.test(aria) || txt === "×" || txt === "x" || (rect && rect.width <= 36 && rect.right >= cardEl.getBoundingClientRect().right - 48)) {
        b.click();
        return true;
      }
    }
    return false;
  }

  function fillBetaStationCard(cardEl, valueStr, taskKey, config, onDone) {
    var doc = cardEl.ownerDocument || document;
    if (isUserLockedNode(cardEl) || wasStationOverlayRecentlyTouched()) {
      if (onDone) onDone(false);
      return;
    }

    var stationCode = extractStationCode(valueStr);
    if (!stationCode) {
      if (onDone) onDone(false);
      return;
    }

    var cardText = (cardEl.innerText || cardEl.textContent || "").toUpperCase();
    var hasInvalidAlert = hasInvalidStationAlert(doc, taskKey);

    if (taskKey === "boarding_station" && config && extractStationCode(config.boardingStation) === extractStationCode(config.srcStation)) {
      if (!/select/i.test(cardText)) {
        if (onDone) onDone(false);
        return;
      }
    }

    if (betaPage("train-search")) {
      if (stationMatches(cardEl, stationCode)) return onDone(true);
      if (hasInvalidAlert) clearBetaStationCardIfPossible(cardEl);
    } else {
      if (!hasInvalidAlert) {
        if (new RegExp("\\b" + stationCode + "\\b").test(cardText)) {
          if (onDone) onDone(false);
          return;
        }
        var cityPrefix = String(valueStr || "").split("-")[0].replace(/\(.*\)/, "").trim().toUpperCase();
        if (cityPrefix.length >= 4 && cardText.indexOf(cityPrefix) !== -1) {
          if (onDone) onDone(false);
          return;
        }
        if (cardEl.getAttribute("data-tatkal-ac-done") === stationCode) {
          if (onDone) onDone(false);
          return;
        }
      } else {
        if (cardEl.getAttribute("data-tatkal-revalidated") === stationCode) {
          if (onDone) onDone(false);
          return;
        }
        cardEl.setAttribute("data-tatkal-revalidated", stationCode);
        cardEl.removeAttribute("data-tatkal-ac-done");
        clearBetaStationCardIfPossible(cardEl);
      }

      cardEl.setAttribute("data-tatkal-ac-done", stationCode);
    }
    var openCard = function () {
      cardEl.click();

      scheduleStationTimer(function () {
        if (globalScope.__tatkalManualPaused || wasStationOverlayRecentlyTouched() || isUserLockedNode(cardEl)) {
          if (onDone) onDone(false);
          return;
        }
        var searchInput = findActiveOverlaySearchInput(doc);
        if (!searchInput) {
          scheduleStationTimer(function () {
            var delayedInput = findActiveOverlaySearchInput(doc);
            if (!delayedInput) {
              if (onDone) onDone(false);
              return;
            }
            typeAndPickBetaStation(doc, cardEl, delayedInput, stationCode, valueStr, onDone);
          }, 260);
          return;
        }
        typeAndPickBetaStation(doc, cardEl, searchInput, stationCode, valueStr, onDone);
      }, 300);
    };

    if (hasInvalidAlert) {
      scheduleStationTimer(openCard, 220);
    } else {
      openCard();
    }
  }

  function typeAndPickBetaStation(doc, cardEl, searchInput, stationCode, valueStr, onDone) {
    try { searchInput.focus(); } catch (_err) {}
    setNativeInputValue(searchInput, stationCode);

    scheduleStationTimer(function () {
      if (globalScope.__tatkalManualPaused || wasStationOverlayRecentlyTouched()) {
        if (onDone) onDone(false);
        return;
      }
      var picked = clickExactStationOption(doc, stationCode, valueStr);
      if (!picked) {
        scheduleStationTimer(function () {
          var retryPicked = false;
          if (!globalScope.__tatkalManualPaused && !wasStationOverlayRecentlyTouched()) {
            retryPicked = clickExactStationOption(doc, stationCode, valueStr);
          }
          if (!retryPicked) {
            cardEl.removeAttribute("data-tatkal-ac-done");
            closeDanglingStationOverlay(doc);
          }
          if (onDone) onDone(retryPicked);
        }, 420);
      } else {
        if (onDone) onDone(true);
      }
    }, 580);
  }

  function betaPage(name) {
    if (globalScope.__TATKAL_SIMULATOR_MODE__) return false;
    var path = (globalScope.location.pathname || "").replace(/\/$/, "");
    if (/^\/nget\b/i.test(path)) return false;
    if (name === "train-list") return /(?:^|\/)train-list(?:ing)?(?:\/|$)/i.test(path);
    return path === "/eticket/" + name || new RegExp("(?:^|/)" + name + "$", "i").test(path);
  }

  function loginOverlay(scope) {
    // The page can retain app-login as a shell after its dialog closes.
    return Array.from(scope.querySelectorAll(
      'input[type=password], [role=dialog] input[autocomplete=username], app-login input[autocomplete=username]'
    )).some(function (el) {
      return !el.closest('[hidden],[aria-hidden=true]') && isVisible(el);
    });
  }

  function clearJourneyWait() {
    clearTimeout(globalScope.__railResumeTimer);
    globalScope.__railResumeTimer = null;
  }

  function resumeAfterDialog(scope) {
    if (globalScope.__railResumeTimer != null) return;
    railTrace("login","waiting");
    var href = globalScope.location.href;
    var checks = 0;
    function check() {
      globalScope.__railResumeTimer = null;
      if (globalScope.__tatkalManualPaused || globalScope.location.href !== href) return;
      if (loginOverlay(scope)) {
        if (++checks < 60) globalScope.__railResumeTimer = setTimeout(check, 500);
        else railTrace("login","timeout");
        return;
      }
      if (globalScope.__tatkalLastConfig) {
        railTrace("login","resume");
        fillJourney(scope, globalScope.__tatkalLastConfig, globalScope.__tatkalLastSelectors,
          {filledFields: [], clickedActions: [], skippedKeys: []});
      }
    }
    globalScope.__railResumeTimer = setTimeout(check, 600);
  }

  function journeyKey(config) {
    return JSON.stringify([config.id, config.srcStation, config.dstStation, config.journeyDate,
      config.trainNumber, config.travelClass, config.quota, config.availabilityMode]);
  }

  function stationMatches(card, code) {
    if (!card || !/^[A-Z0-9]{2,5}$/.test(code)) return false;
    var text = (card.innerText || card.textContent || "").replace(/\s+/g, " ").trim().toUpperCase();
    text = text.replace(/^(?:FROM|TO|BOARDING(?:\s+STATION)?)\s*[:*\-–]?\s*/, "").trim();
    if (!text || /\b(SELECT|TYPE TO SEARCH)\b/.test(text)) return false;
    return new RegExp("(?:^|[\\s(–\\-,])" + code + "(?:[)\\s,–\\-]|$)").test(text);
  }

  function dateMatches(card, iso) {
    if (!card || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false;
    var parts = iso.split("-");
    var m = Number(parts[1]) - 1;
    var d = Number(parts[2]);
    var text = (card.innerText || card.textContent || "").replace(/\s+/g, " ").trim();
    var monthWord = "(?:" + MONTH_NAMES_FULL[m] + "|" + MONTH_NAMES_SHORT[m] + ")";
    if (new RegExp("\\b0?" + d + "\\s+" + monthWord + "(?:\\s*,\\s*|\\s+)" + parts[0] + "\\b", "i").test(text)) return true;
    if (new RegExp("\\b" + iso + "\\b").test(text)) return true;
    if (new RegExp("\\b0?" + d + "[/-]0?" + Number(parts[1]) + "[/-]" + parts[0] + "\\b").test(text)) return true;
    return false;
  }

  function journeyDateCard(scope) {
    return findBetaFieldCard(scope, /^date\b/i, /\b(from|to|quota|concession)\b/i, []);
  }

  // Re-read the rendered cards after every selection. A click alone does not
  // mean the SPA has committed the selection or retained the previous one.
  function fillJourney(scope, config, selectors, report) {
    if (globalScope.__tatkalStationQueueRunning) return railTrace("queue","busy");
    if (wasStationOverlayRecentlyTouched()) return railTrace("queue","user_touch");
    if (globalScope.__railPendingSearch === globalScope.location.href) return railTrace("queue","pending_search");
    railTrace("queue","start");
    var href = globalScope.location.href;
    var fields = [
      ["src_station", /^from\b/i, extractStationCode(config.srcStation), config.srcStation],
      ["dst_station", /^to\b/i, extractStationCode(config.dstStation), config.dstStation]
    ];
    var key = JSON.stringify([href, fields[0][2], fields[1][2], config.journeyDate]);
    var state = globalScope.__railJourney;
    if (!state || state.key !== key) {
      state = globalScope.__railJourney = {key: key, tries: [0,0,0], stable: 0, revalidated: {}};
    }
    if (!state.revalidated) state.revalidated = {};
    globalScope.__tatkalStationQueueRunning = true;
    var missingPolls = 0;
    function stop() { railTrace("queue","stop"); globalScope.__tatkalStationQueueRunning = false; }
    function waitForRender() {
      railTrace("queue", missingPolls < 8 ? "render_wait" : "timeout");
      if (++missingPolls <= 8) return scheduleStationTimer(step, 300);
      stop();
    }
    function step() {
      if (globalScope.__tatkalManualPaused || wasStationOverlayRecentlyTouched() ||
          globalScope.location.href !== href || state !== globalScope.__railJourney) {
        railTrace("queue",globalScope.__tatkalManualPaused ? "paused" :
          wasStationOverlayRecentlyTouched() ? "user_touch" : "stale");
        return stop();
      }
      if (loginOverlay(scope)) {
        stop();
        return resumeAfterDialog(scope);
      }
      for (var i = 0; i < fields.length; i++) {
        var item = fields[i];
        var card = findBetaFieldCard(scope, item[1], null, []);
        var side = i === 0 ? "from" : "to";
        if (!item[2]) { railTrace(side,"no_code"); return stop(); }
        if (!card) { railTrace(side,"missing"); return waitForRender(); }
        var needsRevalidate = hasInvalidStationAlert(scope, item[0]) && !state.revalidated[side];
        if (stationMatches(card, item[2]) && !needsRevalidate) { railTrace(side,"match"); continue; }
        if (needsRevalidate) state.revalidated[side] = true;
        state.stable = 0;
        if (state.tries[i] >= 3 || isUserLockedNode(card) || (globalScope.__railManualFields && globalScope.__railManualFields[side])) {
          railTrace(side,state.tries[i] >= 3 ? "limit" : "locked");
          return stop();
        }
        railTrace(side,"attempt");
        state.tries[i]++;
        fillBetaStationCard(card, String(item[3]), item[0], config, function (picked) {
          railTrace(side,picked ? "picked" : "not_picked");
          scheduleStationTimer(step, 450);
        });
        return;
      }
      if (!dateMatches(journeyDateCard(scope), config.journeyDate)) {
        state.stable = 0;
        if (globalScope.__railManualFields && globalScope.__railManualFields.date) return stop();
        if (!journeyDateCard(scope)) { railTrace("date","missing"); return waitForRender(); }
        if (state.tries[2] >= 2) { railTrace("date","limit"); return stop(); }
        railTrace("date","attempt");
        state.tries[2]++;
        fillBetaDateCardSequentially(scope, config.journeyDate, report, function (ok) {
          railTrace("date",ok ? "match" : "unconfirmed");
          scheduleStationTimer(step, 450);
        });
        return;
      }
      railTrace("queue","fields_match");
      if (!state.stable++) return scheduleStationTimer(step, 350);
      stop();
      maybeTriggerOnLoadSearch(scope, config, selectors);
    }
    scheduleStationTimer(step, 400);
  }


  function fillBetaDateCardSequentially(scope, rawJourneyDate, report, onDone) {
    if (globalScope.__TATKAL_SIMULATOR_MODE__ || !rawJourneyDate) {
      if (onDone) onDone(false);
      return;
    }
    var match = String(rawJourneyDate).trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!match) {
      if (onDone) onDone(false);
      return;
    }

    var year = match[1];
    var monthIdx = parseInt(match[2], 10) - 1;
    var dayNum = parseInt(match[3], 10);
    var monthShort = MONTH_NAMES_SHORT[monthIdx] || "";
    var monthFull = MONTH_NAMES_FULL[monthIdx] || monthShort;

    var dateCard = journeyDateCard(scope);
    if (!dateCard || isUserLockedNode(dateCard)) {
      if (onDone) onDone(false);
      return;
    }

    if (dateMatches(dateCard, rawJourneyDate)) {
      if (onDone) onDone(false);
      return;
    }

    var doc = dateCard.ownerDocument || document;
    var header = new RegExp("\\b(?:" + monthFull + "|" + monthShort + ")[a-z]*[\\s,/-]*" + year + "\\b", "i");
    function calendar() {
      var grids = Array.from(doc.querySelectorAll('[role="grid"], .p-datepicker-calendar, [class*="calendar"] table'))
        .filter(function (grid) { return isVisible(grid) && grid.querySelector('td,[role="gridcell"]'); });
      if (grids.length === 1) return grids[0];
      var tailwindOverlays = Array.from(doc.querySelectorAll(
        '[role="dialog"], .cdk-overlay-pane, [class*="calendar"], [class*="date-picker"], [class*="datepicker"], .modal'
      )).filter(function (box) {
        if (!isVisible(box)) return false;
        var text = box.innerText || box.textContent || "";
        return /\b(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*[\s,/-]*\d{4}\b/i.test(text) &&
          /\b(?:mon|tue|wed|thu|fri|sat|sun|su|mo|tu|we|th|fr|sa)\b/i.test(text) &&
          Boolean(box.querySelector('button, td, a, [role="gridcell"], div[tabindex], div.cursor-pointer'));
      });
      return tailwindOverlays.length ? tailwindOverlays[tailwindOverlays.length - 1] : null;
    }
    function pick(attempt) {
      if (globalScope.__tatkalManualPaused || wasStationOverlayRecentlyTouched() || loginOverlay(scope)) return onDone(false);
      var grid = calendar();
      if (!grid) {
        railTrace("date","no_grid");
        if (attempt < 5) return scheduleStationTimer(function () { pick(attempt + 1); }, 180);
        return onDone(false);
      }
      var panel = grid;
      for (var level = 0; level < 7 && panel.parentElement; level++) {
        var panelNorm = normalized(panel.innerText || panel.textContent || "");
        if (/\b(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*[\s,/-]*\d{4}\b/i.test(panelNorm)) break;
        panel = panel.parentElement;
      }
      var headerText = normalized(
        ((grid.getAttribute && grid.getAttribute("aria-label")) || "") + " " +
        (panel.innerText || panel.textContent || "")
      );
      var rightMonth = header.test(headerText);
      var rawCells = Array.from(grid.querySelectorAll('[role="gridcell"],td'));
      if (rawCells.length > 1) {
        rawCells = rawCells.filter(function (cell) {
          return !rawCells.some(function (other) {
            return other !== cell && cell.contains && cell.contains(other);
          });
        });
      }
      if (!rawCells.length) {
        rawCells = Array.from(grid.querySelectorAll('button, a, div[tabindex], div.cursor-pointer, div[role="button"]'));
      }
      var disabledClassRe = /(?:^|\s)(?:outside|other-month|disabled|p-disabled|p-datepicker-other-month|pointer-events-none|cursor-not-allowed|line-through)(?:\s|$)/i;
      var days = rawCells.filter(function (cell) {
        if (!isVisible(cell) || (cell.closest && cell.closest('[aria-disabled="true"], [disabled], .p-disabled, .p-datepicker-other-month'))) return false;
        var cellCls = typeof cell.className === "string" ? cell.className : "";
        if (disabledClassRe.test(cellCls)) return false;
        var button = (cell.querySelector && cell.querySelector("button, a")) || cell;
        var btnCls = button !== cell && typeof button.className === "string" ? button.className : "";
        if (button.disabled ||
            (button.getAttribute && button.getAttribute("aria-disabled") === "true") ||
            (cell.getAttribute && cell.getAttribute("aria-disabled") === "true") ||
            disabledClassRe.test(btnCls)) return false;
        var stamp = (button.getAttribute && button.getAttribute("data-date")) ||
          (cell.getAttribute && cell.getAttribute("data-date")) || "";
        var label = (button.getAttribute && button.getAttribute("aria-label")) ||
          (cell.getAttribute && cell.getAttribute("aria-label")) || "";
        if (/^\d{4}-\d\d-\d\d$/.test(stamp)) return stamp === rawJourneyDate;
        if (/\b\d{4}\b/.test(label)) {
          return dateMatches({innerText: label.replace(/,/g, "")}, rawJourneyDate) ||
            new RegExp("\\b(?:" + monthFull + "|" + monthShort + ")[a-z]*\\s+0?" + dayNum + "(?:st|nd|rd|th)?,?\\s+" + year + "\\b","i").test(label) ||
            new RegExp("\\b0?" + dayNum + "(?:st|nd|rd|th)?\\s+(?:" + monthFull + "|" + monthShort + ")[a-z]*,?\\s+" + year + "\\b","i").test(label);
        }
        var btnTxt = String(button.textContent || "").trim();
        var cellTxt = String(cell.textContent || "").trim();
        return rightMonth && (btnTxt === String(dayNum) || cellTxt === String(dayNum));
      });
      if (days.length === 1) {
        ((days[0].querySelector && days[0].querySelector("button, a")) || days[0]).click();
        report.clickedActions.push("beta_date:" + rawJourneyDate);
        return scheduleStationTimer(function () {
          onDone(dateMatches(journeyDateCard(scope), rawJourneyDate));
        }, 320);
      }
      railTrace("date",days.length ? "ambiguous" : "no_day");
      if (!rightMonth && attempt < 3) {
        var title = normalized(panel.innerText || panel.textContent || "")
          .match(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*[\s,/-]*(\d{4})\b/i);
        var next = panel.querySelector('button[aria-label*="next" i],button[title*="next" i]');
        if (!next) {
          next = Array.from(panel.querySelectorAll("button")).filter(function (b) {
            return isVisible(b) && !b.disabled && /^(>|›|»|next)$/i.test((b.textContent || "").trim());
          }).pop() || null;
        }
        if (title && Number(title[2])*12 + MONTH_NAMES_SHORT.indexOf(title[1].toLowerCase()) < Number(year)*12 + monthIdx &&
            next && isVisible(next) && !next.disabled) {
          next.click();
          return scheduleStationTimer(function () { pick(attempt+1); }, 450);
        }
      }
      onDone(false);
    }
    if (!calendar()) dateCard.click();
    scheduleStationTimer(function () { pick(0); }, 340);
  }

  function fillLegacyDateCard(scope, rawJourneyDate, report, onDone) {
    if (globalScope.__TATKAL_SIMULATOR_MODE__ || !rawJourneyDate) {
      if (onDone) onDone(false);
      return;
    }
    var match = String(rawJourneyDate).trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!match) {
      if (onDone) onDone(false);
      return;
    }

    var year = match[1];
    var monthIdx = parseInt(match[2], 10) - 1;
    var dayNum = parseInt(match[3], 10);
    var monthShort = MONTH_NAMES_SHORT[monthIdx] || "";
    var monthFull = MONTH_NAMES_FULL[monthIdx] || monthShort;

    var dateCard = findBetaFieldCard(scope, /^date\b/i, /from|to|quota|concession/i, []);
    if (!dateCard || isUserLockedNode(dateCard)) {
      if (onDone) onDone(false);
      return;
    }

    var txt = (dateCard.innerText || dateCard.textContent || "").toLowerCase();
    var alreadyMatched = new RegExp("\\b0?" + dayNum + "\\s+" + monthShort + "\\s+" + year + "\\b", "i").test(txt);
    if (alreadyMatched) {
      if (onDone) onDone(false);
      return;
    }

    var lastAttemptTs = Number(dateCard.getAttribute("data-tatkal-date-ts") || "0");
    if (dateCard.getAttribute("data-tatkal-date-done") === rawJourneyDate && Date.now() - lastAttemptTs < 4000) {
      if (onDone) onDone(false);
      return;
    }
    dateCard.setAttribute("data-tatkal-date-done", rawJourneyDate);
    dateCard.setAttribute("data-tatkal-date-ts", String(Date.now()));

    dateCard.click();
    var doc = dateCard.ownerDocument || document;

    var tryPickDayInCalendar = function (monthAdvanceCount) {
      if (globalScope.__tatkalManualPaused || wasStationOverlayRecentlyTouched()) {
        if (onDone) onDone(false);
        return;
      }

      var containers = doc.querySelectorAll('[role="dialog"], .cdk-overlay-pane, [class*="calendar"], [class*="date-picker"], [class*="datepicker"], .modal');
      var calScope = null;
      for (var cIdx = 0; cIdx < containers.length; cIdx++) {
        if (isVisible(containers[cIdx]) && /\b(mon|tue|wed|thu|fri|sat|sun|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\b/i.test(containers[cIdx].textContent || "")) {
          calScope = containers[cIdx];
          break;
        }
      }
      if (!calScope) {
        if (monthAdvanceCount === 0) {
          scheduleStationTimer(function () { tryPickDayInCalendar(1); }, 320);
          return;
        }
        dateCard.removeAttribute("data-tatkal-date-done");
        if (onDone) onDone(false);
        return;
      }

      // Check if a different single month is currently displayed and needs Next Month click
      var calTextLower = (calScope.innerText || calScope.textContent || "").toLowerCase();
      var targetHeaderRegex = new RegExp("(" + monthFull + "|" + monthShort + ")\\s*" + year, "i");
      var otherMonthHeader = calScope.querySelector("h1, h2, h3, h4, [class*='month'], [class*='header']");
      var headerText = otherMonthHeader ? (otherMonthHeader.textContent || "").toLowerCase() : "";
      if (headerText && !targetHeaderRegex.test(headerText) && !targetHeaderRegex.test(calTextLower) && monthAdvanceCount < 3) {
        var nextBtn = calScope.querySelector("button[aria-label*='next' i], button[title*='next' i]");
        if (!nextBtn) {
          var navBtns = calScope.querySelectorAll("button");
          for (var nb = navBtns.length - 1; nb >= 0; nb--) {
            var nTxt = (navBtns[nb].textContent || "").trim();
            if (/^(>|›|»|next)$/.test(nTxt.toLowerCase()) && isVisible(navBtns[nb])) {
              nextBtn = navBtns[nb];
              break;
            }
          }
        }
        if (nextBtn) {
          nextBtn.click();
          scheduleStationTimer(function () { tryPickDayInCalendar(monthAdvanceCount + 1); }, 260);
          return;
        }
      }

      var cells = calScope.querySelectorAll("button, td, [role='gridcell'], div[tabindex], div.cursor-pointer");
      if (cells.length === 0) {
        cells = calScope.querySelectorAll("div, span");
      }

      var clicked = false;
      for (var i = 0; i < cells.length; i++) {
        var c = cells[i];
        if (!isVisible(c) || c.disabled) continue;
        var cls = (c.className && typeof c.className === "string") ? c.className : "";
        if (/disabled|opacity-|pointer-events-none|cursor-not-allowed|text-gray-3|text-slate-3|line-through/i.test(cls)) continue;
        try {
          if (window.getComputedStyle(c).pointerEvents === "none") continue;
        } catch (_err) {}

        var cTxt = (c.textContent || "").replace(/\s+/g, " ").trim();
        if (cTxt === String(dayNum)) {
          c.click();
          clicked = true;
          report.clickedActions.push("beta_date:" + rawJourneyDate);
          break;
        }
      }

      if (!clicked) {
        dateCard.removeAttribute("data-tatkal-date-done");
      }
      scheduleStationTimer(function () {
        if (onDone) onDone(clicked);
      }, 280);
    };

    scheduleStationTimer(function () {
      tryPickDayInCalendar(0);
    }, 340);
  }

  function fillStationsSequentially(scope, config, selectors, report) {
    var tasks = [
      { key: "src_station", value: config.srcStation, labelRegex: /^from\b/i, oppRegex: /\bto\b|destination/i },
      { key: "dst_station", value: config.dstStation, labelRegex: /^to\b/i, oppRegex: /\bfrom\b|origin/i },
      { key: "beta_date", value: config.journeyDate },
      { key: "boarding_station", value: config.boardingStation, labelRegex: /^boarding\b/i, oppRegex: null }
    ];

    var claimedNodes = [];

    if (globalScope.__TATKAL_SIMULATOR_MODE__) {
      for (var s = 0; s < tasks.length; s++) {
        var t = tasks[s];
        if (!t.value || t.key === "beta_date") {
          report.skippedKeys.push(t.key);
          continue;
        }
        var simNode = resolveField(scope, selectors, t.key, claimedNodes);
        if (simNode) {
          claimedNodes.push(simNode);
          var simInput = simNode.tagName.toLowerCase() === "p-autocomplete" ? simNode.querySelector("input") : simNode;
          if (simInput && setClassicAutocompleteInput(simInput, String(t.value))) {
            report.filledFields.push(t.key);
          } else {
            report.skippedKeys.push(t.key);
          }
        } else {
          report.skippedKeys.push(t.key);
        }
      }
      return;
    }

    if (globalScope.__tatkalStationQueueRunning || wasStationOverlayRecentlyTouched()) return;
    globalScope.__tatkalStationQueueRunning = true;

    var idx = 0;
    function processNext() {
      if (idx >= tasks.length || globalScope.__tatkalManualPaused || wasStationOverlayRecentlyTouched()) {
        globalScope.__tatkalStationQueueRunning = false;
        maybeTriggerOnLoadSearch(scope, config, selectors);
        return;
      }

      var item = tasks[idx++];
      if (!item.value) {
        processNext();
        return;
      }

      if (item.key === "beta_date") {
        var existingDateNode = resolveField(scope, selectors, "journey_date");
        if (existingDateNode && existingDateNode.tagName && existingDateNode.tagName.toLowerCase() === "input") {
          processNext();
          return;
        }
        fillLegacyDateCard(scope, item.value, report, function () {
          scheduleStationTimer(processNext, 260);
        });
        return;
      }

      var valStr = String(item.value);
      var node = resolveField(scope, selectors, item.key, claimedNodes);
      var inputNode = null;
      if (node) {
        inputNode = node.tagName.toLowerCase() === "p-autocomplete" ? node.querySelector("input") : node;
      }

      if (inputNode && inputNode.tagName && inputNode.tagName.toLowerCase() === "input") {
        claimedNodes.push(node);
        if (inputNode !== node) claimedNodes.push(inputNode);
        var started = setClassicAutocompleteInput(inputNode, valStr, function () {
          scheduleStationTimer(processNext, 260);
        });
        if (!started) {
          processNext();
        }
        return;
      }

      var betaCard = findBetaFieldCard(scope, item.labelRegex, item.oppRegex, claimedNodes);
      if (betaCard) {
        claimedNodes.push(betaCard);
        fillBetaStationCard(betaCard, valStr, item.key, config, function () {
          scheduleStationTimer(processNext, 340);
        });
        return;
      }

      processNext();
    }

    processNext();
  }

  function quotaCardMatches(card, quotaCode) {
    if (!card || !quotaCode) return true;
    var upper = String(quotaCode || "").trim().toUpperCase();
    var text = normalized(card.innerText || card.textContent).replace(/^QUOTA\s*[:*\-–]?\s*/, "").trim();
    if (!text) return false;
    if (upper === "TQ") return /\b(?:TATKAL|TQ)\b/.test(text) && !/\bPREMIUM\b/.test(text);
    if (upper === "PT") return /\b(?:PREMIUM\s+TATKAL|PT)\b/.test(text);
    var aliases = expandAliases(upper, "quota_select");
    return aliases.some(function (a) {
      return a && text.toLowerCase().indexOf(a) !== -1;
    });
  }

  function areBetaSearchFieldsReady(scope, config, ignoreQueue) {
    if (!ignoreQueue && globalScope.__tatkalStationQueueRunning) return false;
    var srcCode = extractStationCode(config.srcStation);
    var dstCode = extractStationCode(config.dstStation);
    if (!srcCode || !dstCode) return false;

    if (hasInvalidStationAlert(scope, "src_station") || hasInvalidStationAlert(scope, "dst_station")) {
      return false;
    }
    if (betaPage("train-search")) {
      var qCard = config.quota ? findBetaFieldCard(scope, /^quota\b/i, /from|to|date|concession/i, []) : null;
      var quotaReady = !config.quota || !qCard || quotaCardMatches(qCard, config.quota);
      return !loginOverlay(scope) && !wasStationOverlayRecentlyTouched() &&
        quotaReady &&
        stationMatches(findBetaFieldCard(scope,/^from\b/i,null,[]),srcCode) &&
        stationMatches(findBetaFieldCard(scope,/^to\b/i,null,[]),dstCode) &&
        dateMatches(journeyDateCard(scope),config.journeyDate);
    }

    var srcCard = findBetaFieldCard(scope, /^from\b/i, /\bto\b|destination/i, []);
    var dstCard = findBetaFieldCard(scope, /^to\b/i, /\bfrom\b|origin/i, srcCard ? [srcCard] : []);
    if (srcCard && dstCard) {
      var sTxt = (srcCard.innerText || "").toUpperCase();
      var dTxt = (dstCard.innerText || "").toUpperCase();
      if (sTxt.indexOf(srcCode) === -1 || dTxt.indexOf(dstCode) === -1) return false;
    }
    return true;
  }

  function maybeTriggerOnLoadSearch(scope, config, selectors) {
    if (!config || config.availabilityMode === "MANUAL") return railTrace("search","mode");
    if (globalScope.__tatkalManualPaused) return;
    if (config.waitForScheduledTrigger && !globalScope.__tatkalScheduledFired) {
      railStep("Waiting " + (config.autoRefreshSecond || "Timer"));
      return railTrace("search","waiting_timer");
    }
    var path = (globalScope.location && globalScope.location.pathname) || "";
    if (!/train-search/i.test(path)) return;
    if (globalScope.__tatkalOnLoadSearchedUrl === globalScope.location.href) return railTrace("search","already_done");

    if (!areBetaSearchFieldsReady(scope, config)) return railTrace("search","not_ready");
    railTrace("search","scheduled");
    var href = globalScope.location.href;
    if (globalScope.__railPendingSearch === href) return;
    globalScope.__railPendingSearch = href;
    var key = globalScope.__railConfigKey;
    setTimeout(function () {
      if (key !== globalScope.__railConfigKey || globalScope.__railPendingSearch !== href) return;
      globalScope.__railPendingSearch = null;
      if (!globalScope.__tatkalManualPaused && globalScope.location.href === href &&
          areBetaSearchFieldsReady(scope,config) && triggerAvailabilityClick(selectors,scope)) {
        railTrace("search","clicked");
        globalScope.__tatkalOnLoadSearchedUrl = href;
      } else {
        railTrace("search","skipped");
      }
    }, 320);
  }

  function setInputValue(el, rawValue, logicalKey) {
    if (!el || rawValue === undefined || rawValue === null) return false;
    if (isUserLockedNode(el)) return false;

    var valueStr = String(rawValue);
    var target = el;

    var tag = target.tagName.toLowerCase();
    if (tag === "p-autocomplete" || tag === "p-dropdown" || tag === "p-calendar") {
      var innerInput = target.querySelector("input, select");
      if (innerInput) {
        target = innerInput;
        tag = target.tagName.toLowerCase();
      }
    }

    if (isUserLockedNode(target) || identityField(target)) return false;
    if (logicalKey === "psgn_nationality") return matchCountry(target, valueStr, true);

    var doc = target.ownerDocument || document;
    if (doc.activeElement === target && target.getAttribute("data-user-edited") === "true") {
      return false;
    }

    if (tag === "select") {
      return setSelectValue(target, valueStr, logicalKey);
    }

    if (tag === "p-dropdown" || tag === "div") {
      return setPrimeDropdownValue(target, valueStr, logicalKey);
    }

    if (tag !== "input" && tag !== "textarea") {
      return false;
    }

    if (target.value === valueStr) {
      return false;
    }

    setNativeInputValue(target, valueStr);
    return true;
  }

  function expandAliases(desiredValue, logicalKey) {
    var upper = String(desiredValue || "").trim().toUpperCase();
    var aliases = [String(desiredValue || "").trim().toLowerCase()];
    if (logicalKey === "quota_select" && QUOTA_TEXT_MAP[upper]) {
      aliases = aliases.concat(QUOTA_TEXT_MAP[upper]);
    } else if (logicalKey === "class_select" && CLASS_TEXT_MAP[upper]) {
      aliases = aliases.concat(CLASS_TEXT_MAP[upper]);
    }
    return aliases;
  }

  function setSelectValue(selectEl, desiredValue, logicalKey) {
    if (!selectEl || !selectEl.options || isUserLockedNode(selectEl)) return false;
    var aliases = expandAliases(desiredValue, logicalKey);
    var matchedValue = null;

    for (var a = 0; a < aliases.length && matchedValue === null; a++) {
      var target = aliases[a];
      for (var i = 0; i < selectEl.options.length; i++) {
        var opt = selectEl.options[i];
        var optVal = (opt.value || "").trim().toLowerCase();
        var optText = (opt.textContent || "").trim().toLowerCase();
        if (optVal === target || optText === target) {
          matchedValue = opt.value;
          break;
        }
      }
    }

    if (matchedValue === null) {
      for (var a2 = 0; a2 < aliases.length && matchedValue === null; a2++) {
        var target2 = aliases[a2];
        for (var j = 0; j < selectEl.options.length; j++) {
          var partialOpt = selectEl.options[j];
          var pVal = (partialOpt.value || "").trim().toLowerCase();
          var pText = (partialOpt.textContent || "").trim().toLowerCase();
          if (pVal.indexOf(target2) !== -1 || pText.indexOf(target2) !== -1) {
            matchedValue = partialOpt.value;
            break;
          }
        }
      }
    }

    if (matchedValue === null || selectEl.value === matchedValue) {
      return false;
    }

    var selectProto = globalScope.HTMLSelectElement && globalScope.HTMLSelectElement.prototype;
    var descriptor = selectProto ? Object.getOwnPropertyDescriptor(selectProto, "value") : null;
    if (descriptor && typeof descriptor.set === "function") {
      descriptor.set.call(selectEl, matchedValue);
    } else {
      selectEl.value = matchedValue;
    }

    selectEl.setAttribute("data-autofilled", "true");
    dispatchAngularEvents(selectEl);
    return true;
  }

  function setPrimeDropdownValue(dropdownEl, desiredValue, logicalKey) {
    if (!dropdownEl || isUserLockedNode(dropdownEl)) return false;
    var innerSelect = dropdownEl.querySelector("select");
    if (innerSelect) {
      return setSelectValue(innerSelect, desiredValue, logicalKey);
    }

    var upperDesired = String(desiredValue || "").trim().toUpperCase();
    var isExactTq = logicalKey === "quota_select" && upperDesired === "TQ";
    var aliases = expandAliases(desiredValue, logicalKey);
    var labelEl = dropdownEl.querySelector(".p-dropdown-label, .ui-dropdown-label");
    var currentLabel = labelEl
      ? (labelEl.textContent || "").trim().toLowerCase()
      : (dropdownEl.innerText || dropdownEl.textContent || "").replace(/\s+/g, " ").trim().toLowerCase();
    for (var a = 0; a < aliases.length; a++) {
      if (currentLabel && currentLabel.indexOf(aliases[a]) !== -1) {
        if (isExactTq && currentLabel.indexOf("premium") !== -1) continue;
        return false;
      }
    }

    var lastDdTs = Number(dropdownEl.getAttribute("data-tatkal-dd-ts") || "0");
    if (dropdownEl.getAttribute("data-tatkal-dd-done") === desiredValue && Date.now() - lastDdTs < 1200) {
      return false;
    }
    dropdownEl.setAttribute("data-tatkal-dd-done", desiredValue);
    dropdownEl.setAttribute("data-tatkal-dd-ts", String(Date.now()));

    var trigger = dropdownEl.querySelector(".p-dropdown-trigger, .ui-dropdown-trigger, div") || dropdownEl;
    if (typeof trigger.click === "function") trigger.click();

    var doc = dropdownEl.ownerDocument || document;
    var matchAndClick = function () {
      var items = Array.from(doc.querySelectorAll(
        "p-dropdownitem span, .p-dropdown-item, .ui-dropdown-item, li[role='option'], [role='option'], .cdk-overlay-pane li, .cdk-overlay-pane button, .cdk-overlay-pane div.cursor-pointer"
      )).filter(function (el) {
        return isVisible(el) && !(el.closest && el.closest("header, nav, app-header"));
      });
      for (var pass = 0; pass < 2; pass++) {
        for (var k = 0; k < aliases.length; k++) {
          var alias = aliases[k];
          for (var i = 0; i < items.length; i++) {
            var itemText = (items[i].textContent || "").replace(/\s+/g, " ").trim().toLowerCase();
            if (!itemText || itemText.length > 90) continue;
            if (isExactTq && itemText.indexOf("premium") !== -1) continue;
            var hit = pass === 0 ? itemText === alias : itemText.indexOf(alias) !== -1;
            if (hit && typeof items[i].click === "function") {
              items[i].click();
              dropdownEl.setAttribute("data-autofilled", "true");
              return true;
            }
          }
        }
      }
      return false;
    };

    if (matchAndClick()) {
      return true;
    }

    if (!globalScope.__TATKAL_SIMULATOR_MODE__) {
      setTimeout(function () {
        if (!matchAndClick()) {
          setTimeout(matchAndClick, 260);
        }
      }, 220);
      return true;
    }

    if (labelEl) {
      labelEl.textContent = desiredValue;
      dropdownEl.setAttribute("data-value", desiredValue);
      dropdownEl.setAttribute("data-autofilled", "true");
      dispatchAngularEvents(dropdownEl);
      return true;
    }
    return false;
  }

  function dismissIrctcPopups(scope, report) {
    if (globalScope.__TATKAL_SIMULATOR_MODE__) return;

    var toFromAccept = scope.querySelector(
      'p-confirmdialog[key="tofrom"] .ui-confirmdialog-acceptbutton, p-confirmdialog .ui-confirmdialog-acceptbutton, .p-confirm-dialog-accept'
    );
    if (toFromAccept && isVisible(toFromAccept)) {
      toFromAccept.click();
      report.clickedActions.push("confirm_dialog_accept");
    }

    var dialogs = scope.querySelectorAll("p-dialog, .ui-dialog");
    for (var i = 0; i < dialogs.length; i++) {
      var dlg = dialogs[i];
      if (!isVisible(dlg)) continue;
      if (dlg.querySelector("app-login, input[type='password'], input#captcha")) continue;

      var langBtns = dlg.querySelectorAll('button[aria-label*="preferred language" i]');
      for (var l = 0; l < langBtns.length; l++) {
        if ((langBtns[l].textContent || "").trim().toLowerCase() === "english") {
          langBtns[l].click();
          report.clickedActions.push("dismiss_language_popup");
          return;
        }
      }

      var okBtns = dlg.querySelectorAll("button");
      for (var b = 0; b < okBtns.length; b++) {
        var bTxt = (okBtns[b].textContent || "").trim().toLowerCase();
        if (bTxt === "ok" || bTxt === "i agree" || bTxt === "close") {
          if (isVisible(okBtns[b])) {
            okBtns[b].click();
            report.clickedActions.push("dismiss_advisory_dialog");
            return;
          }
        }
      }
    }
  }

  function handleTatkalErrorRecovery(scope, config, selectors, report) {
    if (globalScope.__TATKAL_SIMULATOR_MODE__ || globalScope.__tatkalManualPaused) return false;
    if (!config || config.availabilityMode === "MANUAL") return false;
    var href = globalScope.location.href;
    var path = String((globalScope.location && globalScope.location.pathname) || "").toLowerCase();
    if (/payment/.test(path)) return false;

    var retryState = globalScope.__railRetryState;
    if (!retryState || retryState.href !== href) {
      retryState = globalScope.__railRetryState = { href: href, count: 0, stallCount: 0, lastAt: 0, lastSig: "" };
    }

    var retryableRegex = /(?:unable\s*to\s*process|server\s*(?:busy|error|unavailable)|too\s*many\s*requests|something\s*went\s*wrong|technical\s*error|please\s*try\s*again|try\s*again\s*later|service\s*unavailable|request\s*timed?\s*out|timed?\s*out|connection\s*(?:error|refused|timed?\s*out)|gateway\s*timeout|\b50[0234]\b|\bsession\s*(?:expired|timed?\s*out)\b|\bplease\s*login\s*again\b)/i;
    var terminalRegex = /(?:invalid\s*(?:user|password|credentials|captcha)|incorrect\s*password|captcha\s*(?:mismatch|incorrect)|no\s*trains?\s*found|no\s*direct\s*trains|booking\s*not\s*allowed|insufficient\s*balance|\bregret\b)/i;

    var nodes = Array.from(scope.querySelectorAll('[role="alert"], .alert, .toast, .p-toast-message, .p-dialog, .ui-dialog, [role="dialog"], [class*="error" i], [class*="snack" i]'));
    var errorNode = null;
    var errorText = "";
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (!isVisible(n)) continue;
      if (n.querySelector && n.querySelector("input[type='password']")) continue;
      var raw = (n.innerText || n.textContent || "").replace(/\s+/g, " ").trim();
      if (!raw || raw.length > 360) continue;
      if (terminalRegex.test(raw) && !retryableRegex.test(raw)) continue;
      if (retryableRegex.test(raw)) {
        errorNode = n;
        errorText = raw;
        break;
      }
    }

    function resetStepGuards(expiredSession) {
      if (expiredSession) {
        globalScope.__tatkalIsLoggedIn = false;
      }
      if (/train-search/i.test(path)) {
        globalScope.__railPendingSearch = null;
        globalScope.__tatkalOnLoadSearchedUrl = null;
      } else if (/train-list/i.test(path) || /booking/i.test(path)) {
        globalScope.__railAvailability = null;
        globalScope.__railClass = null;
        globalScope.__railClassChip = null;
        globalScope.__railFareClickedKey = null;
      } else {
        globalScope.__railFareClickedKey = null;
      }
    }

    if (errorNode) {
      var sig = errorText.toLowerCase().slice(0, 100);
      var now = Date.now();
      if (retryState.count >= 6) return false;
      if (now - retryState.lastAt < 2200 || (retryState.lastSig === sig && now - retryState.lastAt < 4500)) {
        return true;
      }
      retryState.count++;
      retryState.lastAt = now;
      retryState.lastSig = sig;

      var actionBtns = Array.from(errorNode.querySelectorAll("button, [role='button'], a")).filter(function (b) {
        return isVisible(b) && !b.disabled && b.getAttribute("aria-disabled") !== "true";
      });
      var dismissBtn = actionBtns.find(function (b) {
        var bTxt = (b.innerText || b.textContent || b.getAttribute("aria-label") || "").replace(/\s+/g, " ").trim().toLowerCase();
        return /^(ok|close|dismiss|retry|try\s*again|refresh)$/.test(bTxt) || /close/i.test(b.className || "");
      });
      if (dismissBtn) {
        try { dismissBtn.click(); } catch (_err) {}
      }

      resetStepGuards(/\bsession\s*(?:expired|timed?\s*out)\b|\bplease\s*login\s*again\b/i.test(errorText));
      globalScope.__railPendingAction = null;
      railTrace("run", "busy");
      railReportAction("clicked", "tatkal_error_retry_" + retryState.count);
      report.clickedActions.push("tatkal_error_retry_" + retryState.count);

      clearTimeout(globalScope.__railRetryTimer);
      globalScope.__railRetryTimer = setTimeout(function () {
        if (!globalScope.__tatkalManualPaused && globalScope.location.href === href) {
          runAutoFill(config, selectors, scope);
        }
      }, 2200);
      return true;
    }

    // Silent stall recovery: if availability or fare click showed no transition/result after 6s, allow clean retry.
    var pending = globalScope.__railPendingAction;
    if (pending && pending.href === href && retryState.stallCount < 3 && Date.now() - pending.at > 6000) {
      var bookVisible = Array.from(scope.querySelectorAll("button,[role='button'],a")).some(function (b) {
        return isVisible(b) && /^(?:book(?:\s*now)?|proceed\s+to\s+book)$/i.test((b.innerText || b.textContent || "").trim());
      });
      var modalOrCaptcha = Boolean(hasVisibleCaptchaOnPage(scope)) ||
        Boolean(queryFirst(scope, 'input[placeholder*="Full Name" i], input[placeholder*="Govt" i]', []));
      if (pending.kind === "availability" && !bookVisible && !modalOrCaptcha) {
        retryState.stallCount++;
        globalScope.__railPendingAction = null;
        globalScope.__railAvailability = null;
        globalScope.__railClass = null;
        railTrace("run", "timeout");
        railReportAction("clicked", "tatkal_stall_retry_" + retryState.stallCount);
        report.clickedActions.push("tatkal_stall_retry_" + retryState.stallCount);
      } else if (pending.kind === "fare" && !modalOrCaptcha) {
        var fareStillEnabled = Array.from(scope.querySelectorAll("button,[role='button'],a")).some(function (b) {
          return isVisible(b) && !b.disabled && /^(?:calculate|check)\s+fare$/i.test((b.innerText || b.textContent || "").trim());
        });
        if (fareStillEnabled) {
          retryState.stallCount++;
          globalScope.__railPendingAction = null;
          globalScope.__railFareClickedKey = null;
          railTrace("run", "timeout");
          railReportAction("clicked", "tatkal_stall_retry_" + retryState.stallCount);
          report.clickedActions.push("tatkal_stall_retry_" + retryState.stallCount);
        }
      }
    }
    return false;
  }

  function hasVisibleCaptchaOnPage(scope) {
    var captchaSelectors = [
      'app-captcha input',
      'input[formcontrolname="captcha"]',
      'input#captcha',
      'input[placeholder*="Captcha" i]',
      'input[name*="captcha" i]',
      'img[src*="captcha" i]',
      'iframe[src*="captcha" i]'
    ];
    for (var i = 0; i < captchaSelectors.length; i++) {
      var els = scope.querySelectorAll(captchaSelectors[i]);
      for (var j = 0; j < els.length; j++) {
        if (isVisible(els[j])) return els[j];
      }
    }
    return null;
  }

  function resolveVisibleCaptchaInput(scope) {
    var inputSelectors = [
      'app-captcha input',
      'input[formcontrolname="captcha"]',
      'input#captcha',
      'input[placeholder*="Captcha" i]',
      'input[name*="captcha" i]'
    ];
    for (var i = 0; i < inputSelectors.length; i++) {
      var els = scope.querySelectorAll(inputSelectors[i]);
      for (var j = 0; j < els.length; j++) {
        if (isVisible(els[j]) && !els[j].disabled) return els[j];
      }
    }
    return null;
  }

  function notifyVisibleCaptcha(scope, stageLabel) {
    var capNode = hasVisibleCaptchaOnPage(scope);
    if (!capNode) return false;
    var capInput = resolveVisibleCaptchaInput(scope);
    if (capInput && String(capInput.value || "").trim().length >= 3) {
      return true;
    }
    var capImg = scope.querySelector('img[src*="captcha" i], app-captcha img');
    var imgSig = capImg ? String(capImg.getAttribute("src") || "").slice(-32) : "";
    var sig = [globalScope.location && globalScope.location.href || "", stageLabel || "", imgSig].join("|");
    railStep("Captcha (" + (stageLabel || "Verify") + ")");
    if (globalScope.__railCaptchaAlertSig === sig) return true;
    globalScope.__railCaptchaAlertSig = sig;
    if (capInput && !globalScope.__TATKAL_SIMULATOR_MODE__) {
      try {
        var activeEl = scope.activeElement;
        var userTypingElsewhere = activeEl && activeEl !== capInput && activeEl !== scope.body &&
          activeEl !== scope.documentElement && isVisible(activeEl) &&
          /^(INPUT|TEXTAREA|SELECT)$/i.test(activeEl.tagName || "");
        if (!userTypingElsewhere) {
          capInput.scrollIntoView({ behavior: "smooth", block: "center" });
          capInput.focus();
          capInput.click();
        }
      } catch (_err) {}
    }
    try {
      if (!globalScope.__TATKAL_SIMULATOR_MODE__ &&
          globalScope.AndroidBridge &&
          typeof globalScope.AndroidBridge.onCaptchaDetected === "function") {
        globalScope.AndroidBridge.onCaptchaDetected(stageLabel || "Verify");
      }
    } catch (_err) {}
    return true;
  }

  function loginContainerFor(scope, userInput, passInput) {
    var anchor = (passInput && isVisible(passInput) && passInput) || (userInput && isVisible(userInput) && userInput) || passInput || userInput;
    return (anchor && anchor.closest && anchor.closest("[role='dialog'], .cdk-overlay-pane, app-login, form, section")) || scope;
  }

  function findVisibleLoginButton(scope, anchorInput, allowDisabled) {
    var dialogContainer = anchorInput && anchorInput.closest && anchorInput.closest("form, [role='dialog'], app-login, .cdk-overlay-pane");
    var container = dialogContainer || (anchorInput && anchorInput.closest && anchorInput.closest("section")) || scope;
    var btns = container.querySelectorAll("button, input[type='submit'], [role='button']");
    for (var i = 0; i < btns.length; i++) {
      var btn = btns[i];
      if (!isVisible(btn)) continue;
      if (!allowDisabled && (btn.disabled || btn.getAttribute("aria-disabled") === "true")) continue;
      var txt = (btn.textContent || btn.value || "").replace(/\s+/g, " ").trim().toLowerCase();
      if (!txt) continue;
      if (/otp|forgot|register|sign\s*up|cancel|close|resend|google|show|hide/.test(txt)) continue;
      if (/^(sign\s*in|log\s*in|login|submit|continue|proceed|verify\s*&\s*login)$/.test(txt)) {
        return btn;
      }
    }
    if (dialogContainer) return null;
    return resolveField(scope, null, "login_submit");
  }

  function resolveBetaLoginInputs(scope, selectors) {
    var passInput = resolveField(scope, selectors, "login_pass");
    var userInput = resolveField(scope, selectors, "login_user");
    if ((!userInput || !isVisible(userInput)) && passInput && isVisible(passInput)) {
      var root = loginContainerFor(scope, null, passInput);
      var candidates = root.querySelectorAll("input");
      for (var i = 0; i < candidates.length; i++) {
        var inp = candidates[i];
        if (inp === passInput || !isVisible(inp)) continue;
        var type = (inp.getAttribute("type") || "text").toLowerCase();
        if (type === "password" || type === "hidden" || type === "checkbox" || type === "radio" || type === "submit" || type === "button") continue;
        if (/captcha|otp/i.test(fieldIdentity(inp))) continue;
        userInput = inp;
        break;
      }
    }
    return { userInput: userInput, passInput: passInput };
  }

  function attemptBetaLoginSubmit(scope, userInput, passInput, report, attemptDelayMs) {
    setTimeout(function () {
      if (globalScope.__tatkalManualPaused) return;
      var loginRoot = loginContainerFor(scope, userInput, passInput);
      if (notifyVisibleCaptcha(loginRoot, "Login")) {
        railTraceOnce("login_captcha", "captcha", "visible");
        return;
      }
      if (!userInput.value || !passInput.value) return;

      var loginBtn = findVisibleLoginButton(scope, passInput || userInput, false);
      if (!loginBtn) {
        var anyBtn = findVisibleLoginButton(scope, passInput || userInput, true);
        railTraceOnce("login_submit", "login", anyBtn ? "disabled" : "no_button");
        return;
      }
      var lastLoginTs = Number(loginBtn.getAttribute("data-tatkal-login-ts") || "0");
      if (Date.now() - lastLoginTs >= 3500) {
        loginBtn.setAttribute("data-tatkal-login-ts", String(Date.now()));
        loginBtn.click();
        report.clickedActions.push("auto_submit_beta_login");
        railReportAction("clicked", "auto_submit_beta_login");
        railTrace("login", "clicked");
      }
    }, attemptDelayMs);
  }

  function isBetaUserAlreadyLoggedIn(scope) {
    var logoutCandidate = scope.querySelector('a[href*="logout" i], button[aria-label*="Logout" i]');
    if (logoutCandidate && isVisible(logoutCandidate)) {
      globalScope.__tatkalIsLoggedIn = true;
      return true;
    }

    // Check visible profile dropdown items (My Profile / Authenticate User / Logout)
    var menuItems = scope.querySelectorAll("a, button, div, span, li");
    var sawLogout = false;
    var sawMyProfile = false;
    for (var i = 0; i < menuItems.length; i++) {
      var el = menuItems[i];
      if (!isVisible(el)) continue;
      var txt = (el.textContent || "").replace(/\s+/g, " ").trim().toLowerCase();
      if (txt === "logout" || txt === "sign out") {
        sawLogout = true;
      } else if (txt === "my profile" || txt === "authenticate user") {
        sawMyProfile = true;
      }
    }
    if (sawLogout) {
      globalScope.__tatkalIsLoggedIn = true;
      if (sawMyProfile) {
        // Close accidentally opened profile dropdown on BETA so it doesn't cover trains
        try {
          scope.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", keyCode: 27, bubbles: true }));
          if (document.body) document.body.click();
        } catch (_err) {}
      }
      return true;
    }

    return Boolean(globalScope.__tatkalIsLoggedIn);
  }

  /**
   * Opens IRCTC BETA login menu/modal via text button OR top-right user icon,
   * fills credentials, and auto-clicks Login ONLY when no Captcha exists.
   */
  function handleBetaLogin(scope, config, selectors, report) {
    if (globalScope.__TATKAL_SIMULATOR_MODE__) return;
    if (config.loginManually || !config.username || !config.password) return railTrace("login","skipped");

    var loginInputs = resolveBetaLoginInputs(scope, selectors);
    var userInput = loginInputs.userInput;
    var passInput = loginInputs.passInput;

    // If a login form is actually visible on screen, fill credentials cleanly
    if (userInput && passInput && isVisible(userInput) && isVisible(passInput)) {
      globalScope.__tatkalIsLoggedIn = false;

      var filledCreds = false;
      if (!isUserLockedNode(userInput) && userInput.value !== config.username) {
        setNativeInputValue(userInput, String(config.username));
        report.filledFields.push("login_user");
        filledCreds = true;
      }
      if (!isUserLockedNode(passInput) && passInput.value !== config.password) {
        setNativeInputValue(passInput, String(config.password));
        report.filledFields.push("login_pass");
        filledCreds = true;
      }

      var loginRoot = loginContainerFor(scope, userInput, passInput);
      var visibleCaptcha = hasVisibleCaptchaOnPage(loginRoot);
      if (visibleCaptcha) {
        railTraceOnce("login_captcha", "captcha", "visible");
        var activeInLogin = scope.activeElement || document.activeElement;
        var editingCredentials = activeInLogin === userInput || activeInLogin === passInput;
        if (
          !editingCredentials &&
          visibleCaptcha.tagName &&
          visibleCaptcha.tagName.toLowerCase() === "input" &&
          !visibleCaptcha.value &&
          activeInLogin !== visibleCaptcha
        ) {
          try { visibleCaptcha.focus(); } catch (_err) {}
        }
        return;
      }
      railTraceOnce("login_captcha", "captcha", "hidden");

      if (userInput.value && passInput.value) {
        var immediateBtn = findVisibleLoginButton(scope, passInput || userInput, false);
        var immTs = immediateBtn ? Number(immediateBtn.getAttribute("data-tatkal-login-ts") || "0") : 0;
        if (immediateBtn && Date.now() - immTs < 3500) {
          return;
        }
        attemptBetaLoginSubmit(scope, userInput, passInput, report, filledCreds ? 260 : 120);
        attemptBetaLoginSubmit(scope, userInput, passInput, report, 680);
      }
      return;
    }

    if (loginOverlay(scope)) {
      if (!userInput || !isVisible(userInput)) railTraceOnce("login_inputs", "login", "user_missing");
      else if (!passInput || !isVisible(passInput)) railTraceOnce("login_inputs", "login", "pass_missing");
    }

    // Do NOT click profile icon if user is already logged in OR already on train-list / booking steps!
    if (isBetaUserAlreadyLoggedIn(scope)) {
      return;
    }
    var curPath = (globalScope.location && globalScope.location.pathname) || "";
    if (/train-list|passenger|review|payment|bkd/i.test(curPath)) {
      globalScope.__tatkalIsLoggedIn = true;
      return;
    }

    var curHref = globalScope.location.href;

    // Step 1A: Click explicit Login / Sign In button (e.g. inside drawer/menu opened by profile icon)
    if (globalScope.__tatkalLoginBtnClickedUrl !== curHref) {
      var loginBtns = scope.querySelectorAll(
        'app-header a.loginText, a.loginText, button[aria-label*="Login" i], a[aria-label*="Login" i], [role="menu"] button, [role="menu"] a, .cdk-overlay-pane button, .cdk-overlay-pane a, [role="dialog"] button, [role="dialog"] a, nav button, nav a, header button, header a'
      );
      for (var i = 0; i < loginBtns.length; i++) {
        var lb = loginBtns[i];
        if (!isVisible(lb)) continue;
        var lbTxt = (lb.textContent || "").replace(/\s+/g, " ").trim().toLowerCase();
        var lbAria = (lb.getAttribute("aria-label") || "").trim().toLowerCase();
        var isExplicitLogin =
          /^(log\s*in|sign\s*in|login\s*\/\s*register)$/.test(lbTxt) ||
          (/\blogin\b|\bsign\s*in\b/.test(lbAria) && !/logout/i.test(lbAria)) ||
          (lb.className && typeof lb.className === "string" && lb.className.indexOf("loginText") !== -1);
        if (isExplicitLogin) {
          globalScope.__tatkalLoginBtnClickedUrl = curHref;
          lb.click();
          report.clickedActions.push("open_login_btn");
          return;
        }
      }
    }

    // Step 1B: IRCTC BETA mobile header: circular white profile icon button on top right
    if (globalScope.__tatkalBetaProfileClickedUrl !== curHref) {
      var headerBtns = scope.querySelectorAll(
        "header button, header a, app-header button, app-header a, nav button, nav a, [class*='header'] button, [class*='navbar'] button"
      );
      var winW = globalScope.innerWidth || 380;
      for (var h = 0; h < headerBtns.length; h++) {
        var hb = headerBtns[h];
        if (!isVisible(hb)) continue;
        var hAria = ((hb.getAttribute("aria-label") || "") + " " + (hb.getAttribute("title") || "")).toLowerCase();
        if (/close|clear|menu|hamburger|search|language|font|minus|plus/.test(hAria)) continue;
        var r = hb.getBoundingClientRect();
        if (r.top >= 0 && r.top <= 240 && r.right >= winW * 0.72 && r.width >= 24 && r.width <= 72 && r.height >= 24 && r.height <= 72) {
          globalScope.__tatkalBetaProfileClickedUrl = curHref;
          hb.click();
          report.clickedActions.push("open_beta_profile_icon");
          setTimeout(function () {
            if (!globalScope.__tatkalManualPaused && !isBetaUserAlreadyLoggedIn(scope)) {
              handleBetaLogin(scope, config, selectors, report);
            }
          }, 350);
          return;
        }
      }
    }
  }

  function findBetaMatchedTrainCard(scope, targetTrain) {
    var trainRegex = new RegExp("\\b" + targetTrain + "\\b");
    var candidates = scope.querySelectorAll("app-train-avl-enq, .train-card, app-train-card, [class*='train-list'] > div, main div, section div");
    var best = null;
    var bestArea = 999999999;

    for (var i = 0; i < candidates.length; i++) {
      var card = candidates[i];
      if (!isVisible(card)) continue;
      if (card.closest && card.closest("header, nav, app-header")) continue;
      var rect = card.getBoundingClientRect();
      if (rect.width < 200 || rect.height < 90 || rect.height > 820) continue;
      var cardText = (card.innerText || card.textContent || "").replace(/\s+/g, " ");
      if (!trainRegex.test(cardText) || cardText.length > 1200) continue;
      if (!/train\s*schedule|\b(SL|3A|2A|1A|3E|CC|EC|2S)\b/i.test(cardText)) continue;

      var area = rect.width * rect.height;
      if (area < bestArea) {
        best = card;
        bestArea = area;
      }
    }
    return best;
  }

  function tryClickBetaAvailabilityAndBook(matchedCard, config, report) {
    if (!matchedCard || globalScope.__tatkalManualPaused) return false;
    if (matchedCard.getAttribute("data-tatkal-book-clicked")) return true;

    var avlCells = matchedCard.querySelectorAll(".pre-avl, [class*='avl'], [class*='seat']");
    var chosenCell = null;

    if (avlCells.length > 0) {
      for (var a = 0; a < avlCells.length; a++) {
        var cell = avlCells[a];
        if (!isVisible(cell)) continue;
        var cellTxt = cell.textContent || "";
        var hasAvl = (Boolean(cell.querySelector(".AVAILABLE")) && !/\bNOT\s+AVAILABLE\b/i.test(cellTxt)) ||
          hasConfirmedSeatText(cellTxt);
        if (!config.bookOnlyConfirm || hasAvl) {
          chosenCell = cell;
          break;
        }
      }
    }

    // Fallback for IRCTC BETA Tailwind availability cards inside matchedCard
    if (!chosenCell) {
      var genericTiles = matchedCard.querySelectorAll("button, [role='button'], div, a");
      for (var g = 0; g < genericTiles.length; g++) {
        var gt = genericTiles[g];
        if (!isVisible(gt)) continue;
        var r = gt.getBoundingClientRect();
        if (r.height < 36 || r.height > 140 || r.width < 70) continue;
        var gTxt = (gt.innerText || gt.textContent || "").replace(/\s+/g, " ").trim();
        if (gTxt.length < 4 || gTxt.length > 110) continue;
        if (/train\s*schedule|track\s*this\s*train|depart|arrive/i.test(gTxt)) continue;
        if (/(AVAILABLE|AVL\s*\d+|RAC\s*\d*|WL\s*\d+|PQWL|RLWL|TQWL|GNWL|CURR)/i.test(gTxt)) {
          var isConfirmed = hasConfirmedSeatText(gTxt);
          if (!config.bookOnlyConfirm || isConfirmed) {
            chosenCell = gt;
            break;
          }
        }
      }
    }

    if (chosenCell) {
      chosenCell.click();
    }

    var bookBtn = matchedCard.querySelector("button.btnDefault.train_Search:not(.disable-book)");
    if (!bookBtn) {
      var cardBtns = matchedCard.querySelectorAll("button, a, [role='button']");
      for (var b = 0; b < cardBtns.length; b++) {
        var bTxt = (cardBtns[b].textContent || "").replace(/\s+/g, " ").trim();
        if (/^(book(\s*now)?|proceed\s*to\s*book)$/i.test(bTxt) && !cardBtns[b].disabled && isVisible(cardBtns[b])) {
          bookBtn = cardBtns[b];
          break;
        }
      }
    }

    if (bookBtn && isVisible(bookBtn) && (chosenCell || !config.bookOnlyConfirm)) {
      matchedCard.setAttribute("data-tatkal-book-clicked", "true");
      setTimeout(function () {
        if (!globalScope.__tatkalManualPaused && !bookBtn.disabled && isVisible(bookBtn)) {
          bookBtn.click();
        }
      }, 240);
      report.clickedActions.push("click_train_book_now");
      return true;
    }

    return Boolean(chosenCell);
  }

  function matchingTrainPanel(node, scope, train) {
    var trainLen = String(train || "").length;
    var numRegex = trainLen === 4 ? /\b\d{4,5}\b/g : /\b\d{5}\b/g;
    for (var el = node.parentElement; el && el !== scope.body; el = el.parentElement) {
      var clean = (el.innerText || "").replace(/(?:₹|rs\.?|inr)\s*\d+(?:\.\d+)?/gi, " ");
      if (trainLen === 4) clean = clean.replace(/\b20\d{2}\b/g, " ");
      var numbers = clean.match(numRegex) || [];
      if (numbers.length) {
        var uniq = [];
        for (var i = 0; i < numbers.length; i++) {
          if (uniq.indexOf(numbers[i]) === -1) uniq.push(numbers[i]);
        }
        return uniq.length === 1 && uniq[0] === train ? el : null;
      }
    }
    return null;
  }

  function extractBetaClassCode(text) {
    var norm = normalized(text);
    if (/^(?:SL|[123]A|3E|2S|CC|EC|EA)$/.test(norm)) return norm;
    var paren = norm.match(/^(?:SECOND SITTING|SLEEPER|AC CHAIR CAR|AC FIRST CLASS|AC 2 TIER|AC 3 TIER|AC 3 ECONOMY|EXECUTIVE CLASS|EXEC\. CHAIR CAR|ANUBHUTI CLASS) \(([A-Z0-9]{2})\)$/);
    return paren ? paren[1] : "";
  }

  function hasConfirmedSeatText(rawText) {
    var clean = String(rawText || "").toUpperCase().replace(/\bNOT\s+AVAILABLE\b/g, " ");
    return /\b(?:AVAILABLE|AVL|CURR(?:ENT)?[_\s-]*AV(?:AI)?L(?:ABLE)?)\s*[-:]?\s*0*[1-9]\d*\b/.test(clean) ||
      /\b0*[1-9]\d*\s+(?:AVAILABLE|AVL|SEATS?\s+AVAILABLE)\b/.test(clean) ||
      (/\bAVAILABLE\b/.test(clean) && !/\b(?:WL|RLWL|PQWL|TQWL|GNWL|RAC|REGRET)\b/.test(clean));
  }

  function selectListedClass(scope, config, report) {
    railTrace("train","check");
    var train = String(config.trainNumber || "").trim();
    var primaryCls = String(config.travelClass || "").trim().toUpperCase();
    var backupCls = String(config.backupClass || "").trim().toUpperCase();
    if (!/^\d{4,5}$/.test(train) || !/^(SL|[123]A|3E|2S|CC|EC|EA)$/.test(primaryCls) ||
        globalScope.__tatkalManualPaused || config.availabilityMode === "MANUAL") {
      railTrace("train", globalScope.__tatkalManualPaused || config.availabilityMode === "MANUAL" ? "manual" : "invalid_config");
      return;
    }
    var buttons = Array.from(scope.querySelectorAll('button,[role="button"],a')).filter(function (node) {
      return isVisible(node) && !node.disabled && node.getAttribute("aria-disabled") !== "true";
    });
    function trainPanel(node) { return matchingTrainPanel(node, scope, train); }
    function label(node) { return (node.innerText || node.textContent || "").trim(); }
    var href = globalScope.location.href;
    if (globalScope.__railManualBook || globalScope.__railDifferentTrain ||
        (globalScope.__railManualClass && globalScope.__railManualClass !== primaryCls && globalScope.__railManualClass !== backupCls)) {
      return;
    }

    var classCode = /\b(?:SL|[123]A|3E|2S|CC|EC|EA)\b/g;
    var bookBtnRegex = /^(?:book(?:\s*now)?|proceed\s+to\s+book)$/i;
    var avlStatusRegex = /\b(?:AVAILABLE|AVL|CURR(?:ENT)?[_\s-]*AV(?:AI)?L(?:ABLE)?|WL|RLWL|PQWL|TQWL|GNWL|RAC|REGRET|NOT\s+AVAILABLE)\b/;
    function distinctClassCodes(upperText) {
      var list = String(upperText || "").match(classCode) || [];
      var uniq = [];
      for (var i = 0; i < list.length; i++) {
        if (uniq.indexOf(list[i]) === -1) uniq.push(list[i]);
      }
      return uniq;
    }
    function targetDatePattern() {
      var m = String(config.journeyDate || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
      if (!m) return null;
      var months = ["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"];
      var mon = months[Number(m[2]) - 1];
      var day = String(Number(m[3]));
      return mon ? new RegExp("\\b(?:" + day + "\\s+" + mon + "|" + mon + "\\s+" + day + ")\\b") : null;
    }
    function resolvePanelAvailabilityText(panel, fallbackText) {
      if (avlStatusRegex.test(fallbackText)) return fallbackText;
      if (!panel) return fallbackText;
      var selectedSlots = Array.from(panel.querySelectorAll('[aria-selected="true"], [aria-pressed="true"], [data-state="active"], .selected, .active, .p-highlight')).filter(function (s) {
        return avlStatusRegex.test((s.innerText || s.textContent || "").toUpperCase());
      });
      if (selectedSlots.length === 1) {
        return (selectedSlots[0].innerText || selectedSlots[0].textContent || "").toUpperCase();
      }
      var dateRe = targetDatePattern();
      if (dateRe) {
        var dateSlots = Array.from(panel.querySelectorAll("div, button, li, td")).filter(function (s) {
          var st = (s.innerText || s.textContent || "").toUpperCase();
          return st.length < 160 && dateRe.test(st) && avlStatusRegex.test(st);
        });
        if (dateSlots.length) {
          return (dateSlots[dateSlots.length - 1].innerText || dateSlots[dateSlots.length - 1].textContent || "").toUpperCase();
        }
      }
      var panelUpper = (panel.innerText || panel.textContent || "").toUpperCase();
      var statusMatches = panelUpper.match(new RegExp(avlStatusRegex.source, "g")) || [];
      if (statusMatches.length === 1) return panelUpper;
      return fallbackText;
    }

    var visibleBookBtns = buttons.filter(function (btn) { return bookBtnRegex.test(label(btn)); });

    var availCheckedMap = globalScope.__railAvailChecked || (globalScope.__railAvailChecked = {});
    var chipClickedMap = globalScope.__railChipClicked || (globalScope.__railChipClicked = {});

    function attemptClassSelection(cls, isFallback) {
      var key = [train, cls, config.journeyDate, config.srcStation, config.dstStation].join("|");
      var matches = [];
      var sawUnconfirmedBook = false;
      if (!isFallback && globalScope.__railPrimaryFailedKey === key) {
        return "unconfirmed";
      }

      visibleBookBtns.forEach(function (btn) {
        var panel = trainPanel(btn);
        if (!panel) return;
        for (var tile = btn.parentElement; tile && tile !== panel; tile = tile.parentElement) {
          var text = (tile.innerText || tile.textContent || "").toUpperCase();
          var dCodes = distinctClassCodes(text);
          if (dCodes.some(function (code) { return code !== cls; })) break;
          if (!dCodes.length || dCodes.length !== 1 || dCodes[0] !== cls) continue;
          var hasStatus = avlStatusRegex.test(text);
          if (!hasStatus && tile.parentElement && tile.parentElement !== panel) continue;
          var resolved = resolvePanelAvailabilityText(panel, text);
          if (!config.bookOnlyConfirm || hasConfirmedSeatText(resolved)) {
            matches.push(btn);
          } else if (avlStatusRegex.test(resolved)) {
            sawUnconfirmedBook = true;
          }
          break;
        }
      });
      if (!matches.length) {
        visibleBookBtns.forEach(function (btn) {
          var panel = trainPanel(btn);
          if (!panel) return;
          var activeTabs = Array.from(panel.querySelectorAll('button,[role="button"],a')).filter(function (chip) {
            var code = extractBetaClassCode(label(chip));
            if (!code) return false;
            var clsName = typeof chip.className === "string" ? chip.className : "";
            return chip.getAttribute("aria-selected") === "true" ||
              chip.getAttribute("aria-pressed") === "true" ||
              chip.getAttribute("data-state") === "active" ||
              /\b(active|selected|p-highlight)\b/i.test(clsName);
          }).map(function (chip) { return extractBetaClassCode(label(chip)); });
          var panelBookBtns = visibleBookBtns.filter(function (b) { return trainPanel(b) === panel; });
          var tabOk = activeTabs.length > 0 && activeTabs.every(function (c) { return c === cls; });
          var avlCheckedOk = (availCheckedMap[key] || globalScope.__railAvailability === key) && panelBookBtns.length === 1;
          if (!tabOk && !avlCheckedOk) return;
          var bestDrawer = btn.parentElement || panel;
          for (var node = btn.parentElement; node && node !== panel; node = node.parentElement) {
            var nText = (node.innerText || node.textContent || "").toUpperCase();
            var nCodes = distinctClassCodes(nText);
            if (nCodes.some(function (c) { return c !== cls; })) break;
            bestDrawer = node;
            if (avlStatusRegex.test(nText)) break;
          }
          var drawerText = (bestDrawer.innerText || bestDrawer.textContent || "").toUpperCase();
          var boxCodes = distinctClassCodes(drawerText);
          var confirmText = resolvePanelAvailabilityText(panel, drawerText);
          if (!boxCodes.length || boxCodes.every(function (c) { return c === cls; })) {
            if (!config.bookOnlyConfirm || hasConfirmedSeatText(confirmText)) {
              matches.push(btn);
            } else if (avlStatusRegex.test(confirmText)) {
              sawUnconfirmedBook = true;
            }
          }
        });
      }
      if (!matches.length && (availCheckedMap[key] || globalScope.__railAvailability === key) && visibleBookBtns.length) {
        var trainLen = String(train).length;
        var otherTrainRegex = trainLen === 4 ? /\b\d{4,5}\b/g : /\b\d{5}\b/g;
        var orphanBooks = visibleBookBtns.filter(function (b) { return !trainPanel(b); });
        if (orphanBooks.length === 1) {
          var oBtn = orphanBooks[0];
          var modalRoot = (oBtn.closest && oBtn.closest('[role="dialog"], .cdk-overlay-pane, [class*="drawer" i], [class*="sheet" i], [class*="modal" i], [class*="bottom" i], footer, section')) || oBtn.parentElement;
          if (modalRoot && modalRoot !== scope.body) {
            var mClean = (modalRoot.innerText || modalRoot.textContent || "").toUpperCase().replace(/(?:₹|RS\.?|INR)\s*\d+(?:\.\d+)?/gi, " ");
            if (trainLen === 4) mClean = mClean.replace(/\b20\d{2}\b/g, " ");
            var mNums = mClean.match(otherTrainRegex) || [];
            var conflictingTrain = mNums.some(function (num) { return num !== train; });
            var mCodes = distinctClassCodes(mClean);
            var classOk = !mCodes.length || mCodes.indexOf(cls) !== -1;
            var resolvedPortalText = resolvePanelAvailabilityText(modalRoot, mClean);
            if (!avlStatusRegex.test(resolvedPortalText)) {
              var cardFallback = findBetaMatchedTrainCard(scope, train);
              if (cardFallback) resolvedPortalText = resolvePanelAvailabilityText(cardFallback, "");
            }
            if (!conflictingTrain && classOk) {
              if (!config.bookOnlyConfirm || hasConfirmedSeatText(resolvedPortalText)) {
                matches.push(oBtn);
              } else if (avlStatusRegex.test(resolvedPortalText)) {
                sawUnconfirmedBook = true;
              }
            }
          }
        }
      }
      if (matches.length === 1 && globalScope.__railClass !== key) {
        railTrace("class","match");
        railTrace("class","click_attempt");
        railStep(isFallback ? "Booking Backup " + cls : "Clicking Book (" + cls + ")");
        globalScope.__railClass = key;
        matches[0].click();
        report.clickedActions.push("select_train_class:" + train + "_" + cls);
        return "book_clicked";
      }
      if (matches.length > 1) railTrace("class","ambiguous");
      else if (visibleBookBtns.length && globalScope.__railClass !== key) {
        railTraceOnce("book_skip_" + key, "booking", sawUnconfirmedBook ? "unconfirmed" : "ambiguous");
      }
      if (sawUnconfirmedBook) {
        if (!isFallback) globalScope.__railPrimaryFailedKey = key;
        return "unconfirmed";
      }

      var panelAvailability = buttons.filter(function (btn) {
        return /^(check|get|refresh)\s+availability$/i.test(label(btn)) && trainPanel(btn);
      });
      var scopedAvailability = panelAvailability.filter(function (btn) {
        var panel = trainPanel(btn);
        if (!panel) return false;
        for (var tile = btn.parentElement; tile && tile !== panel; tile = tile.parentElement) {
          if (tile.querySelectorAll("button").length > 5) break;
          var codes = ((tile.innerText || "").toUpperCase().match(classCode)) || [];
          if (!codes.length) continue;
          return codes.every(function (code) { return code === cls; });
        }
        return false;
      });
      var matchedPanel = null;
      var classChips = buttons.filter(function (btn) {
        if (extractBetaClassCode(label(btn)) !== cls) return false;
        var panel = trainPanel(btn);
        if (!panel) return false;
        if (!matchedPanel) matchedPanel = panel;
        return btn.getAttribute("aria-selected") !== "true" && btn.getAttribute("aria-pressed") !== "true";
      });
      var selectedClassPanel = null;
      var hasClassChipAtAll = buttons.some(function (btn) {
        if (extractBetaClassCode(label(btn)) !== cls) return false;
        var panel = trainPanel(btn);
        if (!panel) return false;
        selectedClassPanel = panel;
        return true;
      });
      var availability = scopedAvailability.length ? scopedAvailability : (!classChips.length ? panelAvailability : []);
      if (!isFallback) railTrace("availability",availability.length === 1 ? "match" : availability.length ? "ambiguous" : "missing");
      if (!globalScope.__railManualAvailability && availability.length === 1 && !availCheckedMap[key] && globalScope.__railAvailability !== key) {
        availCheckedMap[key] = true;
        globalScope.__railAvailability = key;
        globalScope.__railPendingAction = { kind: "availability", href: href, at: Date.now() };
        railTrace("availability","click_attempt");
        railStep("Checking Seats (" + cls + ")");
        availability[0].click();
        report.clickedActions.push("check_availability:" + train);
        [750, 1550, 2350].forEach(function (delay) {
          setTimeout(function () {
            if (!globalScope.__tatkalManualPaused && globalScope.location.href === href && betaPage("train-list")) {
              selectListedClass(scope, config, report);
            }
          }, delay);
        });
        return "avail_clicked";
      }
      if (availability.length && !globalScope.__railManualAvailability) return "waiting";

      if (!isFallback) railTrace("class",classChips.length === 1 ? "match" : classChips.length ? "ambiguous" : "missing");
      if (classChips.length === 1 && !chipClickedMap[key] && globalScope.__railClassChip !== key) {
        railTrace("class","click_attempt");
        railStep(isFallback ? "Selecting Backup " + cls : "Selecting " + cls);
        chipClickedMap[key] = true;
        globalScope.__railClassChip = key;
        if (matchedPanel && typeof matchedPanel.getAttribute === "function" && !matchedPanel.getAttribute("data-tatkal-scrolled")) {
          if (typeof matchedPanel.setAttribute === "function") matchedPanel.setAttribute("data-tatkal-scrolled", "true");
          try { if (typeof matchedPanel.scrollIntoView === "function") matchedPanel.scrollIntoView({ behavior: "smooth", block: "center" }); } catch (_err) {}
        }
        classChips[0].click();
        report.clickedActions.push("select_train_class:" + train + "_" + cls);
        [750, 1550].forEach(function (delay) {
          setTimeout(function () {
            if (!globalScope.__tatkalManualPaused && globalScope.location.href === href && betaPage("train-list")) {
              selectListedClass(scope, config, report);
            }
          }, delay);
        });
        return "chip_clicked";
      }

      if (!hasClassChipAtAll && !availability.length) {
        return "missing";
      }
      if (selectedClassPanel && !classChips.length) {
        var panelAvlText = resolvePanelAvailabilityText(selectedClassPanel, "");
        if (/\b(?:REGRET|NOT\s+AVAILABLE|CANCEL)/i.test(panelAvlText) ||
            (config.bookOnlyConfirm && avlStatusRegex.test(panelAvlText) && !hasConfirmedSeatText(panelAvlText))) {
          if (!isFallback) globalScope.__railPrimaryFailedKey = key;
          return "unconfirmed";
        }
      }
      return "done";
    }

    var primaryStatus = attemptClassSelection(primaryCls, false);
    if ((primaryStatus === "unconfirmed" || primaryStatus === "missing") &&
        backupCls && backupCls !== primaryCls && /^(SL|[123]A|3E|2S|CC|EC|EA)$/.test(backupCls)) {
      railStep("Backup Class " + backupCls);
      var backupStatus = attemptClassSelection(backupCls, true);
      if (backupStatus === "book_clicked" || backupStatus === "chip_clicked" || backupStatus === "avail_clicked") {
        report.clickedActions.push("backup_class:" + train + "_" + backupCls);
        return;
      }
    }

    var fallbackBtn = buttons.find(function (btn) { return Boolean(trainPanel(btn)); });
    var fallbackPanel = fallbackBtn ? trainPanel(fallbackBtn) : findBetaMatchedTrainCard(scope, train);
    var hasPanelChips = fallbackPanel && Array.from(fallbackPanel.querySelectorAll('button,[role="button"],a')).some(function (chip) {
      return Boolean(extractBetaClassCode(label(chip)));
    });
    if (primaryStatus === "done" && fallbackPanel && !hasPanelChips) {
      tryClickBetaAvailabilityAndBook(fallbackPanel, config, report);
    }
  }


  function autoSelectTrainAndClass(scope, config, report) {
    if (globalScope.__TATKAL_SIMULATOR_MODE__) return;
    if (betaPage("train-list")) return selectListedClass(scope, config, report);
    if (betaPage("train-search")) return;
    var targetTrain = String(config.trainNumber || "").trim();
    var targetClass = String(config.travelClass || "").trim().toUpperCase();
    if (!targetTrain || !targetClass) return;

    var matchedCard = findBetaMatchedTrainCard(scope, targetTrain);
    if (!matchedCard || isUserLockedNode(matchedCard)) return;

    if (!matchedCard.getAttribute("data-tatkal-scrolled")) {
      matchedCard.setAttribute("data-tatkal-scrolled", "true");
      try {
        matchedCard.scrollIntoView({ behavior: "smooth", block: "center" });
      } catch (_err) {}
    }

    if (!matchedCard.getAttribute("data-tatkal-cls-clicked")) {
      var classTiles = matchedCard.querySelectorAll(".pre-avl, p-tabmenu li a, button, div[role='button'], a, span, div");
      var classRegex = new RegExp("^" + targetClass + "(\\b|\\s|$)", "i");
      for (var c = 0; c < classTiles.length; c++) {
        var tile = classTiles[c];
        if (!isVisible(tile)) continue;
        var rect = tile.getBoundingClientRect ? tile.getBoundingClientRect() : null;
        if (rect && (rect.height < 22 || rect.height > 95 || rect.width > 180)) continue;
        var strong = tile.querySelector("strong");
        var tileTxt = (strong ? strong.textContent : tile.innerText || tile.textContent || "").replace(/\s+/g, " ").trim().toUpperCase();
        if (tileTxt.length <= 28 && (classRegex.test(tileTxt) || new RegExp("\\b" + targetClass + "\\b").test(tileTxt))) {
          matchedCard.setAttribute("data-tatkal-cls-clicked", targetClass);
          tile.click();
          report.clickedActions.push("select_train_class:" + targetTrain + "_" + targetClass);
          setTimeout(function () {
            tryClickBetaAvailabilityAndBook(matchedCard, config, report);
          }, 700);
          setTimeout(function () {
            tryClickBetaAvailabilityAndBook(matchedCard, config, report);
          }, 1450);
          break;
        }
      }
    }

    tryClickBetaAvailabilityAndBook(matchedCard, config, report);
  }

  /**
   * Handles IRCTC BETA's "Add passenger" bottom-sheet/modal (from screenshot:
   * Saved passengers / New passenger tabs -> Full name as per govt ID | Age | Gender pills | Berth preference pills | Add passenger button).
   */
  function betaNationalityInfo(modalScope) {
    var labels = Array.from(modalScope.querySelectorAll("label,span,p,div")).filter(function (el) {
      if (!isVisible(el) || el.querySelector("label,input,select")) return false;
      return /^(NATIONALITY|CITIZENSHIP)\s*[:*]?$/.test(normalized(el.textContent));
    });
    for (var i = 0; i < labels.length; i++) {
      var lbl = labels[i];
      var next = lbl.nextElementSibling;
      if (next && isVisible(next) && !/\b(CONCESSION|GENDER|BERTH|FULL NAME|AGE)\b/i.test(next.innerText || next.textContent || "")) {
        var nextText = normalized(next.innerText || next.textContent);
        if (nextText && nextText.length < 48) {
          return { trigger: next, valueText: nextText };
        }
      }
      var wrap = lbl.parentElement;
      for (var d = 0; wrap && d < 2; d++, wrap = wrap.parentElement) {
        if (wrap.querySelectorAll("input,select").length) break;
        var wrapText = normalized(wrap.innerText || wrap.textContent);
        if (/\b(CONCESSION|GENDER|BERTH|FULL NAME)\b/.test(wrapText)) break;
        var stripped = wrapText.replace(/^(?:NATIONALITY|CITIZENSHIP)\s*[:*]?\s*/, "").trim();
        if (stripped && stripped.length < 48) {
          var trigger = wrap.querySelector('[role="combobox"],[role="button"],button,[aria-haspopup],[tabindex]') || wrap;
          return { trigger: trigger, valueText: stripped };
        }
      }
    }
    return null;
  }

  function betaCountryCardMatches(modalScope, requested) {
    var info = betaNationalityInfo(modalScope);
    if (!info || !info.valueText) return false;
    if (/^SELECT/.test(info.valueText)) return false;
    var req = normalized(requested || "India");
    var india = /^(IN|IND|INDIA|INDIAN)$/.test(req);
    return india ? /^(INDIA|INDIAN|INDIA \(IN\)|INDIA \(IND\))$/.test(info.valueText) : info.valueText === req;
  }

  function handleBetaPassengerModal(scope, config, report) {
    if (globalScope.__TATKAL_SIMULATOR_MODE__) return false;
    var passengers = Array.isArray(config.passengers) ? config.passengers : [];
    if (passengers.length === 0) return false;

    var idx = globalScope.__tatkalBetaPaxIndex || 0;
    var pageText = (scope.body || scope).innerText || "";
    // Never treat an existing passenger's Edit dialog as the next New form.
    if (/\bedit passenger\b/i.test(pageText)) return true;
    var summary = pageText.match(/\bpassengers\s*\(\s*(\d+)\s*\)/i);
    if (summary && Number(summary[1]) >= passengers.length) return true;
    if (idx >= passengers.length) return true;
    var flow = globalScope.__railPassengerFlow;
    if (!flow || flow.href !== globalScope.location.href || flow.profile !== config.id) {
      flow = globalScope.__railPassengerFlow = {href:globalScope.location.href,profile:config.id,opened:-1,submitted:-1};
    }
    if (flow.submitted === idx) return true;
    if (flow.previousInput && flow.previousInput.isConnected && isVisible(flow.previousInput) &&
        flow.previousInput.value) return true;

    // Detect if Add passenger modal is already open before checking already-listed rows
    var nameInput = queryFirst(
      scope,
      'input[placeholder*="Full Name" i], input[placeholder*="Govt" i]',
      []
    );
    var pageLines = pageText.split(/\n/).map(normalized);
    if ((!nameInput || !isVisible(nameInput)) && !scope.querySelector('[role="dialog"]')) {
      while (idx < passengers.length) {
        var candidate = passengers[idx] || {};
        if (!normalized(candidate.name) || pageLines.indexOf(normalized(candidate.name)) !== -1) {
          idx++;
          globalScope.__tatkalBetaPaxIndex = idx;
        } else {
          break;
        }
      }
      if (idx >= passengers.length) return true;
    }

    var person = passengers[idx] || {};
    if (!normalized(person.name)) return true;
    // Stop on an already-listed passenger. Never delete or merge existing rows.
    if (pageLines.indexOf(normalized(person.name)) !== -1) return true;

    // If modal is open on "Saved passengers" tab by default, switch to "New passenger" tab first!
    if (!nameInput || !isVisible(nameInput)) {
      if (flow.opened === idx && !scope.querySelector('[role="dialog"] [role="tab"]')) return true;
      var tabs = scope.querySelectorAll("button, a, [role='tab'], div[tabindex], span");
      for (var t = 0; t < tabs.length; t++) {
        var tab = tabs[t];
        if (!isVisible(tab)) continue;
        var tabTxt = (tab.textContent || "").replace(/\s+/g, " ").trim().toLowerCase();
        if (tabTxt === "new passenger") {
          var lastTabTs = Number(tab.getAttribute("data-tatkal-tab-ts") || "0");
          if (Date.now() - lastTabTs > 1200) {
            if (flow.tab === idx) return true;
            flow.tab = idx;
            flow.opened = idx;
            tab.setAttribute("data-tatkal-tab-ts", String(Date.now()));
            tab.click();
            report.clickedActions.push("beta_select_new_passenger_tab");
            setTimeout(function () {
              if (!globalScope.__tatkalManualPaused && globalScope.__railPassengerFlow === flow && globalScope.location.href === flow.href) {
                handleBetaPassengerModal(scope, config, report);
              }
            }, 220);
          }
          return true;
        }
      }

      if (scope.querySelector("app-passenger input[formcontrolname='passengerName']")) {
        return false; // classic nget layout -> let fillPassengers handle
      }

      var pageBtns = scope.querySelectorAll("button, a, div[role='button']");
      for (var i = 0; i < pageBtns.length; i++) {
        var btn = pageBtns[i];
        if (!isVisible(btn)) continue;
        var bTxt = (btn.textContent || "").replace(/\s+/g, " ").trim().toLowerCase();
        if (/^(\+\s*)?add\s*new\s*passenger$|^(\+\s*)?add\s*passenger$/.test(bTxt)) {
          if (!btn.getAttribute("data-tatkal-open-ts") || Date.now() - Number(btn.getAttribute("data-tatkal-open-ts")) > 1600) {
            flow.opened = idx;
            btn.setAttribute("data-tatkal-open-ts", String(Date.now()));
            btn.click();
            report.clickedActions.push("beta_open_add_passenger_modal");
            setTimeout(function () {
              if (!globalScope.__tatkalManualPaused && globalScope.__railPassengerFlow === flow && globalScope.location.href === flow.href) {
                handleBetaPassengerModal(scope, config, report);
              }
            }, 320);
          }
          return true;
        }
      }
      return false;
    }

    var modalRoot = nameInput.closest(
      "[role='dialog'], .cdk-overlay-pane, .modal, mat-bottom-sheet-container, [class*='bottom-sheet'], [class*='sheet'], form"
    );
    var modalScope = modalRoot && modalRoot.querySelector && modalRoot.querySelector("button") ? modalRoot : scope;

    var pax = passengers[idx] || {};
    if (identityField(nameInput) ||
        (isUserLockedNode(nameInput) && normalized(nameInput.value) !== normalized(pax.name)) ||
        (nameInput.value && normalized(nameInput.value) !== normalized(pax.name))) return true;
    if (/\b(edit passenger|save passenger)\b/i.test(modalScope.innerText || "") &&
        !/\badd passenger\b/i.test(modalScope.innerText || "")) return true;
    var country = countrySelect(modalScope);
    var requested = pax.nationality || "India";
    var hasCountry = Boolean(country) || /\b(nationality|citizenship)\b/i.test(modalScope.innerText || "");
    if (country && !matchCountry(country, requested, false)) {
      if (flow.countryAttempt !== idx) {
        flow.countryAttempt = idx;
        if (matchCountry(country, requested, true)) {
          report.filledFields.push("psgn_nationality[" + idx + "]");
        } else {
          report.skippedKeys.push("psgn_nationality");
        }
      }
    } else if (!country && hasCountry && !betaCountryCardMatches(modalScope, requested) && flow.countryAttempt !== idx) {
      var natInfo = betaNationalityInfo(modalScope);
      if (natInfo && natInfo.trigger) {
        flow.countryAttempt = idx;
        natInfo.trigger.click();
        setTimeout(function () {
          if (globalScope.__railPassengerFlow !== flow || globalScope.__tatkalManualPaused ||
              globalScope.location.href !== flow.href) return;
          var doc = scope.ownerDocument || scope;
          var reqNat = normalized(requested);
          var indiaNat = /^(IN|IND|INDIA|INDIAN)$/.test(reqNat);
          var opts = Array.from(doc.querySelectorAll('[role="option"], [role="listbox"] li, [role="listbox"] button, .cdk-overlay-pane li, .cdk-overlay-pane button, .cdk-overlay-pane [role="button"]')).filter(function (o) {
            if (!isVisible(o)) return false;
            var oTxt = normalized(o.innerText || o.textContent);
            return indiaNat
              ? /^(INDIA|INDIAN|INDIA \(IN\)|INDIA \(IND\))$/.test(oTxt)
              : (oTxt === reqNat || oTxt.indexOf(reqNat + " (") === 0 || oTxt.indexOf("(" + reqNat + ")") !== -1);
          });
          if (opts.length === 1) {
            opts[0].click();
            report.filledFields.push("psgn_nationality[" + idx + "]");
          }
          setTimeout(function () {
            if (globalScope.__railPassengerFlow === flow && !globalScope.__tatkalManualPaused &&
                globalScope.location.href === flow.href && nameInput.isConnected) {
              handleBetaPassengerModal(scope, config, report);
            }
          }, 260);
        }, 240);
      }
    }

    if (!isUserLockedNode(nameInput) && pax.name && nameInput.value !== pax.name) {
      setNativeInputValue(nameInput, String(pax.name));
      report.filledFields.push("beta_psgn_name[" + idx + "]");
    }

    var ages = Array.from(modalScope.querySelectorAll("input")).filter(function (input) {
      return input !== nameInput && isVisible(input) && !identityField(input) &&
        /^(number|tel|text)?$/i.test(input.type || "") &&
        /\bage\b|passengerAge|psgnAge/i.test(fieldIdentity(input));
    });
    var ageInput = ages.length === 1 ? ages[0] : null;
    if (ageInput && pax.age !== undefined && Number(pax.age) >= 1 && Number(pax.age) <= 125 &&
        !isUserLockedNode(ageInput) && String(ageInput.value) !== String(pax.age)) {
      setNativeInputValue(ageInput, String(pax.age));
      report.filledFields.push("beta_psgn_age[" + idx + "]");
    }

    var clickables = modalScope.querySelectorAll("button, [role='button'], label, span");

    // Gender pill buttons: Male / Female / Transgender (click once per passenger index)
    if (nameInput.getAttribute("data-tatkal-gender-idx") !== String(idx)) {
      var genderAliases = GENDER_PILL_MAP[String(pax.gender || "M").toUpperCase()] || ["male"];
      for (var g = 0; g < clickables.length; g++) {
        var gEl = clickables[g];
        if (!isVisible(gEl)) continue;
        var gTxt = (gEl.textContent || "").replace(/[^\w\s]/g, "").replace(/\s+/g, " ").trim().toLowerCase();
        if (genderAliases.indexOf(gTxt) !== -1) {
          nameInput.setAttribute("data-tatkal-gender-idx", String(idx));
          gEl.click();
          report.clickedActions.push("beta_psgn_gender:" + gTxt);
          break;
        }
      }
    }

    // Berth preference pill buttons (click once per passenger index)
    if (nameInput.getAttribute("data-tatkal-berth-idx") !== String(idx)) {
      var berthCode = String(pax.berth || "").toUpperCase();
      var berthAliases = BERTH_PILL_MAP[berthCode] || [berthCode.toLowerCase()];
      for (var ba = 0; ba < berthAliases.length; ba++) {
        var alias = berthAliases[ba];
        if (!alias) continue;
        var matchedBerth = false;
        for (var b = 0; b < clickables.length; b++) {
          var bEl = clickables[b];
          if (!isVisible(bEl)) continue;
          var bTxt = (bEl.textContent || "").replace(/\s+/g, " ").trim().toLowerCase();
          if (bTxt === alias) {
            nameInput.setAttribute("data-tatkal-berth-idx", String(idx));
            bEl.click();
            report.clickedActions.push("beta_psgn_berth:" + alias);
            matchedBerth = true;
            break;
          }
        }
        if (matchedBerth) break;
      }
    }

    // Meal preference (pill buttons or <select> inside Add Passenger modal when present)
    if (pax.meal && nameInput.getAttribute("data-tatkal-meal-idx") !== String(idx)) {
      var mealCode = String(pax.meal || "").toUpperCase();
      var mealSelect = Array.from(modalScope.querySelectorAll("select")).find(function (sel) {
        return isVisible(sel) && /meal|food|catering/i.test(fieldIdentity(sel));
      });
      if (mealSelect) {
        nameInput.setAttribute("data-tatkal-meal-idx", String(idx));
        if (setSelectValue(mealSelect, mealCode, "psgn_meal")) {
          report.filledFields.push("beta_psgn_meal[" + idx + "]");
        }
      } else {
        var mealAliases = MEAL_PILL_MAP[mealCode] || [mealCode.toLowerCase()];
        for (var ma = 0; ma < mealAliases.length; ma++) {
          var mAlias = mealAliases[ma];
          if (!mAlias) continue;
          var matchedMeal = false;
          for (var mi = 0; mi < clickables.length; mi++) {
            var mEl = clickables[mi];
            if (!isVisible(mEl)) continue;
            var mTxt = (mEl.textContent || "").replace(/\s+/g, " ").trim().toLowerCase();
            if (mTxt === mAlias) {
              nameInput.setAttribute("data-tatkal-meal-idx", String(idx));
              mEl.click();
              report.clickedActions.push("beta_psgn_meal:" + mAlias);
              matchedMeal = true;
              break;
            }
          }
          if (matchedMeal) break;
        }
      }
    }

    function readyToAdd() {
      var ageNum = Number(pax.age);
      if (globalScope.__railPassengerFlow !== flow || globalScope.location.href !== flow.href ||
          !nameInput.isConnected || !ageInput || !ageInput.isConnected ||
          !(ageNum >= 1 && ageNum <= 125) ||
          (isUserLockedNode(ageInput) && ageInput === scope.activeElement) ||
          (isUserLockedNode(nameInput) && nameInput === scope.activeElement) ||
          normalized(nameInput.value) !== normalized(pax.name) || Number(ageInput.value) !== ageNum) return false;
      if (Array.from(modalScope.querySelectorAll("input,select")).some(function (el) {
        return isVisible(el) && (identityField(el) || el.type === "date");
      })) return false;
      var current = countrySelect(modalScope);
      if (current) return matchCountry(current, requested, false);
      if (hasCountry) return betaCountryCardMatches(modalScope, requested);
      return true;
    }
    if (!readyToAdd()) {
      report.skippedKeys.push("manual_passenger_verification");
      return true;
    }
    var lastSubmitIdx = nameInput.getAttribute("data-tatkal-submitted-idx");
    if (nameInput.value && ageInput && ageInput.value && lastSubmitIdx !== String(idx)) {
      var submitBtns = modalScope.querySelectorAll("button");
      for (var sb = submitBtns.length - 1; sb >= 0; sb--) {
        var sBtn = submitBtns[sb];
        if (!isVisible(sBtn) || sBtn.disabled) continue;
        var sTxt = (sBtn.textContent || "").replace(/\s+/g, " ").trim().toLowerCase();
        if (/^add\s*passenger$/.test(sTxt)) {
          nameInput.setAttribute("data-tatkal-submitted-idx", String(idx));
          setTimeout(function () {
            if (!globalScope.__tatkalManualPaused && !sBtn.disabled && isVisible(sBtn) &&
                flow.submitted !== idx && (globalScope.__tatkalBetaPaxIndex || 0) === idx && readyToAdd()) {
              flow.submitted = idx;
              flow.previousInput = nameInput;
              globalScope.__tatkalBetaPaxIndex = idx + 1;
              sBtn.click();
              if (idx + 1 < passengers.length) {
                setTimeout(function () {
                  if (!globalScope.__tatkalManualPaused && globalScope.__railPassengerFlow === flow && globalScope.location.href === flow.href) {
                    handleBetaPassengerModal(scope, config, report);
                  }
                }, 780);
              }
            }
          }, 280);
          report.clickedActions.push("beta_submit_passenger[" + idx + "]");
          break;
        }
      }
    }

    return true;
  }

  function isControlSelected(el) {
    if (!el) return false;
    if (el.checked === true) return true;
    if (el.getAttribute("aria-checked") === "true" || el.getAttribute("aria-pressed") === "true" || el.getAttribute("aria-selected") === "true") return true;
    var nestedInput = el.querySelector && el.querySelector('input[type="radio"], input[type="checkbox"]');
    if (nestedInput && nestedInput.checked === true) return true;
    if (el.tagName && el.tagName.toLowerCase() === "label" && el.htmlFor) {
      var target = (el.ownerDocument || document).getElementById(el.htmlFor);
      if (target && target.checked === true) return true;
    }
    return false;
  }

  function applyPassengerExtras(scope, config, report) {
    if (globalScope.__TATKAL_SIMULATOR_MODE__) return;

    var psgnSection = scope.querySelector("app-passenger-input") || scope;
    if (isUserLockedNode(psgnSection)) return;

    // Always keep Travel Insurance UNSELECTED / NO across both <app-passenger-input> and outer BETA "Other preferences"
    var insHandled = false;
    var insScopes = psgnSection === scope ? [scope] : [psgnSection, scope];
    for (var isc = 0; isc < insScopes.length && !insHandled; isc++) {
      var curInsScope = insScopes[isc];
      var insRadios = curInsScope.querySelectorAll('input[type="radio"][name*="travelInsuranceOpted" i]');
      for (var i = 0; i < insRadios.length; i++) {
        var r = insRadios[i];
        if (isUserLockedNode(r)) continue;
        var lbl = r.closest("label");
        var lblText = lbl ? (lbl.textContent || "").toLowerCase() : "";
        if (/\bno\b|don'?t\s*want/i.test(lblText) && !/yes/i.test(lblText)) {
          insHandled = true;
          if (!r.checked && !r.getAttribute("data-rail-ins-done")) {
            r.setAttribute("data-rail-ins-done", "true");
            r.click();
            report.clickedActions.push("travel_insurance_no");
            railTraceOnce("insurance_state", "insurance", "selected_no");
          } else {
            railTraceOnce("insurance_state", "insurance", "already_selected");
          }
          break;
        }
      }

      if (!insHandled) {
        var insBoxes = curInsScope.querySelectorAll('input[type="checkbox"], [role="checkbox"], [role="switch"]');
        var insExclude = /AUTO[\s_-]*UPGRAD|CONFIRM(?:ED)?\s*BERTHS/;
        for (var ib = 0; ib < insBoxes.length; ib++) {
          var box = insBoxes[ib];
          if (isUserLockedNode(box)) continue;
          if (box.closest && box.closest("header, nav, app-header, app-login, [role='dialog']")) continue;
          var matchedIns = checkboxRowMatch(box, /TRAVEL\s*INSURANCE|OPT\s*FOR\s*TRAVEL\s*INSURANCE/, insExclude) ||
            /travel\s*insurance/i.test(fieldIdentity(box));
          if (!matchedIns) continue;
          var boxTarget = checkboxClickTarget(box);
          if (!boxTarget || isUserLockedNode(boxTarget)) continue;
          insHandled = true;
          var checkedNow = detectCheckboxState(box, box);
          if (checkedNow === true) {
            if (setCheckboxValue(box, false)) {
              report.clickedActions.push("travel_insurance_unselected");
              railTraceOnce("insurance_state", "insurance", "unselected");
            }
          } else if (checkedNow === false) {
            railTraceOnce("insurance_state", "insurance", "already_selected");
          }
          break;
        }
      }

      if (!insHandled) {
        var insRow = findCustomPreferenceRow(
          curInsScope,
          /(?:OPT\s+FOR\s+)?TRAVEL\s+INSURANCE/,
          /AUTO[\s_-]*UPGRAD|CONFIRM(?:ED)?\s*BERTHS|\bFARE\b|\bPASSENGER\s*\(/
        );
        if (insRow && !isUserLockedNode(insRow)) {
          insHandled = true;
          var rowState = detectCheckboxState(insRow, findVisualBoxNode(insRow));
          if (rowState === true) {
            if (setCheckboxValue(insRow, false)) {
              report.clickedActions.push("travel_insurance_unselected");
              railTraceOnce("insurance_state", "insurance", "unselected");
            }
          } else if (rowState === false) {
            railTraceOnce("insurance_state", "insurance", "already_selected");
          } else {
            railTraceOnce("insurance_state", "insurance", "ambiguous");
          }
        }
      }

      if (!insHandled) {
        var insBlocks = curInsScope.querySelectorAll("div, section, fieldset");
        for (var s = 0; s < insBlocks.length; s++) {
          var blk = insBlocks[s];
          if (!isVisible(blk)) continue;
          var bTxt = (blk.innerText || blk.textContent || "").replace(/\s+/g, " ").trim();
          if (!bTxt || bTxt.length > 260 || !/travel\s*insurance/i.test(bTxt)) continue;
          if (/\bfare\b|\bpassenger\s*\(/i.test(bTxt)) continue;
          var noOpts = blk.querySelectorAll('button, [role="button"], [role="radio"], label, input[type="radio"]');
          for (var o = 0; o < noOpts.length; o++) {
            var opt = noOpts[o];
            if (isUserLockedNode(opt) || !isVisible(opt)) continue;
            var oTxt = (opt.innerText || opt.textContent || opt.getAttribute("aria-label") || "").replace(/\s+/g, " ").trim().toLowerCase();
            if (/^(no|no,\s*i\s*don'?t\s*want(\s*travel\s*insurance)?)$/.test(oTxt)) {
              if (!isControlSelected(opt) && !opt.getAttribute("data-rail-ins-done")) {
                opt.setAttribute("data-rail-ins-done", "true");
                opt.click();
                report.clickedActions.push("travel_insurance_no");
                railTraceOnce("insurance_state", "insurance", "selected_no");
              } else {
                railTraceOnce("insurance_state", "insurance", "already_selected");
              }
              insHandled = true;
              break;
            }
          }
          if (insHandled) break;
        }
      }
    }

    // Auto-select Payment mode on passenger/booking page (IRCTC eWallet or BHIM/UPI)
    var wantWallet = isWalletPaymentMode(config);
    var paySelected = false;
    var payRadios = psgnSection.querySelectorAll('input[type="radio"][name="paymentType"]');
    for (var p = 0; p < payRadios.length; p++) {
      var pr = payRadios[p];
      if (isUserLockedNode(pr)) continue;
      var pLbl = pr.closest("label");
      var pText = pLbl ? (pLbl.textContent || "").toLowerCase() : "";
      var radioMatches = wantWallet
        ? (/\b(?:irctc\s*)?(?:e[\s-]*wallet|r[\s-]*wallet|rail\s*wallet)\b/.test(pText) ||
            (/\bwallets?\b/.test(pText) && pText.indexOf("bhim") === -1 && pText.indexOf("upi") === -1))
        : (pText.indexOf("bhim") !== -1 || pText.indexOf("upi") !== -1);
      if (radioMatches) {
        paySelected = true;
        if (!pr.checked && !pr.getAttribute("data-rail-upi-done")) {
          pr.setAttribute("data-rail-upi-done", "true");
          pr.click();
          report.clickedActions.push(wantWallet ? "passenger_payment_type_ewallet" : "passenger_payment_type_upi");
          railTraceOnce("upi_state", "upi", "clicked");
        } else {
          railTraceOnce("upi_state", "upi", "already_selected");
        }
        break;
      }
    }

    if (!paySelected) {
      var betaPayNodes = psgnSection.querySelectorAll('input[type="radio"], [role="radio"], button, [role="button"], label, div[tabindex], div.cursor-pointer');
      for (var bp = 0; bp < betaPayNodes.length; bp++) {
        var node = betaPayNodes[bp];
        if (isUserLockedNode(node) || !isVisible(node)) continue;
        if (node.closest && node.closest("[role='dialog'], app-login")) continue;
        var nTxt = "";
        if (node.tagName && node.tagName.toLowerCase() === "input") {
          var wrap = node.closest && node.closest("label, div, li");
          if (wrap && wrap.querySelectorAll('input[type="radio"]').length === 1) {
            nTxt = wrap.innerText || wrap.textContent || "";
          } else {
            nTxt = node.getAttribute("aria-label") || "";
          }
        } else {
          nTxt = node.innerText || node.textContent || node.getAttribute("aria-label") || "";
        }
        nTxt = nTxt.replace(/\s+/g, " ").trim().toLowerCase();
        if (!nTxt || nTxt.length > 140) continue;
        var betaMatches = wantWallet
          ? (/\b(?:pay\s+through\s+)?(?:irctc\s*)?(?:e[\s-]*wallet|r[\s-]*wallet|rail\s*wallet)\b/.test(nTxt) ||
              (/\bwallets?\b/.test(nTxt) && nTxt.indexOf("bhim") === -1 && nTxt.indexOf("upi") === -1))
          : (/^(pay\s+through\s+)?bhim\s*\/?\s*upi$|^upi$/.test(nTxt) || /pay\s+through\s+bhim\s*\/?\s*upi/.test(nTxt));
        if (betaMatches) {
          paySelected = true;
          if (!isControlSelected(node) && !node.getAttribute("data-rail-upi-done")) {
            node.setAttribute("data-rail-upi-done", "true");
            node.click();
            report.clickedActions.push(wantWallet ? "passenger_payment_type_ewallet" : "passenger_payment_type_upi");
            railTraceOnce("upi_state", "upi", "clicked");
          } else {
            railTraceOnce("upi_state", "upi", "already_selected");
          }
          break;
        }
      }
    }

    // Auto-click Calculate Fare / Check Fare after passengers + extras are ready
    var allFareBtns = Array.from(psgnSection.querySelectorAll('button, [role="button"], a')).filter(function (b) {
      if (!isVisible(b) || (b.closest && b.closest("[role='dialog'], app-login, header, nav"))) return false;
      var txt = (b.innerText || b.textContent || "").replace(/\s+/g, " ").trim().toLowerCase();
      return /^(calculate|check)\s+fare$/.test(txt);
    });
    if (!allFareBtns.length) return;

    var passengers = Array.isArray(config.passengers) ? config.passengers : [];
    var pageText = (scope.body || scope).innerText || "";
    var modalInput = queryFirst(scope, 'input[placeholder*="Full Name" i], input[placeholder*="Govt" i]', []);
    if (modalInput && isVisible(modalInput)) {
      railTraceOnce("fare_gate", "fare", "modal_open");
      return;
    }
    if (hasVisibleCaptchaOnPage(scope)) {
      railTraceOnce("fare_gate", "fare", "captcha");
      return;
    }

    var summaryMatch = pageText.match(/\bpassengers\s*\(\s*(\d+)\s*\)/i);
    var paxSatisfied = passengers.length === 0 ||
      (summaryMatch && Number(summaryMatch[1]) >= passengers.length) ||
      (globalScope.__tatkalBetaPaxIndex || 0) >= passengers.length ||
      resolveAllFields(scope, null, "psgn_name").length >= passengers.length;
    if (!paxSatisfied) {
      railTraceOnce("fare_gate", "fare", "pax_incomplete");
      return;
    }

    var enabledFareBtn = allFareBtns.find(function (b) {
      return !b.disabled && b.getAttribute("aria-disabled") !== "true" && !isUserLockedNode(b);
    });
    if (!enabledFareBtn) {
      railTraceOnce("fare_gate", "fare", "disabled");
      return;
    }

    var fareHref = globalScope.location.href;
    var fareKey = [fareHref, globalScope.__railConfigKey || "", summaryMatch ? summaryMatch[1] : passengers.length].join("|");
    if (globalScope.__railFareClickedKey === fareKey) return;
    globalScope.__railFareClickedKey = fareKey;
    railTraceOnce("fare_gate", "fare", "scheduled");
    setTimeout(function () {
      if (!globalScope.__tatkalManualPaused && globalScope.location.href === fareHref &&
          isVisible(enabledFareBtn) && !enabledFareBtn.disabled && enabledFareBtn.getAttribute("aria-disabled") !== "true") {
        globalScope.__railPendingAction = { kind: "fare", href: fareHref, at: Date.now() };
        enabledFareBtn.click();
        report.clickedActions.push("calculate_fare");
        railReportAction("clicked", "calculate_fare");
        railTrace("fare", "clicked");
      }
    }, 220);
  }

  function applyPaymentSelection(scope, config, report) {
    if (globalScope.__TATKAL_SIMULATOR_MODE__) return;
    var wantWallet = isWalletPaymentMode(config);
    var payRoot = scope.querySelector("app-payment-options");

    if (!payRoot && /payment|review/i.test(String((globalScope.location && globalScope.location.pathname) || ""))) {
      payRoot = scope.body || scope;
    }
    if (!payRoot || isUserLockedNode(payRoot)) return;

    var flowKey = [
      (globalScope.location && globalScope.location.href) || "",
      String(config.paymentMode || "UPI").toUpperCase(),
      String(config.upiApp || "BHIM_UPI").toUpperCase()
    ].join("|");
    var payFlow = globalScope.__railPayFlow;
    if (!payFlow || payFlow.key !== flowKey) {
      payFlow = globalScope.__railPayFlow = { key: flowKey, methodDone: false, providerDone: false };
    }

    if (wantWallet) {
      if (!payFlow.methodDone) {
        var cats = Array.from(payRoot.querySelectorAll('.bank-type, [role="tab"], button, [role="button"], div.cursor-pointer, label'));
        var exactWalletCat = cats.find(function (el) {
          if (!isVisible(el) || (el.closest && el.closest("header, nav, app-login"))) return false;
          var t = (el.innerText || el.textContent || "").replace(/\s+/g, " ").trim().toLowerCase();
          return t.length <= 90 && /\b(?:irctc\s*)?(?:e[\s-]*wallet|r[\s-]*wallet|rail\s*wallet)\b/.test(t);
        });
        var genericWalletCat = exactWalletCat || cats.find(function (el) {
          if (!isVisible(el) || (el.closest && el.closest("header, nav, app-login"))) return false;
          var t = (el.innerText || el.textContent || "").replace(/\s+/g, " ").trim().toLowerCase();
          return t.length <= 90 && /\bwallets?\b/.test(t) && t.indexOf("bhim") === -1 && t.indexOf("upi") === -1;
        });
        if (genericWalletCat) {
          payFlow.methodDone = true;
          genericWalletCat.click();
          report.clickedActions.push("payment_method_irctc_ewallet");
        }
      }

      if (!payFlow.providerDone) {
        var walletSubs = Array.from(payRoot.querySelectorAll(".bank-text, button, [role='radio'], [role='button'], label, div.cursor-pointer"));
        var walletPick = walletSubs.find(function (el) {
          if (!isVisible(el) || (el.closest && el.closest("header, nav, app-login"))) return false;
          var t = (el.innerText || el.textContent || "").replace(/\s+/g, " ").trim().toLowerCase();
          return t.length <= 90 && /\b(?:irctc\s*)?(?:e[\s-]*wallet|r[\s-]*wallet|rail\s*wallet)\b/.test(t);
        });
        if (walletPick) {
          payFlow.providerDone = true;
          if (!isControlSelected(walletPick)) walletPick.click();
          report.clickedActions.push("payment_provider:irctc_ewallet");
        }
      }

      var pinVal = String(config.walletPin || "");
      if (pinVal) {
        var pinCandidates = Array.from(payRoot.querySelectorAll('input[type="password"], input[placeholder*="Transaction" i], input[placeholder*="Wallet" i], input[placeholder*="PIN" i], input[formcontrolname*="txn" i], input[name*="password" i]'));
        var pinInput = pinCandidates.find(function (inp) {
          if (!isVisible(inp) || inp.disabled || isUserLockedNode(inp)) return false;
          if (inp.closest && inp.closest("app-login, header, nav")) return false;
          var meta = [inp.placeholder || "", inp.name || "", inp.id || "", inp.getAttribute && inp.getAttribute("formcontrolname") || ""].join(" ");
          return !/\b(otp|captcha|user)\b/i.test(meta);
        });
        if (pinInput && pinInput.value !== pinVal) {
          setNativeInputValue(pinInput, pinVal);
          report.filledFields.push("wallet_txn_pin");
        }
      }
      return;
    }

    if (!payFlow.methodDone) {
      var bankTypes = payRoot.querySelectorAll('.bank-type.ng-star-inserted, .bank-type, [role="tab"], button, [role="button"], div.cursor-pointer, label');
      for (var i = 0; i < bankTypes.length; i++) {
        if (!isVisible(bankTypes[i]) || (bankTypes[i].closest && bankTypes[i].closest("header, nav, app-login"))) continue;
        var btText = (bankTypes[i].innerText || bankTypes[i].textContent || "").replace(/\s+/g, " ").trim().toLowerCase();
        if (btText.length <= 90 && (btText.indexOf("bhim") !== -1 || /\bupi\b/.test(btText))) {
          payFlow.methodDone = true;
          bankTypes[i].click();
          report.clickedActions.push("payment_method_bhim_upi");
          break;
        }
      }
    }

    if (!payFlow.providerDone) {
      var upiKey = String(config.upiApp || "BHIM_UPI").toUpperCase();
      var aliases = UPI_PROVIDER_TEXT_MAP[upiKey] || ["bhim", "upi", "paytm"];
      var providers = payRoot.querySelectorAll('.bank-text, [role="radio"], button, [role="button"], label, div.cursor-pointer');
      for (var a = 0; a < aliases.length; a++) {
        var alias = aliases[a];
        var picked = false;
        for (var p = 0; p < providers.length; p++) {
          if (!isVisible(providers[p]) || (providers[p].closest && providers[p].closest("header, nav, app-login"))) continue;
          var pText = (providers[p].innerText || providers[p].textContent || "").replace(/\s+/g, " ").trim().toLowerCase();
          if (pText.length <= 90 && pText.indexOf(alias) !== -1) {
            payFlow.providerDone = true;
            if (!isControlSelected(providers[p])) providers[p].click();
            report.clickedActions.push("payment_provider:" + alias);
            picked = true;
            break;
          }
        }
        if (picked) break;
      }
    }
  }

  function clickAddPassengerButton(scope, selectors) {
    var direct = resolveField(scope, selectors, "add_psgn_btn");
    if (direct) {
      direct.click();
      return true;
    }
    var candidates = scope.querySelectorAll("a, button, span");
    for (var i = 0; i < candidates.length; i++) {
      var txt = (candidates[i].textContent || "").trim();
      if (/^\+\s*add passenger$/i.test(txt)) {
        var clickable = candidates[i].closest("a, button") || candidates[i];
        clickable.click();
        return true;
      }
    }
    return false;
  }

  function clickAddChildButton(scope, selectors) {
    var direct = resolveField(scope, selectors, "add_child_btn");
    if (direct) {
      direct.click();
      return true;
    }
    var candidates = scope.querySelectorAll("a, button, span");
    for (var i = 0; i < candidates.length; i++) {
      var txt = (candidates[i].textContent || "").trim();
      if (/add\s*(infant|child)/i.test(txt)) {
        var clickable = candidates[i].closest("a, button") || candidates[i];
        clickable.click();
        return true;
      }
    }
    return false;
  }

  function fillPassengers(scope, config, selectors, report) {
    var passengers = Array.isArray(config.passengers) ? config.passengers : [];
    if (passengers.length === 0) return;

    if (handleBetaPassengerModal(scope, config, report)) {
      return;
    }

    var nameNodes = resolveAllFields(scope, selectors, "psgn_name");
    if (nameNodes.length === 0) return;

    var missingRows = passengers.length - nameNodes.length;
    if (missingRows > 0) {
      var clicksRemaining = missingRows;
      var stepAddRow = function () {
        if (globalScope.__tatkalManualPaused) return;
        if (clicksRemaining > 0 && clickAddPassengerButton(scope, selectors)) {
          report.clickedActions.push("add_psgn_btn");
          clicksRemaining--;
          setTimeout(stepAddRow, 160);
        } else {
          applyPassengerValues(scope, passengers, selectors, report);
        }
      };
      stepAddRow();
      return;
    }

    applyPassengerValues(scope, passengers, selectors, report);
  }

  function applyPassengerValues(scope, passengers, selectors, report) {
    var nameNodes = resolveAllFields(scope, selectors, "psgn_name");
    var ageNodes = resolveAllFields(scope, selectors, "psgn_age");
    var genderNodes = resolveAllFields(scope, selectors, "psgn_gender");
    var berthNodes = resolveAllFields(scope, selectors, "psgn_berth");
    var mealNodes = resolveAllFields(scope, selectors, "psgn_meal");
    var natNodes = resolveAllFields(scope, selectors, "psgn_nationality");

    for (var i = 0; i < passengers.length; i++) {
      var psgn = passengers[i] || {};
      if (nameNodes[i] && psgn.name && setInputValue(nameNodes[i], psgn.name, "psgn_name")) {
        report.filledFields.push("psgn_name[" + i + "]");
      }
      if (ageNodes[i] && psgn.age !== undefined && Number(psgn.age) >= 1 && Number(psgn.age) <= 125 &&
          setInputValue(ageNodes[i], psgn.age, "psgn_age")) {
        report.filledFields.push("psgn_age[" + i + "]");
      }
      if (genderNodes[i] && psgn.gender && setInputValue(genderNodes[i], psgn.gender, "psgn_gender")) {
        report.filledFields.push("psgn_gender[" + i + "]");
      }
      if (berthNodes[i] && psgn.berth && setInputValue(berthNodes[i], psgn.berth, "psgn_berth")) {
        report.filledFields.push("psgn_berth[" + i + "]");
      }
      if (mealNodes[i] && psgn.meal && setInputValue(mealNodes[i], psgn.meal, "psgn_meal")) {
        report.filledFields.push("psgn_meal[" + i + "]");
      }
      if (natNodes[i] && psgn.nationality && setInputValue(natNodes[i], psgn.nationality, "psgn_nationality")) {
        report.filledFields.push("psgn_nationality[" + i + "]");
      }
    }
  }

  function fillChildren(scope, config, selectors, report) {
    var children = Array.isArray(config.children) ? config.children : [];
    if (children.length === 0) return;

    var childNameNodes = resolveAllFields(scope, selectors, "child_name");
    if (!globalScope.__TATKAL_SIMULATOR_MODE__) {
      // Wait for adult passenger modal/list before adding infants on BETA
      var passengers = Array.isArray(config.passengers) ? config.passengers : [];
      var activeModalName = queryFirst(scope, 'input[placeholder*="Full Name" i], input[placeholder*="Govt" i]', []);
      if (activeModalName && isVisible(activeModalName)) return;
      if (passengers.length > 0 && (globalScope.__tatkalBetaPaxIndex || 0) < passengers.length &&
          !scope.querySelector("app-passenger input[formcontrolname='passengerName']")) {
        var pText = (scope.body || scope).innerText || "";
        var paxSum = pText.match(/\bpassengers\s*\(\s*(\d+)\s*\)/i);
        if (!paxSum || Number(paxSum[1]) < passengers.length) return;
      }

      // BETA Infant modal fallback if no classic app-infant inputs exist
      if (childNameNodes.length === 0 && !scope.querySelector("app-infant")) {
        var cIdx = globalScope.__tatkalBetaChildIndex || 0;
        if (cIdx >= children.length) return;
        var curChild = children[cIdx] || {};
        if (!normalized(curChild.name)) return;
        var betaChildInput = queryFirst(scope, 'input[placeholder*="Infant" i], input[placeholder*="Child" i]', []);
        if (!betaChildInput || !isVisible(betaChildInput)) {
          var cBtns = scope.querySelectorAll("button, a, div[role='button']");
          for (var cb = 0; cb < cBtns.length; cb++) {
            var cBtn = cBtns[cb];
            if (!isVisible(cBtn) || cBtn.disabled) continue;
            var cTxt = (cBtn.textContent || "").replace(/\s+/g, " ").trim().toLowerCase();
            if (/^(\+\s*)?add\s*(infant|child)$/.test(cTxt)) {
              var lastTs = Number(cBtn.getAttribute("data-tatkal-child-open-ts") || "0");
              if (Date.now() - lastTs > 1800) {
                cBtn.setAttribute("data-tatkal-child-open-ts", String(Date.now()));
                cBtn.click();
                report.clickedActions.push("beta_open_add_child_modal");
              }
              return;
            }
          }
          return;
        }
        var cRoot = (betaChildInput.closest && betaChildInput.closest("[role='dialog'], .cdk-overlay-pane, .modal, [class*='sheet'], form")) || scope;
        if (!isUserLockedNode(betaChildInput) && betaChildInput.value !== curChild.name) {
          setNativeInputValue(betaChildInput, String(curChild.name));
          report.filledFields.push("beta_child_name[" + cIdx + "]");
        }
        var cAgeEl = cRoot.querySelector('select[formcontrolname*="age" i], select[aria-label*="age" i], input[placeholder*="Age" i]');
        if (cAgeEl && isVisible(cAgeEl) && curChild.age !== undefined) {
          setInputValue(cAgeEl, String(curChild.age), "child_age");
        }
        var cClickables = cRoot.querySelectorAll("button, [role='button'], label, span");
        if (betaChildInput.getAttribute("data-tatkal-cgender-idx") !== String(cIdx)) {
          var cGenderAliases = GENDER_PILL_MAP[String(curChild.gender || "M").toUpperCase()] || ["male"];
          for (var cg = 0; cg < cClickables.length; cg++) {
            var cgEl = cClickables[cg];
            if (!isVisible(cgEl)) continue;
            var cgTxt = (cgEl.textContent || "").replace(/[^\w\s]/g, "").replace(/\s+/g, " ").trim().toLowerCase();
            if (cGenderAliases.indexOf(cgTxt) !== -1) {
              betaChildInput.setAttribute("data-tatkal-cgender-idx", String(cIdx));
              cgEl.click();
              break;
            }
          }
        }
        if (normalized(betaChildInput.value) === normalized(curChild.name) &&
            betaChildInput.getAttribute("data-tatkal-csub-idx") !== String(cIdx)) {
          var cSubBtns = cRoot.querySelectorAll("button");
          for (var cs = cSubBtns.length - 1; cs >= 0; cs--) {
            var csBtn = cSubBtns[cs];
            if (!isVisible(csBtn) || csBtn.disabled) continue;
            var csTxt = (csBtn.textContent || "").replace(/\s+/g, " ").trim().toLowerCase();
            if (/^add\s*(infant|child)$|^save$/i.test(csTxt)) {
              betaChildInput.setAttribute("data-tatkal-csub-idx", String(cIdx));
              globalScope.__tatkalBetaChildIndex = cIdx + 1;
              setTimeout(function () {
                if (!globalScope.__tatkalManualPaused && !csBtn.disabled && isVisible(csBtn)) {
                  csBtn.click();
                }
              }, 240);
              report.clickedActions.push("beta_submit_child[" + cIdx + "]");
              break;
            }
          }
        }
        return;
      }
    }

    var missingRows = children.length - childNameNodes.length;

    if (missingRows > 0) {
      var remaining = missingRows;
      var stepChild = function () {
        if (globalScope.__tatkalManualPaused) return;
        if (remaining > 0 && clickAddChildButton(scope, selectors)) {
          report.clickedActions.push("add_child_btn");
          remaining--;
          setTimeout(stepChild, 160);
        } else {
          applyChildValues(scope, children, selectors, report);
        }
      };
      stepChild();
      return;
    }

    if (childNameNodes.length > 0) {
      applyChildValues(scope, children, selectors, report);
    }
  }

  function applyChildValues(scope, children, selectors, report) {
    var nameNodes = resolveAllFields(scope, selectors, "child_name");
    var ageNodes = resolveAllFields(scope, selectors, "child_age");
    var genderNodes = resolveAllFields(scope, selectors, "child_gender");

    for (var i = 0; i < children.length; i++) {
      var child = children[i] || {};
      if (nameNodes[i] && child.name && setInputValue(nameNodes[i], child.name, "child_name")) {
        report.filledFields.push("child_name[" + i + "]");
      }
      if (ageNodes[i] && child.age !== undefined && setInputValue(ageNodes[i], child.age, "child_age")) {
        report.filledFields.push("child_age[" + i + "]");
      }
      if (genderNodes[i] && child.gender && setInputValue(genderNodes[i], child.gender, "child_gender")) {
        report.filledFields.push("child_gender[" + i + "]");
      }
    }
  }

  function formatDateForInput(rawDate, dateNode) {
    if (!rawDate) return rawDate;
    var trimmed = String(rawDate).trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;

    var innerDateInput =
      dateNode && dateNode.tagName && dateNode.tagName.toLowerCase().indexOf("p-") === 0
        ? dateNode.querySelector("input")
        : dateNode;
    if (!innerDateInput) return trimmed;

    var type = (innerDateInput.getAttribute("type") || "").toLowerCase();
    if (type === "date") return trimmed;

    var ph = (innerDateInput.getAttribute("placeholder") || "").toLowerCase();
    var parts = trimmed.split("-");
    if (ph.indexOf("-") !== -1) {
      return parts[2] + "-" + parts[1] + "-" + parts[0];
    }
    return parts[2] + "/" + parts[1] + "/" + parts[0];
  }

  function applyBetaBoardingStation(scope, config, selectors, report) {
    if (!config || !config.boardingStation || globalScope.__TATKAL_SIMULATOR_MODE__) return false;
    var path = String((globalScope.location && globalScope.location.pathname) || "");
    if (betaPage("train-search") || betaPage("train-list") || /payment/i.test(path)) return false;

    var targetCode = extractStationCode(config.boardingStation);
    var srcCode = extractStationCode(config.srcStation);
    if (!targetCode || (srcCode && targetCode === srcCode)) return false;
    if (globalScope.__railBoardingSelected === targetCode) return false;

    var doc = scope.ownerDocument || scope || document;
    var codeRegex = new RegExp("(^|[\\s(\\-–,])" + targetCode + "($|[\\s)\\-–,])", "i");
    var cityUpper = String(config.boardingStation || "")
      .split("-")[0]
      .replace(/\(.*\)/, "")
      .trim()
      .toUpperCase();

    function pickOptionInBoardingOverlay(dialog) {
      if (!dialog) return false;
      var items = Array.from(dialog.querySelectorAll(
        '[role="option"], [role="radio"], li, button, a, label, div[tabindex], div.cursor-pointer, div[class*="cursor"], div'
      ));
      var bestItem = null;
      var bestScore = -1;
      var bestArea = 999999999;

      for (var i = 0; i < items.length; i++) {
        var item = items[i];
        if (!isVisible(item)) continue;
        if (item.closest && item.closest("header, nav, app-header")) continue;
        if (item.querySelector && item.querySelector('input[type="text"], input[type="search"], input:not([type="radio"]):not([type="checkbox"])')) {
          continue;
        }
        var rect = item.getBoundingClientRect ? item.getBoundingClientRect() : null;
        if (rect && rect.width > 0 && rect.height > 0 && (rect.height < 22 || rect.height > 150 || rect.width < 80)) {
          continue;
        }

        var rawTxt = (item.innerText || item.textContent || "").replace(/\s+/g, " ").trim();
        var txt = rawTxt.toUpperCase();
        if (!txt || txt.length < 3 || txt.length > 170) continue;
        if (/^(CLOSE|CANCEL|CLEAR|BACK|OK|DONE|APPLY|CONFIRM|SAVE|CHANGE|SEARCH|SELECT BOARDING(?: STATION)?|CHANGE BOARDING(?: STATION)?)$/.test(txt)) {
          continue;
        }

        var hasCode = codeRegex.test(txt);
        var hasCity = cityUpper.length >= 4 && txt.indexOf(cityUpper) !== -1;
        if (!hasCode && !hasCity) continue;

        var score = (hasCode ? 12 : 0) + (hasCity ? 5 : 0);
        var tag = item.tagName ? item.tagName.toUpperCase() : "";
        var role = item.getAttribute ? (item.getAttribute("role") || "").toLowerCase() : "";
        if (role === "radio" || role === "option") score += 4;
        if (item.querySelector && item.querySelector('input[type="radio"]')) score += 4;
        if (/^(LI|BUTTON|LABEL|A)$/.test(tag)) score += 2;
        if (/\b\d{1,2}:\d{2}\b/.test(txt)) score += 2;
        var area = rect && rect.width > 0 && rect.height > 0 ? rect.width * rect.height : txt.length * 10;

        if (score > bestScore || (score === bestScore && area < bestArea)) {
          bestScore = score;
          bestArea = area;
          bestItem = item;
        }
      }

      if (!bestItem) return false;
      var radio = bestItem.querySelector ? bestItem.querySelector('input[type="radio"]') : null;
      if (radio && typeof radio.click === "function") radio.click();
      if (typeof bestItem.click === "function") bestItem.click();

      globalScope.__railBoardingSelected = targetCode;
      if (report && report.clickedActions) report.clickedActions.push("beta_boarding:" + targetCode);
      railStep("Boarding: " + targetCode);

      var confirmBtns = Array.from(dialog.querySelectorAll("button, [role='button'], input[type='button'], input[type='submit']"));
      for (var b = 0; b < confirmBtns.length; b++) {
        var btn = confirmBtns[b];
        if (!isVisible(btn) || btn.disabled) continue;
        var bTxt = (btn.innerText || btn.textContent || btn.value || "").replace(/\s+/g, " ").trim().toLowerCase();
        if (/^(confirm|apply|save|done|ok|update|submit|proceed)$/.test(bTxt)) {
          setTimeout(function () {
            if (!globalScope.__tatkalManualPaused && isVisible(btn) && !btn.disabled) {
              btn.click();
            }
          }, 180);
          break;
        }
      }
      return true;
    }

    // Phase A: If a Boarding Station modal/sheet/dialog is already open, pick target stop directly.
    var overlays = Array.from(doc.querySelectorAll('[role="dialog"], .cdk-overlay-pane, .p-dialog, .p-overlaypanel, [class*="sheet" i], [class*="drawer" i], [class*="modal" i]'));
    for (var o = overlays.length - 1; o >= 0; o--) {
      var overlay = overlays[o];
      if (!isVisible(overlay)) continue;
      if (overlay.querySelector && overlay.querySelector('input[type="password"]')) continue;
      var ovText = (overlay.innerText || overlay.textContent || "").replace(/\s+/g, " ").trim();
      if (!ovText || /captcha|sign\s*in|forgot\s*password/i.test(ovText)) continue;
      var looksLikeBoarding = /boarding\s*(?:station|point|stop)|change\s*boarding|select\s*boarding/i.test(ovText) ||
        (codeRegex.test(ovText.toUpperCase()) && /\b[A-Z]{2,5}\b/.test(ovText) && (srcCode ? new RegExp("\\b" + srcCode + "\\b").test(ovText.toUpperCase()) : true));
      if (!looksLikeBoarding) continue;

      var searchInp = overlay.querySelector && overlay.querySelector('input[type="search"], input[placeholder*="search" i], input[placeholder*="station" i], input[type="text"], input:not([type])');
      if (searchInp && isVisible(searchInp)) {
        var stType = (searchInp.getAttribute && searchInp.getAttribute("type") || "").toLowerCase();
        if (stType !== "radio" && stType !== "checkbox" && stType !== "hidden" &&
            searchInp.getAttribute && searchInp.getAttribute("data-tatkal-boarding-q") !== targetCode) {
          searchInp.setAttribute("data-tatkal-boarding-q", targetCode);
          setNativeInputValue(searchInp, targetCode);
          setTimeout(function () {
            if (!globalScope.__tatkalManualPaused && globalScope.__railBoardingSelected !== targetCode) {
              pickOptionInBoardingOverlay(overlay);
            }
          }, 360);
          return true;
        }
      }
      if (pickOptionInBoardingOverlay(overlay)) {
        return true;
      }
    }

    // Phase B1: Classic <select> or direct mapped input if visible.
    var mappedNode = resolveField(scope, selectors, "boarding_station");
    if (mappedNode && isVisible(mappedNode)) {
      var mappedTag = mappedNode.tagName ? mappedNode.tagName.toLowerCase() : "";
      if (mappedTag === "select") {
        if (setSelectValue(mappedNode, targetCode, "boarding_station")) {
          globalScope.__railBoardingSelected = targetCode;
          if (report && report.filledFields) report.filledFields.push("boarding_station");
          railStep("Boarding: " + targetCode);
          return true;
        }
        return false;
      }
    }

    // Check if the page already shows targetCode on the boarding card/row.
    var existingCards = Array.from(scope.querySelectorAll("div, section, p, span, button"));
    for (var c = 0; c < existingCards.length; c++) {
      var card = existingCards[c];
      if (!isVisible(card)) continue;
      if (card.closest && card.closest("header, nav, app-header, [role='dialog'], .cdk-overlay-pane")) continue;
      var cardTxt = (card.innerText || card.textContent || "").replace(/\s+/g, " ").trim();
      if (!cardTxt || cardTxt.length > 150) continue;
      if (/\bboarding\b/i.test(cardTxt) && !/\bfrom\b.*\bto\b/i.test(cardTxt) && codeRegex.test(cardTxt.toUpperCase())) {
        globalScope.__railBoardingSelected = targetCode;
        return false;
      }
    }

    // Phase B2: Open BETA "Change Boarding" / "Boarding Station" button or card once.
    if (globalScope.__railBoardingOpenAt && Date.now() - globalScope.__railBoardingOpenAt < 3500) {
      return false;
    }

    var triggerBtn = null;
    var triggerScore = -1;
    var clickables = Array.from(scope.querySelectorAll("button, a, [role='button'], [tabindex], div.cursor-pointer"));
    for (var k = 0; k < clickables.length; k++) {
      var cb = clickables[k];
      if (!isVisible(cb) || cb.disabled || isUserLockedNode(cb)) continue;
      if (cb.closest && cb.closest("header, nav, app-header, [role='dialog'], .cdk-overlay-pane")) continue;
      var cbTxt = (cb.innerText || cb.textContent || "").replace(/\s+/g, " ").trim();
      if (!cbTxt || cbTxt.length > 80) continue;
      var sc = 0;
      if (/^(?:change|edit|modify|select)?\s*boarding(?:\s*(?:station|point|stop))?$/i.test(cbTxt)) {
        sc = 10;
      } else if (/^change$/i.test(cbTxt)) {
        var parTxt = (cb.parentElement && (cb.parentElement.innerText || cb.parentElement.textContent) || "").replace(/\s+/g, " ").trim();
        if (parTxt.length <= 180 && /\bboarding\b/i.test(parTxt) && !/\bfrom\b.*\bto\b/i.test(parTxt)) {
          sc = 9;
        }
      } else if (/boarding\s*(?:station|point)/i.test(cbTxt) && !/\bfrom\b.*\bto\b/i.test(cbTxt)) {
        sc = 6;
      }
      if (sc > triggerScore) {
        triggerScore = sc;
        triggerBtn = cb;
      }
    }
    if (!triggerBtn) {
      triggerBtn = findBetaFieldCard(scope, /^(?:change\s+)?boarding\b/i, /\b(from|to)\b/i, []);
    }
    if (!triggerBtn || typeof triggerBtn.click !== "function") return false;

    globalScope.__railBoardingOpenAt = Date.now();
    triggerBtn.click();
    if (report && report.clickedActions) report.clickedActions.push("open_boarding_popup");

    var attemptPick = function () {
      if (globalScope.__tatkalManualPaused || globalScope.__railBoardingSelected === targetCode) return;
      applyBetaBoardingStation(scope, config, selectors, report);
    };
    setTimeout(attemptPick, 320);
    setTimeout(attemptPick, 720);
    return true;
  }

  function detectAndReportConfirmedBooking(scope, config) {
    if (globalScope.__TATKAL_SIMULATOR_MODE__ || betaPage("train-search") || betaPage("train-list")) return false;
    var path = String((globalScope.location && globalScope.location.pathname) || "");
    var bodyText = ((scope.body && (scope.body.innerText || scope.body.textContent)) || "").replace(/\s+/g, " ").trim();
    if (!bodyText) return false;

    var hasConfirmBanner = /\b(?:ticket\s+booked\s+successfully|booking\s+confirmed|congratulations!?\s+you\s+have\s+successfully\s+booked|electronic\s+reservation\s+slip|e-?ticket\s+booked|your\s+ticket\s+is\s+booked)\b/i.test(bodyText) ||
      (/confirmation|booking-success|ticket-details|ers|booked/i.test(path) && /\bpnr\b/i.test(bodyText) &&
        !/\b(?:book\s+ticket|passenger\s+details|make\s+payment|pay\s*&?\s*book)\b/i.test(bodyText));
    if (!hasConfirmBanner) return false;

    var pnrMatch = bodyText.match(/\bPNR(?:\s*(?:NO\.?|NUMBER|:|#))?\s*[:\-]?\s*(\d{10})\b/i);
    var pnr = pnrMatch && pnrMatch[1];
    if (!pnr || globalScope.__railCapturedPnr === pnr) return false;

    globalScope.__railCapturedPnr = pnr;
    railStep("Booked! PNR " + pnr);
    try {
      if (globalScope.AndroidBridge && typeof globalScope.AndroidBridge.onBookingConfirmed === "function") {
        globalScope.AndroidBridge.onBookingConfirmed(JSON.stringify({
          pnr: pnr,
          trainNumber: (config && config.trainNumber) || "",
          from: extractStationCode(config && config.srcStation),
          to: extractStationCode(config && config.dstStation),
          travelClass: (config && config.travelClass) || "",
          journeyDate: (config && config.journeyDate) || "",
          url: (globalScope.location && globalScope.location.href) || ""
        }));
      }
    } catch (_err) {}
    return true;
  }

  function runAutoFill(userConfigInput, savedSelectorsInput, rootScope) {
    railTrace("run","start");
    try {
      return runAutoFillBody(userConfigInput, savedSelectorsInput, rootScope);
    } catch (error) {
      railTrace("run","exception",error);
      throw error;
    }
  }

  function runAutoFillBody(userConfigInput, savedSelectorsInput, rootScope) {
    var config = parseJsonInput(userConfigInput);
    var selectors = parseJsonInput(savedSelectorsInput);
    var scope = rootScope || document;

    globalScope.__tatkalLastConfig = config;
    globalScope.__tatkalLastSelectors = selectors;

    if (!globalScope.__TATKAL_SIMULATOR_MODE__) {
      ensureSpaObserver(scope);
      var key = journeyKey(config);
      if (globalScope.__tatkalLastHref !== globalScope.location.href || globalScope.__railConfigKey !== key) {
        clearJourneyWait();
        railTrace("run",globalScope.__tatkalLastHref !== globalScope.location.href ? "navigation" : "profile_change");
        clearManualResume();
        globalScope.__railManualFields = null;
        globalScope.__railManualBook = false;
        globalScope.__railManualAvailability = false;
        globalScope.__railDifferentTrain = false;
        globalScope.__railManualClass = "";
        globalScope.__tatkalLastStationTouchAt = 0;
        globalScope.__railConfigKey = key;
        globalScope.__railPendingSearch = null;
        cancelPendingStationQueue();
        globalScope.__railJourney = null;
        globalScope.__railAvailability = null;
        globalScope.__railAvailChecked = {};
        globalScope.__railChipClicked = {};
        globalScope.__railPrimaryFailedKey = null;
        globalScope.__railClass = null;
        globalScope.__railClassChip = null;
        globalScope.__tatkalOnLoadSearchedUrl = null;
        globalScope.__tatkalLastHref = globalScope.location.href;
        globalScope.__tatkalBetaPaxIndex = 0;
        globalScope.__tatkalBetaChildIndex = 0;
        globalScope.__railPassengerFlow = null;
        globalScope.__railPayFlow = null;
        globalScope.__railFareClickedKey = null;
        globalScope.__railPendingAction = null;
        globalScope.__railRetryState = null;
        clearTimeout(globalScope.__railRetryTimer);
        globalScope.__railLastTraces = null;
        globalScope.__railLastReportSig = null;
        globalScope.__railCaptchaAlertSig = null;
        globalScope.__railBoardingSelected = "";
        globalScope.__railBoardingOpenAt = 0;
        if (scope && scope.body && scope.body.removeAttribute) {
          scope.body.removeAttribute("data-tatkal-pay-method");
          scope.body.removeAttribute("data-tatkal-pay-provider");
        }
        if (betaPage("train-search")) {
          globalScope.__railCapturedPnr = "";
          globalScope.__tatkalScheduledFired = false;
        }
      }
    }

    if (globalScope.__tatkalManualPaused) {
      railTrace("run","paused");
      railStep("Manual Mode");
      return {
        filledFields: [],
        clickedActions: [],
        skippedKeys: ["paused_manual"]
      };
    }

    var report = {
      filledFields: [],
      clickedActions: [],
      skippedKeys: []
    };

    railTrace("popups","start");
    dismissIrctcPopups(scope, report);
    if (handleTatkalErrorRecovery(scope, config, selectors, report)) {
      railStep("Retrying Server Error");
      flushReportToDiagnostics(report);
      return report;
    }
    railTrace("login","check");
    handleBetaLogin(scope, config, selectors, report);
    railTrace("login",globalScope.__tatkalIsLoggedIn ? "detected" : "unconfirmed");
    var journeyPage = betaPage("train-search");
    var dialogVisible = journeyPage && loginOverlay(scope);
    if (journeyPage && (dialogVisible || report.clickedActions.some(function (action) {
      return /login|profile/.test(action);
    }))) {
      railTrace("login",dialogVisible ? "dialog" : "action");
      if (dialogVisible && !notifyVisibleCaptcha(scope, "Login")) {
        railStep("Logging in...");
      }
      cancelPendingStationQueue();
      globalScope.__railJourney = null;
      resumeAfterDialog(scope);
      flushReportToDiagnostics(report);
      return report;
    }
    railTrace("run",journeyPage ? "journey" : "other_page");
    if (journeyPage) {
      clearJourneyWait();
      railStep("Filling Journey");
    } else if (betaPage("train-list")) {
      railStep("Train List (" + (config.travelClass || "Class") + ")");
    } else if (/payment/i.test(String((globalScope.location && globalScope.location.pathname) || ""))) {
      railStep(isWalletPaymentMode(config) ? "eWallet Payment" : "UPI Payment");
    } else if (scope.querySelector('input[placeholder*="Full Name" i], app-passenger')) {
      railStep("Filling Passengers");
    }

    var classicSearch = globalScope.__TATKAL_SIMULATOR_MODE__ ||
      /^\/nget\/train-search\/?$/i.test(globalScope.location.pathname);
    var dateNode = classicSearch ? resolveField(scope, selectors, "journey_date") : null;
    if (dateNode && identityField(dateNode)) dateNode = null;
    var formattedJourneyDate = formatDateForInput(config.journeyDate, dateNode);

    var scalarMappings = [
      { key: "security_ans", value: config.securityAnswer },
      { key: "journey_date", value: formattedJourneyDate },
      { key: "train_no", value: config.trainNumber },
      { key: "quota_select", value: config.quota },
      { key: "class_select", value: config.travelClass },
      { key: "gst_number", value: config.gstin },
      { key: "payment_method", value: config.upiApp || config.paymentMode },
      { key: "upi_vpa", value: config.upiVpa }
    ];

    if (globalScope.__TATKAL_SIMULATOR_MODE__) {
      scalarMappings.unshift(
        { key: "login_user", value: config.loginManually ? "" : config.username },
        { key: "login_pass", value: config.loginManually ? "" : config.password }
      );
    }

    for (var i = 0; i < scalarMappings.length; i++) {
      var item = scalarMappings[i];
      if (item.key === "journey_date" && !classicSearch) continue;
      if (journeyPage && item.key === "quota_select" && globalScope.__railManualFields && globalScope.__railManualFields.quota) continue;
      if (item.value === undefined || item.value === null || item.value === "") {
        report.skippedKeys.push(item.key);
        continue;
      }

      var node = item.key === "journey_date" ? dateNode : resolveField(scope, selectors, item.key);
      if (node && setInputValue(node, item.value, item.key)) {
        report.filledFields.push(item.key);
      } else {
        if (item.key === "quota_select") {
          var quotaCard = findBetaFieldCard(scope, /^quota\b/i, /from|to|date|concession/i, []);
          if (quotaCard && setPrimeDropdownValue(quotaCard, String(item.value), "quota_select")) {
            report.filledFields.push("quota_select");
            continue;
          }
        }
        report.skippedKeys.push(item.key);
      }
    }

    railTrace("fields","done");
    var boardingBusy = false;
    if (journeyPage) fillJourney(scope, config, selectors, report);
    else if (classicSearch) fillStationsSequentially(scope, config, selectors, report);
    else if (config.boardingStation && !betaPage("train-list")) {
      if (applyBetaBoardingStation(scope, config, selectors, report)) {
        boardingBusy = true;
      } else if (/^\/nget\b/i.test(String((globalScope.location && globalScope.location.pathname) || ""))) {
        fillStationsSequentially(scope, Object.assign({}, config, { srcStation: "", dstStation: "", journeyDate: "" }), selectors, report);
      }
    }

    var upgradeNode = preferenceControl(scope, selectors, "auto_upgrade_chk",
      /\b(?:CONSIDER\s+FOR\s+)?AUTO[\s_-]*UPGRAD(?:ATION|E)\b/,
      /TRAVEL\s*INSURANCE|TERMS\s*&?\s*CONDITIONS|CONFIRM(?:ED)?\s*BERTHS/);
    var wantAutoUpgrade = config.autoUpgrade !== false;
    if (upgradeNode) {
      if (setCheckboxValue(upgradeNode, wantAutoUpgrade)) {
        report.filledFields.push("auto_upgrade_chk");
      }
    }

    var confirmNode = preferenceControl(scope, selectors, "confirm_berth_chk",
      /\b(?:BOOK\s+ONLY\s+IF\s+CONFIRM(?:ED)?\s+BERTHS(?:\s+ARE\s+ALLOTTED)?|CONFIRMBERTHS|BOOKONLYIFCONFIRM)\b/,
      /TRAVEL\s*INSURANCE|TERMS\s*&?\s*CONDITIONS|AUTO[\s_-]*UPGRAD/);
    if (confirmNode && typeof config.bookOnlyConfirm === "boolean") {
      if (setCheckboxValue(confirmNode, config.bookOnlyConfirm)) {
        report.filledFields.push("confirm_berth_chk");
      }
    }

    railTrace("passengers","start");
    if (!boardingBusy) {
      fillPassengers(scope, config, selectors, report);
      fillChildren(scope, config, selectors, report);
      applyPassengerExtras(scope, config, report);
    }
    autoSelectTrainAndClass(scope, config, report);
    applyPaymentSelection(scope, config, report);
    detectAndReportConfirmedBooking(scope, config);

    if (!journeyPage && !betaPage("train-list")) {
      notifyVisibleCaptcha(scope, "Review");
    }

    if (!journeyPage && !globalScope.__tatkalStationQueueRunning) {
      maybeTriggerOnLoadSearch(scope, config, selectors);
    }

    flushReportToDiagnostics(report);
    railTrace("run","done");
    return report;
  }

  function triggerAvailabilityClick(savedSelectorsInput, rootScope) {
    globalScope.__tatkalScheduledFired = true;
    var selectors = parseJsonInput(savedSelectorsInput);
    var scope = rootScope || document;
    if (betaPage("train-list")) {
      globalScope.__railAvailChecked = {};
      globalScope.__railChipClicked = {};
      globalScope.__railPrimaryFailedKey = null;
      globalScope.__railAvailability = null;
      globalScope.__railClass = null;
      globalScope.__railClassChip = null;
      if (globalScope.__tatkalLastConfig) {
        selectListedClass(scope, globalScope.__tatkalLastConfig, { filledFields: [], clickedActions: [], skippedKeys: [] });
        return true;
      }
    }
    if (betaPage("train-search")) {
      if (!globalScope.__tatkalLastConfig ||
          !areBetaSearchFieldsReady(scope, globalScope.__tatkalLastConfig, true)) return false;
      cancelPendingStationQueue();
    }
    var buttons = scope.querySelectorAll("button, input[type='submit'], input[type='button'], a[role='button']");
    for (var i = 0; i < buttons.length; i++) {
      var b = buttons[i];
      if (!isVisible(b) || b.disabled) continue;
      if (b.closest && b.closest("header, nav, app-header, app-login, [role='dialog'], .cdk-overlay-pane")) continue;
      var text = (b.textContent || b.value || "").replace(/\s+/g, " ").trim().toLowerCase();
      if (/search\s*trains|get\s*availability|find\s*trains|check\s*availability|^search$/.test(text)) {
        b.click();
        return true;
      }
    }
    var btn = resolveField(scope, selectors, "search_trains_btn");
    if (btn && typeof btn.click === "function" && isVisible(btn)) {
      btn.click();
      return true;
    }
    return false;
  }

  function clearManualResume() {
    clearTimeout(globalScope.__railManualTimer);
    globalScope.__railManualTimer = null;
  }

  // A manual edit cancels pending work immediately. Resume only after the field
  // is committed, even when the UI changes only a value and not the DOM tree.
  function scheduleManualResume(scope) {
    clearManualResume();
    if (globalScope.__tatkalManualPaused || !globalScope.__tatkalLastConfig) return;
    var href = globalScope.location.href;
    var key = globalScope.__railConfigKey;
    var attempts = 0;
    function resume() {
      globalScope.__railManualTimer = null;
      if (globalScope.__tatkalManualPaused || href !== globalScope.location.href ||
          key !== globalScope.__railConfigKey || !globalScope.__tatkalLastConfig) return;
      var active = scope.activeElement;
      var editing = active && active.matches && active.matches('input:not([type=checkbox]):not([type=radio]),textarea,[contenteditable=true]') &&
        isVisible(active) && isUserLockedNode(active);
      var popup = betaPage("train-search") && Array.from(scope.querySelectorAll(
        '[role=listbox], [role=grid], .p-autocomplete-panel, .p-datepicker'
      )).some(isVisible);
      if (editing || popup || wasStationOverlayRecentlyTouched()) {
        if (++attempts < 16) globalScope.__railManualTimer = setTimeout(resume, 250);
        return;
      }
      railTrace("queue","resume");
      runAutoFill(globalScope.__tatkalLastConfig, globalScope.__tatkalLastSelectors, scope);
    }
    globalScope.__railManualTimer = setTimeout(resume, 400);
  }

  function manualJourneyField(node) {
    for (var el = node, i = 0; el && i < 6; el = el.parentElement, i++) {
      var text = (el.innerText || "").trim();
      var match = text.length < 130 && text.match(/^(from|to|date|quota)\b/i);
      if (match) return match[1].toLowerCase();
    }
    return "";
  }

  function deferJourney(scope, field) {
    var edits = globalScope.__railManualFields || (globalScope.__railManualFields = {});
    if (field) {
      edits[field] = true;
      // A correction after a rejected search may submit once again.
      if (hasInvalidStationAlert(scope,"src_station") || hasInvalidStationAlert(scope,"dst_station")) {
        globalScope.__tatkalOnLoadSearchedUrl = null;
      }
    }
    globalScope.__tatkalLastStationTouchAt = Date.now();
    globalScope.__railPendingSearch = null;
    cancelPendingStationQueue();
    clearJourneyWait();
    // Allow downstream steps their own retries, never re-open a field the
    // user is working on or restart an exhausted earlier step.
    var state = globalScope.__railJourney;
    if (state && field) {
      state.stable = 0;
      if (field === "from") state.tries[1] = 0;
      if (field === "from" || field === "to") state.tries[2] = 0;
    }
    scheduleManualResume(scope);
  }

  function onManualClick(ev, scope) {
    if (!ev.isTrusted || globalScope.__tatkalManualPaused || !ev.target.closest) return;
    var node = ev.target.closest("button,a,[role=button],[role=option],[role=gridcell]") || ev.target;
    var text = normalized(node.innerText || node.textContent);
    if (betaPage("train-search")) {
      if (/^(SEARCH TRAINS|FIND TRAINS|SEARCH)$/.test(text)) {
        clearManualResume();
        cancelPendingStationQueue();
        globalScope.__railPendingSearch = null;
        globalScope.__tatkalOnLoadSearchedUrl = globalScope.location.href;
        return;
      }
      var field = node.closest("[role=gridcell],[role=grid]") ? "date" : manualJourneyField(node);
      if (field || node.closest("[role=option],[role=listbox]") || wasStationOverlayRecentlyTouched()) {
        deferJourney(scope, field);
      }
      return;
    }
    if (betaPage("train-list")) {
      if (/^BOOK( NOW)?$/.test(text)) {
        globalScope.__railManualBook = true;
        clearManualResume();
        return;
      }
      if (/^(CHECK|GET|REFRESH) AVAILABILITY$/.test(text)) {
        var config = globalScope.__tatkalLastConfig || {};
        globalScope.__railDifferentTrain = !matchingTrainPanel(node,scope,String(config.trainNumber || "").trim());
        globalScope.__railManualAvailability = true;
        scheduleManualResume(scope);
      } else if (/^(SL|[123]A|3E|2S|CC|EC|EA)$/.test(text)) {
        globalScope.__railDifferentTrain = !matchingTrainPanel(node,scope,String((globalScope.__tatkalLastConfig || {}).trainNumber || "").trim());
        globalScope.__railManualClass = text;
        scheduleManualResume(scope);
      }
    } else if (/^(ADD PASSENGER|SAVE PASSENGER|NEW PASSENGER)$/.test(text)) {
      scheduleManualResume(scope);
    }
  }

  function ensureSpaObserver(scope) {
    if (globalScope.__tatkalSpaObserverInstalled) return;
    var targetNode = (scope && scope.body) || document.body;
    if (!targetNode || typeof MutationObserver === "undefined") return;

    globalScope.__tatkalSpaObserverInstalled = true;
    targetNode.addEventListener("click", function (ev) { onManualClick(ev,scope); },true);
    targetNode.addEventListener("focusout", function (ev) {
      if (!ev.isTrusted || !isUserLockedNode(ev.target) || globalScope.__tatkalManualPaused) return;
      if ((betaPage("train-search") && globalScope.__railManualFields) ||
          ev.target.matches && ev.target.matches("select,input[placeholder*='age' i],input[placeholder*='full name' i]")) {
        scheduleManualResume(scope);
      }
    },true);

    // Only lock the specific input/select/textarea user actually edits (NEVER pause autofill when clicking navigation/modal buttons)
    var editEvents = ["input", "change", "keydown"];
    for (var e = 0; e < editEvents.length; e++) {
      targetNode.addEventListener(
        editEvents[e],
        function (ev) {
          if (!ev || !ev.isTrusted || !ev.target) return;
          if (ev.target.getAttribute && ev.target.getAttribute("data-rail-toggling") === "true") return;
          var tag = ev.target.tagName ? ev.target.tagName.toLowerCase() : "";
          if (tag === "input" || tag === "select" || tag === "textarea") {
            ev.target.setAttribute("data-user-edited", "true");
            var sig = ((ev.target.getAttribute("placeholder") || "") + " " + (ev.target.getAttribute("aria-label") || "")).toLowerCase();
            if (globalScope.__tatkalManualPaused) return;
            if (betaPage("train-search") && /station|search|\bfrom\b|\bto\b/.test(sig)) {
              deferJourney(scope, manualJourneyField(ev.target));
            } else if (ev.type === "change" && !identityField(ev.target) &&
                /nationality|citizenship|passengerCountry|passengerName|full name|\bage\b|passengerAge/i.test(fieldIdentity(ev.target))) {
              scheduleManualResume(scope);
            }
          }
        },
        true
      );
    }

    targetNode.addEventListener(
      "touchstart",
      function (ev) {
        if (!ev || !ev.isTrusted || !ev.target) return;
        var tag = ev.target.tagName ? ev.target.tagName.toLowerCase() : "";
        if (tag === "input" || tag === "select" || tag === "textarea") {
          ev.target.setAttribute("data-user-edited", "true");
          return;
        }
        var card = ev.target.closest && ev.target.closest("div, [role='button']");
        if (card) {
          var txt = (card.innerText || "").replace(/\s+/g, " ").trim();
          if (/^(from|to|date|quota)\b/i.test(txt) && txt.length < 90) {
            card.setAttribute("data-user-edited", "true");
            if (betaPage("train-search") && !globalScope.__tatkalManualPaused) {
              deferJourney(scope, manualJourneyField(card));
            }
          }
        }
      },
      true
    );

    railTrace("observer","installed");
    var debounceTimer = null;
    var observer = new MutationObserver(function (mutations) {
      if (globalScope.__tatkalManualPaused) return;
      var hasAddedNodes = false;
      for (var i = 0; i < mutations.length; i++) {
        if (mutations[i].addedNodes.length || mutations[i].removedNodes.length) {
          hasAddedNodes = true;
          break;
        }
      }
      if (!hasAddedNodes) return;

      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(function () {
        if (globalScope.__tatkalManualPaused) return;
        if (globalScope.__tatkalLastConfig && globalScope.__tatkalLastSelectors) {
          runAutoFill(
            globalScope.__tatkalLastConfig,
            globalScope.__tatkalLastSelectors,
            document
          );
        }
      }, 320);
    });

    observer.observe(targetNode, { childList: true, subtree: true });
  }

  globalScope.__tatkalStopJourney = function () {
    clearManualResume();
    clearJourneyWait();
    cancelPendingStationQueue();
    globalScope.__railJourney = null;
    globalScope.__railPendingSearch = null;
  };
  globalScope.runAutoFill = runAutoFill;
  globalScope.triggerAvailabilityClick = triggerAvailabilityClick;
})(typeof window !== "undefined" ? window : globalThis);
