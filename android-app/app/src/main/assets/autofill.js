(function (globalScope) {
  "use strict";

  var FALLBACK_SELECTORS = {
    login_user: [
      'app-login input[formcontrolname="userid"]',
      'input[formcontrolname="userid"]',
      'input[formcontrolname="userId"]',
      'input[placeholder*="User Name" i]',
      'input[placeholder*="User ID" i]',
      'input[placeholder*="Username" i]',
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
      'input[placeholder*="DD/MM/YYYY" i]',
      'input[placeholder*="Journey Date" i]',
      'input[type="date"]'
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

  var UPI_PROVIDER_TEXT_MAP = {
    BHIM_UPI: ["bhim", "upi", "paytm"],
    GPAY: ["google pay", "gpay", "bhim", "upi"],
    PHONEPE: ["phonepe", "phone pe", "bhim", "upi"],
    PAYTM: ["paytm", "bhim", "upi"]
  };

  var MONTH_NAMES_SHORT = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
  var pendingStationTimers = [];

  function scheduleStationTimer(fn, delayMs) {
    var id = setTimeout(fn, delayMs);
    pendingStationTimers.push(id);
    return id;
  }

  function cancelPendingStationQueue() {
    while (pendingStationTimers.length > 0) {
      clearTimeout(pendingStationTimers.pop());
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
      journey_date: /journey\s*date|dd\/mm\/yyyy|dd-mm-yyyy/i,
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

  function setCheckboxValue(el, desiredState) {
    if (!el || typeof desiredState !== "boolean" || isUserLockedNode(el)) return false;
    var input = el.tagName.toLowerCase() === "input" ? el : el.querySelector("input[type='checkbox']");
    if (!input || isUserLockedNode(input)) return false;
    if (Boolean(input.checked) === desiredState) return false;
    input.click();
    input.setAttribute("data-autofilled", "true");
    dispatchAngularEvents(input);
    return true;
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

  function clickExactStationOption(doc, stationCode) {
    if (!stationCode) return false;
    var codeUpper = stationCode.toUpperCase();
    var exactDashRegex = new RegExp("(^|\\s|-|\\()" + codeUpper + "($|\\s|\\)|-)", "i");

    var selectors = [
      ".ui-autocomplete-items li",
      ".p-autocomplete-items li",
      ".p-autocomplete-item",
      "ul[role='listbox'] li",
      "[role='option']",
      ".cdk-overlay-pane li",
      ".cdk-overlay-pane button",
      "[role='dialog'] li",
      "[role='dialog'] button",
      "[class*='station'] li",
      "[class*='station'] button"
    ].join(", ");

    var items = doc.querySelectorAll(selectors);
    for (var i = 0; i < items.length; i++) {
      var item = items[i];
      if (!isVisible(item)) continue;
      var txt = (item.textContent || "").replace(/\s+/g, " ").trim().toUpperCase();
      if (!txt || txt.length > 140) continue;
      if (/^(CLOSE|CANCEL|CLEAR|BACK|OK)$/.test(txt)) continue;
      if (exactDashRegex.test(txt)) {
        item.click();
        return true;
      }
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

  function fillBetaStationCard(cardEl, valueStr, onDone) {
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
    cardEl.setAttribute("data-tatkal-ac-done", stationCode);

    var clickTarget = cardEl.querySelector("span, p, div") || cardEl;
    clickTarget.click();

    scheduleStationTimer(function () {
      if (globalScope.__tatkalManualPaused || wasStationOverlayRecentlyTouched() || isUserLockedNode(cardEl)) {
        if (onDone) onDone(false);
        return;
      }
      var searchInput = findActiveOverlaySearchInput(doc);
      if (!searchInput) {
        if (onDone) onDone(false);
        return;
      }
      try { searchInput.focus(); } catch (_err) {}
      setNativeInputValue(searchInput, stationCode);

      scheduleStationTimer(function () {
        if (globalScope.__tatkalManualPaused || wasStationOverlayRecentlyTouched()) {
          if (onDone) onDone(false);
          return;
        }
        var picked = clickExactStationOption(doc, stationCode);
        if (!picked) {
          scheduleStationTimer(function () {
            var retryPicked = false;
            if (!globalScope.__tatkalManualPaused && !wasStationOverlayRecentlyTouched()) {
              retryPicked = clickExactStationOption(doc, stationCode);
            }
            if (!retryPicked) {
              closeDanglingStationOverlay(doc);
            }
            if (onDone) onDone(retryPicked);
          }, 350);
        } else {
          if (onDone) onDone(true);
        }
      }, 520);
    }, 280);
  }

  function fillStationsSequentially(scope, config, selectors, report) {
    var tasks = [
      { key: "src_station", value: config.srcStation, labelRegex: /^from\b/i, oppRegex: /\bto\b|destination/i },
      { key: "dst_station", value: config.dstStation, labelRegex: /^to\b/i, oppRegex: /\bfrom\b|origin/i },
      { key: "boarding_station", value: config.boardingStation, labelRegex: /^boarding\b/i, oppRegex: null }
    ];

    var claimedNodes = [];

    if (globalScope.__TATKAL_SIMULATOR_MODE__) {
      for (var s = 0; s < tasks.length; s++) {
        var t = tasks[s];
        if (!t.value) {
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
        return;
      }

      var item = tasks[idx++];
      if (!item.value) {
        processNext();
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
        fillBetaStationCard(betaCard, valStr, function () {
          scheduleStationTimer(processNext, 320);
        });
        return;
      }

      processNext();
    }

    processNext();
  }

  function fillBetaDateCardIfNeeded(scope, rawJourneyDate, report) {
    if (globalScope.__TATKAL_SIMULATOR_MODE__ || !rawJourneyDate) return;
    var match = String(rawJourneyDate).trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!match) return;

    var year = match[1];
    var monthIdx = parseInt(match[2], 10) - 1;
    var dayNum = parseInt(match[3], 10);
    var monthShort = MONTH_NAMES_SHORT[monthIdx] || "";
    var expectedBeta = dayNum + " " + monthShort + " " + year;

    var dateCard = findBetaFieldCard(scope, /^date\b/i, /from|to|quota/i, []);
    if (!dateCard || isUserLockedNode(dateCard)) return;

    var txt = (dateCard.innerText || dateCard.textContent || "").toLowerCase();
    if (txt.indexOf(expectedBeta.toLowerCase()) !== -1) return;
    if (dateCard.getAttribute("data-tatkal-date-done") === rawJourneyDate) return;
    dateCard.setAttribute("data-tatkal-date-done", rawJourneyDate);

    dateCard.click();
    var doc = dateCard.ownerDocument || document;
    setTimeout(function () {
      var cells = doc.querySelectorAll("td, button, [role='gridcell'], span");
      for (var i = 0; i < cells.length; i++) {
        var c = cells[i];
        if (!isVisible(c)) continue;
        var cTxt = (c.textContent || "").trim();
        if (cTxt === String(dayNum) && !c.disabled && !/disabled/i.test(c.className || "")) {
          c.click();
          report.clickedActions.push("beta_date:" + rawJourneyDate);
          break;
        }
      }
    }, 280);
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

    if (isUserLockedNode(target)) return false;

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

    var aliases = expandAliases(desiredValue, logicalKey);
    var labelEl = dropdownEl.querySelector(".p-dropdown-label, .ui-dropdown-label");
    var currentLabel = labelEl
      ? (labelEl.textContent || "").trim().toLowerCase()
      : (dropdownEl.innerText || dropdownEl.textContent || "").replace(/\s+/g, " ").trim().toLowerCase();
    for (var a = 0; a < aliases.length; a++) {
      if (currentLabel && currentLabel.indexOf(aliases[a]) !== -1) {
        return false;
      }
    }

    if (dropdownEl.getAttribute("data-tatkal-dd-done") === desiredValue) {
      return false;
    }
    dropdownEl.setAttribute("data-tatkal-dd-done", desiredValue);

    var trigger = dropdownEl.querySelector(".p-dropdown-trigger, .ui-dropdown-trigger, div") || dropdownEl;
    trigger.click();

    var doc = dropdownEl.ownerDocument || document;
    var matchAndClick = function () {
      var items = doc.querySelectorAll(
        "p-dropdownitem span, .p-dropdown-item, .ui-dropdown-item, li[role='option'], [role='option'], .cdk-overlay-pane li, .cdk-overlay-pane button"
      );
      for (var k = 0; k < aliases.length; k++) {
        var alias = aliases[k];
        for (var i = 0; i < items.length; i++) {
          if (!isVisible(items[i])) continue;
          var itemText = (items[i].textContent || "").trim().toLowerCase();
          if (itemText === alias || itemText.indexOf(alias) !== -1) {
            items[i].click();
            dropdownEl.setAttribute("data-autofilled", "true");
            return true;
          }
        }
      }
      return false;
    };

    if (matchAndClick()) {
      return true;
    }

    if (!globalScope.__TATKAL_SIMULATOR_MODE__) {
      setTimeout(matchAndClick, 240);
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

  function findVisibleLoginButton(scope, userInput, allowDisabled) {
    var container = (userInput && userInput.closest && userInput.closest("form, [role='dialog'], app-login, .cdk-overlay-pane, section")) || scope;
    var btns = container.querySelectorAll("button, input[type='submit']");
    for (var i = 0; i < btns.length; i++) {
      var btn = btns[i];
      if (!isVisible(btn)) continue;
      if (!allowDisabled && btn.disabled) continue;
      var txt = (btn.textContent || btn.value || "").replace(/\s+/g, " ").trim().toLowerCase();
      if (!txt) continue;
      if (/otp|forgot|register|sign\s*up|cancel|close|resend/.test(txt)) continue;
      if (/^(sign\s*in|log\s*in|login|submit|continue|proceed|verify\s*&\s*login)$/.test(txt)) {
        return btn;
      }
    }
    return resolveField(scope, null, "login_submit");
  }

  function attemptBetaLoginSubmit(scope, userInput, passInput, report, attemptDelayMs) {
    setTimeout(function () {
      if (globalScope.__tatkalManualPaused) return;
      if (hasVisibleCaptchaOnPage(scope)) return;
      if (!userInput.value || !passInput.value) return;

      var loginBtn = findVisibleLoginButton(scope, userInput, false);
      if (loginBtn && !loginBtn.getAttribute("data-tatkal-login-submitted")) {
        loginBtn.setAttribute("data-tatkal-login-submitted", "true");
        loginBtn.click();
        report.clickedActions.push("auto_submit_beta_login");
      }
    }, attemptDelayMs);
  }

  /**
   * Opens IRCTC BETA login menu/modal via text button OR top-right user icon,
   * fills credentials, and auto-clicks Login ONLY when no Captcha exists.
   */
  function handleBetaLogin(scope, config, selectors, report) {
    if (globalScope.__TATKAL_SIMULATOR_MODE__) return;
    if (config.loginManually || !config.username || !config.password) return;

    var logoutCandidate = scope.querySelector('a[href*="logout" i], button[aria-label*="Logout" i]');
    if (logoutCandidate && isVisible(logoutCandidate)) {
      return;
    }

    var userInput = resolveField(scope, selectors, "login_user");
    var passInput = resolveField(scope, selectors, "login_pass");

    // Step 1: If login fields aren't visible yet, open login menu / profile button automatically
    if (!userInput || !passInput || !isVisible(userInput) || !isVisible(passInput)) {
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
              if (!globalScope.__tatkalManualPaused) {
                handleBetaLogin(scope, config, selectors, report);
              }
            }, 350);
            return;
          }
        }
      }
      return;
    }

    // Step 2: Fill Username & Password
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

    // Step 3: Check Captcha — if Captcha exists, focus it for manual entry; if NO Captcha exists, auto-submit Login
    var visibleCaptcha = hasVisibleCaptchaOnPage(scope);
    if (visibleCaptcha) {
      if (
        visibleCaptcha.tagName &&
        visibleCaptcha.tagName.toLowerCase() === "input" &&
        !visibleCaptcha.value &&
        document.activeElement !== visibleCaptcha
      ) {
        try { visibleCaptcha.focus(); } catch (_err) {}
      }
      return;
    }

    if (userInput.value && passInput.value) {
      var immediateBtn = findVisibleLoginButton(scope, userInput, false);
      if (immediateBtn && immediateBtn.getAttribute("data-tatkal-login-submitted")) {
        return;
      }
      attemptBetaLoginSubmit(scope, userInput, passInput, report, filledCreds ? 380 : 180);
      attemptBetaLoginSubmit(scope, userInput, passInput, report, 820);
    }
  }

  function autoSelectTrainAndClass(scope, config, report) {
    if (globalScope.__TATKAL_SIMULATOR_MODE__) return;
    var targetTrain = String(config.trainNumber || "").trim();
    var targetClass = String(config.travelClass || "").trim().toUpperCase();
    if (!targetTrain || !targetClass) return;

    var trainCards = scope.querySelectorAll("app-train-avl-enq, .train-card, [class*='train-list'] > div, [class*='train'] > div");
    if (!trainCards || trainCards.length === 0) return;

    var matchedCard = null;
    var trainRegex = new RegExp("\\b" + targetTrain + "\\b");
    for (var i = 0; i < trainCards.length; i++) {
      var card = trainCards[i];
      if (!isVisible(card)) continue;
      var rect = card.getBoundingClientRect();
      if (rect.height < 60 || rect.height > 600) continue;
      var cardText = (card.textContent || "").replace(/\s+/g, " ");
      if (trainRegex.test(cardText) && cardText.length < 900) {
        matchedCard = card;
        break;
      }
    }
    if (!matchedCard || isUserLockedNode(matchedCard)) return;

    if (!matchedCard.getAttribute("data-tatkal-scrolled")) {
      matchedCard.setAttribute("data-tatkal-scrolled", "true");
      try {
        matchedCard.scrollIntoView({ behavior: "smooth", block: "center" });
      } catch (_err) {}
    }

    if (!matchedCard.getAttribute("data-tatkal-cls-clicked")) {
      var classTiles = matchedCard.querySelectorAll(".pre-avl, p-tabmenu li a, button, div[role='button'], span");
      for (var c = 0; c < classTiles.length; c++) {
        var tile = classTiles[c];
        if (!isVisible(tile)) continue;
        var strong = tile.querySelector("strong");
        var tileTxt = (strong ? strong.textContent : tile.textContent || "").trim().toUpperCase();
        var classRegex = new RegExp("\\b" + targetClass + "\\b");
        if (classRegex.test(tileTxt) && tileTxt.length <= 32) {
          matchedCard.setAttribute("data-tatkal-cls-clicked", targetClass);
          tile.click();
          report.clickedActions.push("select_train_class:" + targetTrain + "_" + targetClass);
          break;
        }
      }
    }

    var avlCells = matchedCard.querySelectorAll(".pre-avl, [class*='avl'], [class*='seat']");
    if (avlCells.length > 0 && !matchedCard.getAttribute("data-tatkal-book-clicked")) {
      var chosenCell = null;
      for (var a = 0; a < avlCells.length; a++) {
        var cell = avlCells[a];
        if (!isVisible(cell)) continue;
        var hasAvl = Boolean(cell.querySelector(".AVAILABLE")) || /AVAILABLE|AVL/i.test(cell.textContent || "");
        if (!config.bookOnlyConfirm || hasAvl) {
          chosenCell = cell;
          break;
        }
      }
      if (chosenCell) {
        chosenCell.click();
        var bookBtn = matchedCard.querySelector("button.btnDefault.train_Search:not(.disable-book)");
        if (!bookBtn) {
          var cardBtns = matchedCard.querySelectorAll("button, a, [role='button']");
          for (var b = 0; b < cardBtns.length; b++) {
            var bTxt = (cardBtns[b].textContent || "").replace(/\s+/g, " ").trim();
            if (/^book(\s*now)?$/i.test(bTxt) && !cardBtns[b].disabled && isVisible(cardBtns[b])) {
              bookBtn = cardBtns[b];
              break;
            }
          }
        }
        if (bookBtn && isVisible(bookBtn)) {
          matchedCard.setAttribute("data-tatkal-book-clicked", "true");
          setTimeout(function () {
            if (!globalScope.__tatkalManualPaused && !bookBtn.disabled && isVisible(bookBtn)) {
              bookBtn.click();
            }
          }, 220);
          report.clickedActions.push("click_train_book_now");
        }
      }
    }
  }

  /**
   * Handles IRCTC BETA's "Add passenger" bottom-sheet/modal (from screenshot:
   * Saved passengers / New passenger tabs -> Full name as per govt ID | Age | Gender pills | Berth preference pills | Add passenger button).
   */
  function handleBetaPassengerModal(scope, config, report) {
    if (globalScope.__TATKAL_SIMULATOR_MODE__) return false;
    var passengers = Array.isArray(config.passengers) ? config.passengers : [];
    if (passengers.length === 0) return false;

    var idx = globalScope.__tatkalBetaPaxIndex || 0;
    if (idx >= passengers.length) return false;

    // Detect if Add passenger modal is already open (New passenger tab active or Saved passengers tab active)
    var nameInput = queryFirst(
      scope,
      'input[placeholder*="Full Name" i], input[placeholder*="Govt" i]',
      []
    );

    // If modal is open on "Saved passengers" tab by default, switch to "New passenger" tab first!
    if (!nameInput || !isVisible(nameInput)) {
      var tabs = scope.querySelectorAll("button, a, [role='tab'], div[tabindex], span");
      for (var t = 0; t < tabs.length; t++) {
        var tab = tabs[t];
        if (!isVisible(tab)) continue;
        var tabTxt = (tab.textContent || "").replace(/\s+/g, " ").trim().toLowerCase();
        if (tabTxt === "new passenger") {
          var lastTabTs = Number(tab.getAttribute("data-tatkal-tab-ts") || "0");
          if (Date.now() - lastTabTs > 1200) {
            tab.setAttribute("data-tatkal-tab-ts", String(Date.now()));
            tab.click();
            report.clickedActions.push("beta_select_new_passenger_tab");
            setTimeout(function () {
              if (!globalScope.__tatkalManualPaused) {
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
            btn.setAttribute("data-tatkal-open-ts", String(Date.now()));
            btn.click();
            report.clickedActions.push("beta_open_add_passenger_modal");
            setTimeout(function () {
              if (!globalScope.__tatkalManualPaused) {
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

    if (!isUserLockedNode(nameInput) && pax.name && nameInput.value !== pax.name) {
      setNativeInputValue(nameInput, String(pax.name));
      report.filledFields.push("beta_psgn_name[" + idx + "]");
    }

    var ageInput = findSmartFieldByHint(modalScope, "psgn_age", [nameInput]) ||
      findSmartFieldByHint(scope, "psgn_age", [nameInput]);
    if (!ageInput) {
      var allModalInputs = modalScope.querySelectorAll("input");
      for (var k = 0; k < allModalInputs.length; k++) {
        var inp = allModalInputs[k];
        if (inp === nameInput || !isVisible(inp)) continue;
        var inpType = (inp.getAttribute("type") || "").toLowerCase();
        if (inpType === "number" || inpType === "tel" || inpType === "text" || inp.inputMode === "numeric") {
          ageInput = inp;
          break;
        }
      }
    }
    if (ageInput && pax.age !== undefined && !isUserLockedNode(ageInput) && String(ageInput.value) !== String(pax.age)) {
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

    // Submit the "Add passenger" modal button if Name & Age are valid (guard by idx + timestamp)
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
            if (!globalScope.__tatkalManualPaused && !sBtn.disabled && isVisible(sBtn)) {
              globalScope.__tatkalBetaPaxIndex = idx + 1;
              sBtn.click();
              if (idx + 1 < passengers.length) {
                setTimeout(function () {
                  if (!globalScope.__tatkalManualPaused) {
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

  function applyPassengerExtras(scope, config, report) {
    if (globalScope.__TATKAL_SIMULATOR_MODE__) return;

    var psgnSection = scope.querySelector("app-passenger-input") || scope;
    if (isUserLockedNode(psgnSection)) return;

    var insRadios = psgnSection.querySelectorAll('input[type="radio"][name*="travelInsuranceOpted" i]');
    for (var i = 0; i < insRadios.length; i++) {
      var r = insRadios[i];
      if (isUserLockedNode(r)) continue;
      var lbl = r.closest("label");
      var lblText = lbl ? (lbl.textContent || "").toLowerCase() : "";
      if (/yes/i.test(lblText) && !r.checked) {
        r.click();
        report.clickedActions.push("travel_insurance_yes");
        break;
      }
    }

    var payModeTarget = (config.upiApp || config.paymentMode || "UPI").toUpperCase();
    var wantUpi = payModeTarget.indexOf("UPI") !== -1 || payModeTarget === "GPAY" || payModeTarget === "PHONEPE" || payModeTarget === "PAYTM";
    if (wantUpi) {
      var payRadios = psgnSection.querySelectorAll('input[type="radio"][name="paymentType"]');
      for (var p = 0; p < payRadios.length; p++) {
        var pr = payRadios[p];
        if (isUserLockedNode(pr)) continue;
        var pLbl = pr.closest("label");
        var pText = pLbl ? (pLbl.textContent || "").toLowerCase() : "";
        if ((pText.indexOf("bhim") !== -1 || pText.indexOf("upi") !== -1) && !pr.checked) {
          pr.click();
          report.clickedActions.push("passenger_payment_type_upi");
          break;
        }
      }
    }
  }

  function applyPaymentSelection(scope, config, report) {
    if (globalScope.__TATKAL_SIMULATOR_MODE__) return;
    var payRoot = scope.querySelector("app-payment-options");
    if (!payRoot || isUserLockedNode(payRoot)) return;

    if (!payRoot.getAttribute("data-tatkal-pay-method")) {
      var bankTypes = payRoot.querySelectorAll(".bank-type.ng-star-inserted, .bank-type");
      for (var i = 0; i < bankTypes.length; i++) {
        var btText = (bankTypes[i].textContent || "").toLowerCase();
        if (btText.indexOf("bhim") !== -1 || btText.indexOf("upi") !== -1) {
          payRoot.setAttribute("data-tatkal-pay-method", "UPI");
          bankTypes[i].click();
          report.clickedActions.push("payment_method_bhim_upi");
          break;
        }
      }
    }

    if (!payRoot.getAttribute("data-tatkal-pay-provider")) {
      var upiKey = String(config.upiApp || "BHIM_UPI").toUpperCase();
      var aliases = UPI_PROVIDER_TEXT_MAP[upiKey] || ["bhim", "upi", "paytm"];
      var providers = payRoot.querySelectorAll(".bank-text");
      for (var a = 0; a < aliases.length; a++) {
        var alias = aliases[a];
        var picked = false;
        for (var p = 0; p < providers.length; p++) {
          var pText = (providers[p].textContent || "").toLowerCase();
          if (pText.indexOf(alias) !== -1 && isVisible(providers[p])) {
            payRoot.setAttribute("data-tatkal-pay-provider", alias);
            providers[p].click();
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
      if (ageNodes[i] && psgn.age !== undefined && setInputValue(ageNodes[i], psgn.age, "psgn_age")) {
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

  function runAutoFill(userConfigInput, savedSelectorsInput, rootScope) {
    var config = parseJsonInput(userConfigInput);
    var selectors = parseJsonInput(savedSelectorsInput);
    var scope = rootScope || document;

    globalScope.__tatkalLastConfig = config;
    globalScope.__tatkalLastSelectors = selectors;

    if (!globalScope.__TATKAL_SIMULATOR_MODE__) {
      ensureSpaObserver(scope);
      if (globalScope.__tatkalLastHref !== globalScope.location.href) {
        globalScope.__tatkalLastHref = globalScope.location.href;
        globalScope.__tatkalBetaPaxIndex = 0;
      }
    }

    if (globalScope.__tatkalManualPaused) {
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

    dismissIrctcPopups(scope, report);
    handleBetaLogin(scope, config, selectors, report);

    var dateNode = resolveField(scope, selectors, "journey_date");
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

    if (!dateNode || dateNode.tagName.toLowerCase() !== "input") {
      fillBetaDateCardIfNeeded(scope, config.journeyDate, report);
    }

    fillStationsSequentially(scope, config, selectors, report);

    var upgradeNode = resolveField(scope, selectors, "auto_upgrade_chk");
    if (upgradeNode && typeof config.autoUpgrade === "boolean") {
      if (setCheckboxValue(upgradeNode, config.autoUpgrade)) {
        report.filledFields.push("auto_upgrade_chk");
      }
    }

    var confirmNode = resolveField(scope, selectors, "confirm_berth_chk");
    if (confirmNode && typeof config.bookOnlyConfirm === "boolean") {
      if (setCheckboxValue(confirmNode, config.bookOnlyConfirm)) {
        report.filledFields.push("confirm_berth_chk");
      }
    }

    fillPassengers(scope, config, selectors, report);
    fillChildren(scope, config, selectors, report);
    applyPassengerExtras(scope, config, report);
    autoSelectTrainAndClass(scope, config, report);
    applyPaymentSelection(scope, config, report);

    return report;
  }

  function triggerAvailabilityClick(savedSelectorsInput, rootScope) {
    var selectors = parseJsonInput(savedSelectorsInput);
    var scope = rootScope || document;
    var btn = resolveField(scope, selectors, "search_trains_btn");
    if (btn && typeof btn.click === "function") {
      btn.click();
      return true;
    }
    var buttons = scope.querySelectorAll("button, input[type='submit'], input[type='button']");
    for (var i = 0; i < buttons.length; i++) {
      var text = (buttons[i].textContent || buttons[i].value || "").trim().toLowerCase();
      if (/search|availability|find trains|get availability/.test(text) && isVisible(buttons[i])) {
        buttons[i].click();
        return true;
      }
    }
    return false;
  }

  function ensureSpaObserver(scope) {
    if (globalScope.__tatkalSpaObserverInstalled) return;
    var targetNode = (scope && scope.body) || document.body;
    if (!targetNode || typeof MutationObserver === "undefined") return;

    globalScope.__tatkalSpaObserverInstalled = true;

    // Only lock the specific input/select/textarea user actually edits (NEVER pause autofill when clicking navigation/modal buttons)
    var editEvents = ["input", "change", "keydown"];
    for (var e = 0; e < editEvents.length; e++) {
      targetNode.addEventListener(
        editEvents[e],
        function (ev) {
          if (!ev || !ev.isTrusted || !ev.target) return;
          var tag = ev.target.tagName ? ev.target.tagName.toLowerCase() : "";
          if (tag === "input" || tag === "select" || tag === "textarea") {
            ev.target.setAttribute("data-user-edited", "true");
            var sig = ((ev.target.getAttribute("placeholder") || "") + " " + (ev.target.getAttribute("aria-label") || "")).toLowerCase();
            if (/station|search|from|to/.test(sig)) {
              globalScope.__tatkalLastStationTouchAt = Date.now();
              cancelPendingStationQueue();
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
            globalScope.__tatkalLastStationTouchAt = Date.now();
            cancelPendingStationQueue();
          }
        }
      },
      true
    );

    var debounceTimer = null;
    var observer = new MutationObserver(function (mutations) {
      if (globalScope.__tatkalManualPaused) return;
      var hasAddedNodes = false;
      for (var i = 0; i < mutations.length; i++) {
        if (mutations[i].addedNodes && mutations[i].addedNodes.length > 0) {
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

  globalScope.runAutoFill = runAutoFill;
  globalScope.triggerAvailabilityClick = triggerAvailabilityClick;
})(typeof window !== "undefined" ? window : globalThis);
