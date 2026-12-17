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
      'input[aria-label*="Destination" i]'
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

  var UPI_PROVIDER_TEXT_MAP = {
    BHIM_UPI: ["bhim", "upi", "paytm"],
    GPAY: ["google pay", "gpay", "bhim", "upi"],
    PHONEPE: ["phonepe", "phone pe", "bhim", "upi"],
    PAYTM: ["paytm", "bhim", "upi"]
  };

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

  function queryFirst(scope, selector) {
    if (!selector || typeof selector !== "string") return null;
    try {
      var all = scope.querySelectorAll(selector);
      for (var i = 0; i < all.length; i++) {
        if (isVisible(all[i])) return all[i];
      }
      return all.length > 0 ? all[0] : null;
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

  function resolveField(scope, selectorsMap, key) {
    var primarySel = selectorsMap && selectorsMap[key];
    if (primarySel) {
      var found = queryFirst(scope, primarySel);
      if (found) return found;
    }
    var fallbacks = FALLBACK_SELECTORS[key] || [];
    for (var i = 0; i < fallbacks.length; i++) {
      var candidate = queryFirst(scope, fallbacks[i]);
      if (candidate) return candidate;
    }
    return findSmartFieldByHint(scope, key);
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
    return [];
  }

  function findSmartFieldByHint(scope, key) {
    var patterns = {
      login_user: /user\s*id|user\s*name|username|userid/i,
      login_pass: /password|passwd/i,
      login_captcha: /captcha/i,
      src_station: /from|source\s*station|origin/i,
      dst_station: /to\b|destination/i,
      train_no: /train\s*number|train\s*no/i,
      journey_date: /journey\s*date|dd\/mm\/yyyy|dd-mm-yyyy/i,
      quota_select: /quota/i,
      class_select: /class/i
    };
    var regex = patterns[key];
    if (!regex) return null;

    var inputs = scope.querySelectorAll("input, select");
    for (var i = 0; i < inputs.length; i++) {
      var el = inputs[i];
      if (!isVisible(el)) continue;
      var type = (el.getAttribute("type") || "").toLowerCase();
      if (type === "hidden" || type === "checkbox" || type === "radio") continue;
      var sig = [
        el.getAttribute("placeholder") || "",
        el.getAttribute("aria-label") || "",
        el.getAttribute("name") || "",
        el.getAttribute("id") || "",
        el.getAttribute("formcontrolname") || ""
      ].join(" ");
      if (regex.test(sig)) {
        if (key === "login_user" && type === "password") continue;
        return el;
      }
    }
    return null;
  }

  function dispatchAngularEvents(target) {
    var events = ["compositionstart", "input", "keydown", "keyup", "compositionend", "change", "blur"];
    for (var i = 0; i < events.length; i++) {
      try {
        target.dispatchEvent(new Event(events[i], { bubbles: true, cancelable: true }));
      } catch (_err) {}
    }
  }

  function setCheckboxValue(el, desiredState) {
    if (!el || typeof desiredState !== "boolean") return false;
    var input = el.tagName.toLowerCase() === "input" ? el : el.querySelector("input[type='checkbox']");
    if (!input) return false;
    if (Boolean(input.checked) === desiredState) return false;
    input.click();
    input.setAttribute("data-autofilled", "true");
    dispatchAngularEvents(input);
    return true;
  }

  function extractStationCode(val) {
    var trimmed = String(val || "").trim();
    if (!trimmed) return "";
    if (trimmed.indexOf(" - ") !== -1) {
      var parts = trimmed.split(" - ");
      return parts[parts.length - 1].trim().toUpperCase();
    }
    return trimmed.toUpperCase();
  }

  function setAutocompleteInput(target, valueStr) {
    if (!target || !valueStr) return false;
    var doc = target.ownerDocument || document;
    if (doc.activeElement === target && target.getAttribute("data-user-edited") === "true") {
      return false;
    }

    var stationCode = extractStationCode(valueStr);
    var alreadyApplied = target.getAttribute("data-tatkal-ac-done");
    if (alreadyApplied === valueStr && (target.value || "").toUpperCase().indexOf(stationCode) !== -1) {
      return false;
    }

    var typeToInput = stationCode || valueStr;
    try { target.focus(); } catch (_err) {}

    var proto = globalScope.HTMLInputElement && globalScope.HTMLInputElement.prototype;
    var descriptor = proto ? Object.getOwnPropertyDescriptor(proto, "value") : null;
    if (descriptor && typeof descriptor.set === "function") {
      descriptor.set.call(target, typeToInput);
    } else {
      target.value = typeToInput;
    }

    target.setAttribute("data-autofilled", "true");
    target.setAttribute("data-tatkal-ac-done", valueStr);

    try {
      target.dispatchEvent(new Event("focus", { bubbles: true }));
      target.dispatchEvent(new Event("input", { bubbles: true, cancelable: true }));
      target.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
      target.dispatchEvent(new KeyboardEvent("keyup", { key: "Enter", bubbles: true }));
    } catch (_err) {}

    if (!globalScope.__TATKAL_SIMULATOR_MODE__) {
      setTimeout(function () {
        var listItems = doc.querySelectorAll(
          ".ui-autocomplete-items li, .p-autocomplete-items li, .p-autocomplete-item, ul[role='listbox'] li, [role='option']"
        );
        for (var i = 0; i < listItems.length; i++) {
          var txt = (listItems[i].textContent || "").toUpperCase();
          if (!stationCode || txt.indexOf(stationCode) !== -1) {
            listItems[i].click();
            break;
          }
        }
      }, 450);
    }
    return true;
  }

  function setInputValue(el, rawValue, logicalKey) {
    if (!el || rawValue === undefined || rawValue === null) return false;
    var valueStr = String(rawValue);
    var target = el;

    var tag = target.tagName.toLowerCase();
    var isPrimeAutocomplete =
      tag === "p-autocomplete" ||
      (target.closest && Boolean(target.closest("p-autocomplete"))) ||
      logicalKey === "src_station" ||
      logicalKey === "dst_station" ||
      logicalKey === "boarding_station";

    if (tag === "p-autocomplete" || tag === "p-dropdown" || tag === "p-calendar") {
      var innerInput = target.querySelector("input, select");
      if (innerInput) {
        target = innerInput;
        tag = target.tagName.toLowerCase();
      }
    }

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

    if (isPrimeAutocomplete && tag === "input") {
      return setAutocompleteInput(target, valueStr);
    }

    if (target.value === valueStr) {
      return false;
    }

    var proto =
      tag === "textarea"
        ? globalScope.HTMLTextAreaElement && globalScope.HTMLTextAreaElement.prototype
        : globalScope.HTMLInputElement && globalScope.HTMLInputElement.prototype;

    var descriptor = proto ? Object.getOwnPropertyDescriptor(proto, "value") : null;
    if (descriptor && typeof descriptor.set === "function") {
      descriptor.set.call(target, valueStr);
    } else {
      target.value = valueStr;
    }

    target.setAttribute("data-autofilled", "true");
    dispatchAngularEvents(target);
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
    if (!selectEl || !selectEl.options) return false;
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
    if (!dropdownEl) return false;
    var innerSelect = dropdownEl.querySelector("select");
    if (innerSelect) {
      return setSelectValue(innerSelect, desiredValue, logicalKey);
    }

    var aliases = expandAliases(desiredValue, logicalKey);
    var labelEl = dropdownEl.querySelector(".p-dropdown-label, .ui-dropdown-label");
    var currentLabel = labelEl ? (labelEl.textContent || "").trim().toLowerCase() : "";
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
        "p-dropdownitem span, .p-dropdown-item, .ui-dropdown-item, li[role='option']"
      );
      for (var k = 0; k < aliases.length; k++) {
        var alias = aliases[k];
        for (var i = 0; i < items.length; i++) {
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
      setTimeout(matchAndClick, 220);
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

  /**
   * Dismisses IRCTC blocking popups (Preferred Language dialog, From/To confirmation,
   * No-Food dialog OK, Disha/Advisory modal) without closing the login modal.
   */
  function dismissIrctcPopups(scope, report) {
    if (globalScope.__TATKAL_SIMULATOR_MODE__) return;

    // 1. Confirm From/To Station dialog
    var toFromAccept = scope.querySelector(
      'p-confirmdialog[key="tofrom"] .ui-confirmdialog-acceptbutton, p-confirmdialog .ui-confirmdialog-acceptbutton, .p-confirm-dialog-accept'
    );
    if (toFromAccept && isVisible(toFromAccept)) {
      toFromAccept.click();
      report.clickedActions.push("confirm_dialog_accept");
    }

    // 2. "Please select your preferred language" popup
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

  function openLoginModalIfNeeded(scope, config) {
    if (globalScope.__TATKAL_SIMULATOR_MODE__) return;
    if (config.loginManually || !config.username || !config.password) return;

    var userInput = resolveField(scope, null, "login_user");
    var passInput = resolveField(scope, null, "login_pass");
    if (userInput && passInput && isVisible(userInput)) {
      return;
    }

    if (globalScope.__tatkalLoginTriggeredUrl === globalScope.location.href) {
      return;
    }

    var logoutCandidate = scope.querySelector('a[href*="logout" i], button[aria-label*="Logout" i]');
    if (logoutCandidate && isVisible(logoutCandidate)) {
      return;
    }

    var loginButtons = scope.querySelectorAll(
      'app-header a.loginText, a.loginText, button[aria-label*="Login" i], a[aria-label*="Login" i], app-header button[aria-label*="user" i], app-header .fa-user'
    );
    for (var i = 0; i < loginButtons.length; i++) {
      var btn = loginButtons[i];
      if (isVisible(btn)) {
        globalScope.__tatkalLoginTriggeredUrl = globalScope.location.href;
        btn.click();
        return;
      }
    }

    var allClickables = scope.querySelectorAll("header button, header a, nav button, nav a, app-header a, app-header button");
    for (var j = 0; j < allClickables.length; j++) {
      var c = allClickables[j];
      var txt = (c.textContent || "").trim().toLowerCase();
      if ((txt === "login" || txt === "sign in") && isVisible(c)) {
        globalScope.__tatkalLoginTriggeredUrl = globalScope.location.href;
        c.click();
        return;
      }
    }
  }

  /**
   * Auto-selects the saved Train Number + Class tile on IRCTC Train List (nget & eticket BETA)
   * and clicks Book Now if available seats match confirmation preferences.
   */
  function autoSelectTrainAndClass(scope, config, report) {
    if (globalScope.__TATKAL_SIMULATOR_MODE__) return;
    var targetTrain = String(config.trainNumber || "").trim();
    var targetClass = String(config.travelClass || "").trim().toUpperCase();
    if (!targetTrain || !targetClass) return;

    var trainCards = scope.querySelectorAll("app-train-avl-enq, .train-card, [class*='train-list'] > div");
    if (!trainCards || trainCards.length === 0) return;

    var matchedCard = null;
    for (var i = 0; i < trainCards.length; i++) {
      var card = trainCards[i];
      if (!isVisible(card)) continue;
      var cardText = (card.textContent || "").replace(/\s+/g, " ");
      if (cardText.indexOf(targetTrain) !== -1) {
        matchedCard = card;
        break;
      }
    }
    if (!matchedCard) return;

    if (!matchedCard.getAttribute("data-tatkal-scrolled")) {
      matchedCard.setAttribute("data-tatkal-scrolled", "true");
      try {
        matchedCard.scrollIntoView({ behavior: "smooth", block: "center" });
      } catch (_err) {}
    }

    // 1. Click class tile if not already clicked for this train
    if (!matchedCard.getAttribute("data-tatkal-cls-clicked")) {
      var classTiles = matchedCard.querySelectorAll(".pre-avl, p-tabmenu li a, button, div[role='button'], span");
      for (var c = 0; c < classTiles.length; c++) {
        var tile = classTiles[c];
        if (!isVisible(tile)) continue;
        var strong = tile.querySelector("strong");
        var tileTxt = (strong ? strong.textContent : tile.textContent || "").trim().toUpperCase();
        var classRegex = new RegExp("\\b" + targetClass + "\\b");
        if (classRegex.test(tileTxt) && tileTxt.length <= 28) {
          matchedCard.setAttribute("data-tatkal-cls-clicked", targetClass);
          tile.click();
          report.clickedActions.push("select_train_class:" + targetTrain + "_" + targetClass);
          break;
        }
      }
    }

    // 2. If date/availability cell is already expanded, click available date & Book Now
    var avlCells = matchedCard.querySelectorAll(".pre-avl");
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
          var cardBtns = matchedCard.querySelectorAll("button");
          for (var b = 0; b < cardBtns.length; b++) {
            if (/book\s*now/i.test(cardBtns[b].textContent || "") && !cardBtns[b].disabled) {
              bookBtn = cardBtns[b];
              break;
            }
          }
        }
        if (bookBtn && isVisible(bookBtn)) {
          matchedCard.setAttribute("data-tatkal-book-clicked", "true");
          setTimeout(function () {
            bookBtn.click();
          }, 150);
          report.clickedActions.push("click_train_book_now");
        }
      }
    }
  }

  /**
   * Selects Travel Insurance ("Yes") and Payment Type radio ("BHIM/UPI") on Passenger Input page.
   */
  function applyPassengerExtras(scope, config, report) {
    if (globalScope.__TATKAL_SIMULATOR_MODE__) return;

    var psgnSection = scope.querySelector("app-passenger-input");
    if (!psgnSection) return;

    // Auto-select Travel Insurance ("Yes") if present and not clicked yet
    var insRadios = psgnSection.querySelectorAll('input[type="radio"][name*="travelInsuranceOpted" i]');
    for (var i = 0; i < insRadios.length; i++) {
      var r = insRadios[i];
      var lbl = r.closest("label");
      var lblText = lbl ? (lbl.textContent || "").toLowerCase() : "";
      if (/yes/i.test(lblText) && !r.checked) {
        r.click();
        report.clickedActions.push("travel_insurance_yes");
        break;
      }
    }

    // Auto-select Payment Type radio ("Pay through BHIM/UPI") on Passenger Review page
    var payModeTarget = (config.upiApp || config.paymentMode || "UPI").toUpperCase();
    var wantUpi = payModeTarget.indexOf("UPI") !== -1 || payModeTarget === "GPAY" || payModeTarget === "PHONEPE" || payModeTarget === "PAYTM";
    if (wantUpi) {
      var payRadios = psgnSection.querySelectorAll('input[type="radio"][name="paymentType"]');
      for (var p = 0; p < payRadios.length; p++) {
        var pr = payRadios[p];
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

  /**
   * Selects BHIM/UPI bank method and UPI provider tile on IRCTC Payment Options page,
   * leaving final payment approval to the user.
   */
  function applyPaymentSelection(scope, config, report) {
    if (globalScope.__TATKAL_SIMULATOR_MODE__) return;
    var payRoot = scope.querySelector("app-payment-options");
    if (!payRoot) return;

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

    var nameNodes = resolveAllFields(scope, selectors, "psgn_name");
    if (nameNodes.length === 0) return;

    var missingRows = passengers.length - nameNodes.length;
    if (missingRows > 0) {
      var clicksRemaining = missingRows;
      var stepAddRow = function () {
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

  /**
   * Executes dynamic auto-fill reading savedSelectorsJson with multi-selector fallbacks,
   * popup dismissal, train/class auto-selection, passenger extras, and UPI option selection.
   */
  function runAutoFill(userConfigInput, savedSelectorsInput, rootScope) {
    var config = parseJsonInput(userConfigInput);
    var selectors = parseJsonInput(savedSelectorsInput);
    var scope = rootScope || document;

    globalScope.__tatkalLastConfig = config;
    globalScope.__tatkalLastSelectors = selectors;

    var report = {
      filledFields: [],
      clickedActions: [],
      skippedKeys: []
    };

    dismissIrctcPopups(scope, report);
    openLoginModalIfNeeded(scope, config);

    var dateNode = resolveField(scope, selectors, "journey_date");
    var formattedJourneyDate = formatDateForInput(config.journeyDate, dateNode);

    var scalarMappings = [
      { key: "login_user", value: config.loginManually ? "" : config.username },
      { key: "login_pass", value: config.loginManually ? "" : config.password },
      { key: "security_ans", value: config.securityAnswer },
      { key: "src_station", value: config.srcStation },
      { key: "dst_station", value: config.dstStation },
      { key: "boarding_station", value: config.boardingStation },
      { key: "journey_date", value: formattedJourneyDate },
      { key: "train_no", value: config.trainNumber },
      { key: "quota_select", value: config.quota },
      { key: "class_select", value: config.travelClass },
      { key: "gst_number", value: config.gstin },
      { key: "payment_method", value: config.upiApp || config.paymentMode },
      { key: "upi_vpa", value: config.upiVpa }
    ];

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
        report.skippedKeys.push(item.key);
      }
    }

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

    // Focus captcha field automatically when present and empty (manual user entry)
    var captchaEl = resolveField(scope, selectors, "login_captcha");
    if (captchaEl && !captchaEl.value && document.activeElement !== captchaEl) {
      try {
        captchaEl.focus();
      } catch (_err) {}
    }

    fillPassengers(scope, config, selectors, report);
    fillChildren(scope, config, selectors, report);
    applyPassengerExtras(scope, config, report);
    autoSelectTrainAndClass(scope, config, report);
    applyPaymentSelection(scope, config, report);

    if (!globalScope.__TATKAL_SIMULATOR_MODE__) {
      ensureSpaObserver(scope);
    }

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

    targetNode.addEventListener(
      "input",
      function (ev) {
        if (ev && ev.isTrusted && ev.target && ev.target.setAttribute) {
          ev.target.setAttribute("data-user-edited", "true");
        }
      },
      true
    );

    var debounceTimer = null;
    var observer = new MutationObserver(function (mutations) {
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
        if (globalScope.__tatkalLastConfig && globalScope.__tatkalLastSelectors) {
          runAutoFill(
            globalScope.__tatkalLastConfig,
            globalScope.__tatkalLastSelectors,
            document
          );
        }
      }, 280);
    });

    observer.observe(targetNode, { childList: true, subtree: true });
  }

  globalScope.runAutoFill = runAutoFill;
  globalScope.triggerAvailabilityClick = triggerAvailabilityClick;
})(typeof window !== "undefined" ? window : globalThis);
