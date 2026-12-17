(function (globalScope) {
  "use strict";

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

  function queryFirst(scope, selector) {
    if (!selector || typeof selector !== "string") return null;
    try {
      return scope.querySelector(selector);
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

  function dispatchAngularEvents(target) {
    var events = ["input", "change", "blur"];
    for (var i = 0; i < events.length; i++) {
      try {
        target.dispatchEvent(new Event(events[i], { bubbles: true, cancelable: true }));
      } catch (_err) {
        // Fallback for older WebView DOM environments
      }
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

  function setInputValue(el, rawValue) {
    if (!el || rawValue === undefined || rawValue === null) return false;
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

    // Never overwrite a field the user is currently typing in
    var doc = target.ownerDocument || document;
    if (doc.activeElement === target && target.getAttribute("data-user-edited") === "true") {
      return false;
    }

    if (tag === "select") {
      return setSelectValue(target, valueStr);
    }

    if (tag === "p-dropdown") {
      return setPrimeDropdownValue(target, valueStr);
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

  function setSelectValue(selectEl, desiredValue) {
    if (!selectEl || !selectEl.options) return false;
    var lowerDesired = String(desiredValue).trim().toLowerCase();
    var matchedValue = null;

    for (var i = 0; i < selectEl.options.length; i++) {
      var opt = selectEl.options[i];
      var optVal = (opt.value || "").trim().toLowerCase();
      var optText = (opt.textContent || "").trim().toLowerCase();
      if (optVal === lowerDesired || optText === lowerDesired) {
        matchedValue = opt.value;
        break;
      }
    }

    if (matchedValue === null) {
      for (var j = 0; j < selectEl.options.length; j++) {
        var partialOpt = selectEl.options[j];
        var pVal = (partialOpt.value || "").trim().toLowerCase();
        var pText = (partialOpt.textContent || "").trim().toLowerCase();
        if (pVal.indexOf(lowerDesired) !== -1 || pText.indexOf(lowerDesired) !== -1) {
          matchedValue = partialOpt.value;
          break;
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

  function setPrimeDropdownValue(dropdownEl, desiredValue) {
    if (!dropdownEl) return false;
    var innerSelect = dropdownEl.querySelector("select");
    if (innerSelect) {
      return setSelectValue(innerSelect, desiredValue);
    }

    var labelEl = dropdownEl.querySelector(".p-dropdown-label, .ui-dropdown-label");
    if (labelEl && (labelEl.textContent || "").trim().toLowerCase() === desiredValue.toLowerCase()) {
      return false;
    }

    var trigger = dropdownEl.querySelector(".p-dropdown-trigger, .ui-dropdown-trigger") || dropdownEl;
    trigger.click();

    var doc = dropdownEl.ownerDocument || document;
    var items = doc.querySelectorAll(".p-dropdown-item, .ui-dropdown-item, li[role='option']");
    var lowerDesired = desiredValue.trim().toLowerCase();
    for (var i = 0; i < items.length; i++) {
      var itemText = (items[i].textContent || "").trim().toLowerCase();
      if (itemText === lowerDesired || itemText.indexOf(lowerDesired) !== -1) {
        items[i].click();
        dropdownEl.setAttribute("data-autofilled", "true");
        return true;
      }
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

  function fillPassengers(scope, config, selectors, report) {
    var passengers = Array.isArray(config.passengers) ? config.passengers : [];
    if (passengers.length === 0) return;

    var nameNodes = queryAll(scope, selectors.psgn_name);
    if (nameNodes.length === 0) return;

    var missingRows = passengers.length - nameNodes.length;
    var addButton = queryFirst(scope, selectors.add_psgn_btn);

    if (missingRows > 0 && addButton) {
      var clicksRemaining = missingRows;
      var stepAddRow = function () {
        if (clicksRemaining > 0) {
          addButton.click();
          report.clickedActions.push("add_psgn_btn");
          clicksRemaining--;
          setTimeout(stepAddRow, 140);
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
    var nameNodes = queryAll(scope, selectors.psgn_name);
    var ageNodes = queryAll(scope, selectors.psgn_age);
    var genderNodes = queryAll(scope, selectors.psgn_gender);
    var berthNodes = queryAll(scope, selectors.psgn_berth);
    var mealNodes = queryAll(scope, selectors.psgn_meal);
    var natNodes = queryAll(scope, selectors.psgn_nationality);

    for (var i = 0; i < passengers.length; i++) {
      var psgn = passengers[i] || {};
      if (nameNodes[i] && psgn.name && setInputValue(nameNodes[i], psgn.name)) {
        report.filledFields.push("psgn_name[" + i + "]");
      }
      if (ageNodes[i] && psgn.age !== undefined && setInputValue(ageNodes[i], psgn.age)) {
        report.filledFields.push("psgn_age[" + i + "]");
      }
      if (genderNodes[i] && psgn.gender && setInputValue(genderNodes[i], psgn.gender)) {
        report.filledFields.push("psgn_gender[" + i + "]");
      }
      if (berthNodes[i] && psgn.berth && setInputValue(berthNodes[i], psgn.berth)) {
        report.filledFields.push("psgn_berth[" + i + "]");
      }
      if (mealNodes[i] && psgn.meal && setInputValue(mealNodes[i], psgn.meal)) {
        report.filledFields.push("psgn_meal[" + i + "]");
      }
      if (natNodes[i] && psgn.nationality && setInputValue(natNodes[i], psgn.nationality)) {
        report.filledFields.push("psgn_nationality[" + i + "]");
      }
    }
  }

  function fillChildren(scope, config, selectors, report) {
    var children = Array.isArray(config.children) ? config.children : [];
    if (children.length === 0) return;

    var childNameNodes = queryAll(scope, selectors.child_name);
    var addChildBtn = queryFirst(scope, selectors.add_child_btn);
    var missingRows = children.length - childNameNodes.length;

    if (missingRows > 0 && addChildBtn) {
      var remaining = missingRows;
      var stepChild = function () {
        if (remaining > 0) {
          addChildBtn.click();
          report.clickedActions.push("add_child_btn");
          remaining--;
          setTimeout(stepChild, 140);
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
    var nameNodes = queryAll(scope, selectors.child_name);
    var ageNodes = queryAll(scope, selectors.child_age);
    var genderNodes = queryAll(scope, selectors.child_gender);

    for (var i = 0; i < children.length; i++) {
      var child = children[i] || {};
      if (nameNodes[i] && child.name && setInputValue(nameNodes[i], child.name)) {
        report.filledFields.push("child_name[" + i + "]");
      }
      if (ageNodes[i] && child.age !== undefined && setInputValue(ageNodes[i], child.age)) {
        report.filledFields.push("child_age[" + i + "]");
      }
      if (genderNodes[i] && child.gender && setInputValue(genderNodes[i], child.gender)) {
        report.filledFields.push("child_gender[" + i + "]");
      }
    }
  }

  /**
   * Executes dynamic auto-fill reading every selector exclusively from savedSelectorsJson.
   */
  function runAutoFill(userConfigInput, savedSelectorsInput, rootScope) {
    var config = parseJsonInput(userConfigInput);
    var selectors = parseJsonInput(savedSelectorsInput);
    var scope = rootScope || document;

    // Keep latest payload cached so the SPA MutationObserver uses fresh config & selectors
    globalScope.__tatkalLastConfig = config;
    globalScope.__tatkalLastSelectors = selectors;

    var report = {
      filledFields: [],
      clickedActions: [],
      skippedKeys: []
    };

    var formattedJourneyDate = config.journeyDate;
    if (formattedJourneyDate && selectors.journey_date) {
      var dateNode = queryFirst(scope, selectors.journey_date);
      var innerDateInput =
        dateNode && dateNode.tagName && dateNode.tagName.toLowerCase().indexOf("p-") === 0
          ? dateNode.querySelector("input")
          : dateNode;
      if (
        innerDateInput &&
        (innerDateInput.getAttribute("type") || "").toLowerCase() !== "date" &&
        /^\d{4}-\d{2}-\d{2}$/.test(String(formattedJourneyDate).trim())
      ) {
        var parts = String(formattedJourneyDate).trim().split("-");
        formattedJourneyDate = parts[2] + "/" + parts[1] + "/" + parts[0];
      }
    }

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
      var selector = selectors[item.key];
      if (!selector || item.value === undefined || item.value === null || item.value === "") {
        report.skippedKeys.push(item.key);
        continue;
      }

      var node = queryFirst(scope, selector);
      if (node && setInputValue(node, item.value)) {
        report.filledFields.push(item.key);
      } else {
        report.skippedKeys.push(item.key);
      }
    }

    if (selectors.auto_upgrade_chk && typeof config.autoUpgrade === "boolean") {
      var upgradeNode = queryFirst(scope, selectors.auto_upgrade_chk);
      if (upgradeNode && setCheckboxValue(upgradeNode, config.autoUpgrade)) {
        report.filledFields.push("auto_upgrade_chk");
      }
    }

    if (selectors.confirm_berth_chk && typeof config.bookOnlyConfirm === "boolean") {
      var confirmNode = queryFirst(scope, selectors.confirm_berth_chk);
      if (confirmNode && setCheckboxValue(confirmNode, config.bookOnlyConfirm)) {
        report.filledFields.push("confirm_berth_chk");
      }
    }

    // Focus captcha field automatically when present and empty
    if (selectors.login_captcha) {
      var captchaEl = queryFirst(scope, selectors.login_captcha);
      if (captchaEl && !captchaEl.value && document.activeElement !== captchaEl) {
        captchaEl.focus();
      }
    }

    // Multi-passenger & Child dynamic rows
    fillPassengers(scope, config, selectors, report);
    fillChildren(scope, config, selectors, report);

    // Install SPA MutationObserver automatically inside Android WebView
    if (!globalScope.__TATKAL_SIMULATOR_MODE__) {
      ensureSpaObserver(scope);
    }

    return report;
  }

  function triggerAvailabilityClick(savedSelectorsInput, rootScope) {
    var selectors = parseJsonInput(savedSelectorsInput);
    var scope = rootScope || document;
    var btn = selectors.search_trains_btn ? queryFirst(scope, selectors.search_trains_btn) : null;
    if (btn && typeof btn.click === "function") {
      btn.click();
      return true;
    }
    return false;
  }

  function ensureSpaObserver(scope) {
    if (globalScope.__tatkalSpaObserverInstalled) return;
    var targetNode = (scope && scope.body) || document.body;
    if (!targetNode || typeof MutationObserver === "undefined") return;

    globalScope.__tatkalSpaObserverInstalled = true;

    // Mark user-edited fields so observer never overrides manual Captcha/OTP input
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
