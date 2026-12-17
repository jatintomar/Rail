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

  function readElementValue(el) {
    if (!el) return "";
    var tag = el.tagName ? el.tagName.toLowerCase() : "";

    if (tag === "p-autocomplete" || tag === "p-calendar") {
      var innerInput = el.querySelector("input");
      if (innerInput && typeof innerInput.value === "string") {
        return innerInput.value.trim();
      }
    }

    if (tag === "p-dropdown") {
      var innerSelect = el.querySelector("select");
      if (innerSelect && typeof innerSelect.value === "string" && innerSelect.value.trim() !== "") {
        return innerSelect.value.trim();
      }
      var dataVal = el.getAttribute("data-value");
      if (dataVal && dataVal.trim() !== "") {
        return dataVal.trim();
      }
      var labelEl = el.querySelector(".p-dropdown-label, .ui-dropdown-label");
      if (labelEl && labelEl.textContent) {
        var txt = labelEl.textContent.trim();
        if (txt && !/^(select|choose|all classes|no preference)/i.test(txt)) {
          return txt;
        }
      }
    }

    if (tag === "select") {
      var val = (el.value || "").trim();
      if (val !== "") return val;
      if (el.selectedIndex >= 0 && el.options && el.options[el.selectedIndex]) {
        var opt = el.options[el.selectedIndex];
        return (opt.value || "").trim();
      }
      return "";
    }

    if (tag === "input" && (el.getAttribute("type") || "").toLowerCase() === "checkbox") {
      return Boolean(el.checked);
    }

    if (typeof el.value === "string") {
      return el.value.trim();
    }

    return "";
  }

  function normalizeDateValue(raw) {
    if (!raw || typeof raw !== "string") return "";
    var trimmed = raw.trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
      return trimmed;
    }
    var slashMatch = trimmed.match(/^(\d{2})[\/\-](\d{2})[\/\-](\d{4})$/);
    if (slashMatch) {
      return slashMatch[3] + "-" + slashMatch[2] + "-" + slashMatch[1];
    }
    return trimmed;
  }

  /**
   * Captures current field values from the active webpage using savedSelectors
   * merged with live scanner.js heuristics so "Save from Website" works even
   * before manual scanning on https://www.irctc.co.in/eticket/train-search.
   */
  function captureFormFromDom(savedSelectorsInput, rootScope) {
    var scope = rootScope || document;
    var savedSelectors = parseJsonInput(savedSelectorsInput);
    var effectiveSelectors = {};
    var key;

    for (key in savedSelectors) {
      if (Object.prototype.hasOwnProperty.call(savedSelectors, key) && savedSelectors[key]) {
        effectiveSelectors[key] = savedSelectors[key];
      }
    }

    // Merge live DOM scan results so newly encountered inputs on the page are captured too
    if (typeof globalScope.scanAngularDom === "function") {
      try {
        var scanOut = globalScope.scanAngularDom(scope);
        if (scanOut && scanOut.detectedMap) {
          for (key in scanOut.detectedMap) {
            if (
              Object.prototype.hasOwnProperty.call(scanOut.detectedMap, key) &&
              scanOut.detectedMap[key]
            ) {
              // Prefer live visible element selector when current saved selector has no match on page
              var existingEl = effectiveSelectors[key] ? queryFirst(scope, effectiveSelectors[key]) : null;
              if (!existingEl) {
                effectiveSelectors[key] = scanOut.detectedMap[key];
              }
            }
          }
        }
      } catch (_err) {
        // Proceed with savedSelectors only
      }
    }

    var capturedData = {};
    var capturedKeys = [];

    var scalarMap = [
      { selectorKey: "login_user", profileKey: "username" },
      { selectorKey: "login_pass", profileKey: "password" },
      { selectorKey: "security_ans", profileKey: "securityAnswer" },
      { selectorKey: "src_station", profileKey: "srcStation" },
      { selectorKey: "dst_station", profileKey: "dstStation" },
      { selectorKey: "boarding_station", profileKey: "boardingStation" },
      { selectorKey: "journey_date", profileKey: "journeyDate", isDate: true },
      { selectorKey: "train_no", profileKey: "trainNumber" },
      { selectorKey: "quota_select", profileKey: "quota" },
      { selectorKey: "class_select", profileKey: "travelClass" },
      { selectorKey: "gst_number", profileKey: "gstin" },
      { selectorKey: "payment_method", profileKey: "upiApp" },
      { selectorKey: "upi_vpa", profileKey: "upiVpa" }
    ];

    function readBetaCardValue(labelRegex, oppRegex) {
      var blocks = scope.querySelectorAll("div, button, [role='button']");
      var bestText = "";
      var bestArea = 999999999;
      for (var bi = 0; bi < blocks.length; bi++) {
        var blk = blocks[bi];
        if (blk.closest && blk.closest("header, nav, app-header, [role='dialog'], .cdk-overlay-pane")) continue;
        var rect = blk.getBoundingClientRect ? blk.getBoundingClientRect() : null;
        if (rect && (rect.width < 100 || rect.height < 30 || rect.height > 150)) continue;
        var raw = (blk.innerText || blk.textContent || "").replace(/\s+/g, " ").trim();
        if (!raw || raw.length > 140 || !labelRegex.test(raw)) continue;
        if (oppRegex && oppRegex.test(raw.split(/\s+/).slice(0, 3).join(" "))) continue;
        var area = rect ? rect.width * rect.height : raw.length;
        if (area < bestArea) {
          bestArea = area;
          bestText = raw;
        }
      }
      if (!bestText) return "";
      return bestText.replace(labelRegex, "").trim();
    }

    for (var i = 0; i < scalarMap.length; i++) {
      var item = scalarMap[i];
      var sel = effectiveSelectors[item.selectorKey];
      var node = sel ? queryFirst(scope, sel) : null;
      var val = node ? readElementValue(node) : "";

      if ((!val || val === "") && item.selectorKey === "src_station") {
        val = readBetaCardValue(/^from\b/i, /\bto\b|destination/i);
      } else if ((!val || val === "") && item.selectorKey === "dst_station") {
        val = readBetaCardValue(/^to\b/i, /\bfrom\b|origin/i);
      } else if ((!val || val === "") && item.selectorKey === "quota_select") {
        val = readBetaCardValue(/^quota\b/i, /from|to|date|concession/i);
      }

      if (typeof val === "string" && val !== "") {
        if (item.isDate) {
          val = normalizeDateValue(val);
        }
        capturedData[item.profileKey] = val;
        capturedKeys.push(item.profileKey);
      }
    }

    if (effectiveSelectors.auto_upgrade_chk) {
      var upgradeNode = queryFirst(scope, effectiveSelectors.auto_upgrade_chk);
      if (upgradeNode) {
        var upgradeInput =
          upgradeNode.tagName.toLowerCase() === "input"
            ? upgradeNode
            : upgradeNode.querySelector("input[type='checkbox']");
        if (upgradeInput) {
          capturedData.autoUpgrade = Boolean(upgradeInput.checked);
          capturedKeys.push("autoUpgrade");
        }
      }
    }

    if (effectiveSelectors.confirm_berth_chk) {
      var confirmNode = queryFirst(scope, effectiveSelectors.confirm_berth_chk);
      if (confirmNode) {
        var confirmInput =
          confirmNode.tagName.toLowerCase() === "input"
            ? confirmNode
            : confirmNode.querySelector("input[type='checkbox']");
        if (confirmInput) {
          capturedData.bookOnlyConfirm = Boolean(confirmInput.checked);
          capturedKeys.push("bookOnlyConfirm");
        }
      }
    }

    // Capture multi-passenger rows if present on the active page
    var nameNodes = queryAll(scope, effectiveSelectors.psgn_name);
    var ageNodes = queryAll(scope, effectiveSelectors.psgn_age);
    var genderNodes = queryAll(scope, effectiveSelectors.psgn_gender);
    var berthNodes = queryAll(scope, effectiveSelectors.psgn_berth);
    var mealNodes = queryAll(scope, effectiveSelectors.psgn_meal);
    var natNodes = queryAll(scope, effectiveSelectors.psgn_nationality);

    var maxRows = Math.max(nameNodes.length, ageNodes.length);
    var passengers = [];
    for (var r = 0; r < maxRows; r++) {
      var pName = nameNodes[r] ? String(readElementValue(nameNodes[r]) || "") : "";
      var pAgeRaw = ageNodes[r] ? String(readElementValue(ageNodes[r]) || "") : "";
      var pGender = genderNodes[r] ? String(readElementValue(genderNodes[r]) || "") : "";
      var pBerth = berthNodes[r] ? String(readElementValue(berthNodes[r]) || "") : "";
      var pMeal = mealNodes[r] ? String(readElementValue(mealNodes[r]) || "") : "";
      var pNat = natNodes[r] ? String(readElementValue(natNodes[r]) || "") : "";

      if (pName || pAgeRaw) {
        var ageNum = parseInt(pAgeRaw, 10);
        passengers.push({
          name: pName,
          age: isNaN(ageNum) ? 25 : ageNum,
          optBerth: true,
          gender: pGender || "M",
          berth: pBerth || "LB",
          meal: pMeal || "V",
          concession: "NO",
          bedRoll: false,
          nationality: pNat || "India"
        });
      }
    }

    if (passengers.length > 0) {
      capturedData.passengers = passengers;
      capturedKeys.push("passengers(" + passengers.length + ")");
    }

    var childNameNodes = queryAll(scope, effectiveSelectors.child_name);
    var childAgeNodes = queryAll(scope, effectiveSelectors.child_age);
    var childGenderNodes = queryAll(scope, effectiveSelectors.child_gender);
    var maxChildRows = Math.max(childNameNodes.length, childAgeNodes.length);
    var children = [];
    for (var c = 0; c < maxChildRows; c++) {
      var cName = childNameNodes[c] ? String(readElementValue(childNameNodes[c]) || "") : "";
      var cAgeRaw = childAgeNodes[c] ? String(readElementValue(childAgeNodes[c]) || "") : "";
      var cGender = childGenderNodes[c] ? String(readElementValue(childGenderNodes[c]) || "") : "";
      if (cName) {
        var cAgeNum = parseInt(cAgeRaw, 10);
        children.push({
          name: cName,
          age: isNaN(cAgeNum) ? 2 : cAgeNum,
          gender: cGender || "M"
        });
      }
    }
    if (children.length > 0) {
      capturedData.children = children;
      capturedKeys.push("children(" + children.length + ")");
    }

    return {
      capturedData: capturedData,
      capturedCount: capturedKeys.length,
      capturedKeys: capturedKeys
    };
  }

  globalScope.captureFormFromDom = captureFormFromDom;

  // Automatic execution path when injected into Android WebView
  if (!globalScope.__TATKAL_SIMULATOR_MODE__) {
    var selectorsSeed = globalScope.__tatkalCaptureSelectors || {};
    var result = captureFormFromDom(selectorsSeed, document);
    var payload = JSON.stringify(result.capturedData);
    if (
      globalScope.AndroidBridge &&
      typeof globalScope.AndroidBridge.onFormCaptured === "function"
    ) {
      globalScope.AndroidBridge.onFormCaptured(payload);
    }
  }
})(typeof window !== "undefined" ? window : globalThis);
