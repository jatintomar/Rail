(function (globalScope) {
  "use strict";

  var AUTO_ID_REGEX = /^(pr_id_|mat-input-|ng-)/i;

  function escapeCssAttribute(value) {
    return String(value).replace(/\\/g, "\\\\").replace(/"/g, '\\"');
  }

  function escapeCssIdentifier(id) {
    if (typeof CSS !== "undefined" && typeof CSS.escape === "function") {
      return CSS.escape(id);
    }
    return String(id).replace(/([!"#$%&'()*+,.\/:;<=>?@[\\\]^`{|}~])/g, "\\$1");
  }

  function isElementVisible(el, doc) {
    if (!el || el.nodeType !== 1) return false;
    var tag = el.tagName.toLowerCase();
    if (tag === "input" && (el.getAttribute("type") || "").toLowerCase() === "hidden") {
      return false;
    }
    if (el.disabled) return false;

    var win = doc.defaultView || window;
    var style = win.getComputedStyle(el);
    if (
      style.display === "none" ||
      style.visibility === "hidden" ||
      parseFloat(style.opacity || "1") === 0
    ) {
      return false;
    }

    var rect = el.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) return true;
    if (el.getClientRects().length > 0) return true;

    // Custom Angular component hosts (p-dropdown, p-autocomplete, p-calendar) default to display:inline
    if (tag === "p-dropdown" || tag === "p-autocomplete" || tag === "p-calendar") {
      var child = el.querySelector("input, select, div, span");
      if (child) {
        var childRect = child.getBoundingClientRect();
        if (childRect.width > 0 && childRect.height > 0) return true;
      }
    }
    return false;
  }

  function getAttrCaseInsensitive(el, targetName) {
    if (!el || !el.attributes) return "";
    var direct = el.getAttribute(targetName);
    if (direct !== null && direct.trim() !== "") return direct.trim();
    var lowerTarget = targetName.toLowerCase();
    for (var i = 0; i < el.attributes.length; i++) {
      var attr = el.attributes[i];
      if (attr.name.toLowerCase() === lowerTarget && attr.value.trim() !== "") {
        return attr.value.trim();
      }
    }
    return "";
  }

  /**
   * Generates the most stable CSS selector in strict priority order:
   * 1) [formcontrolname="..."]
   * 2) [placeholder="..."]
   * 3) [aria-label="..."]
   * 4) [name="..."]
   * 5) Semantic #id (strictly ignoring /^(pr_id_|mat-input-|ng-)/i)
   */
  function generateStableSelector(el) {
    var wrapper = el.closest ? el.closest("p-dropdown, p-autocomplete, p-calendar") : null;
    var primary = el;

    // 1. [formcontrolname="..."]
    var fcn =
      getAttrCaseInsensitive(primary, "formcontrolname") ||
      (wrapper ? getAttrCaseInsensitive(wrapper, "formcontrolname") : "");
    if (fcn) {
      return {
        selector: '[formcontrolname="' + escapeCssAttribute(fcn) + '"]',
        tier: "1. [formcontrolname]"
      };
    }

    // 2. [placeholder="..."]
    var placeholder =
      getAttrCaseInsensitive(primary, "placeholder") ||
      (wrapper ? getAttrCaseInsensitive(wrapper, "placeholder") : "");
    if (placeholder) {
      return {
        selector: '[placeholder="' + escapeCssAttribute(placeholder) + '"]',
        tier: "2. [placeholder]"
      };
    }

    // 3. [aria-label="..."]
    var ariaLabel =
      getAttrCaseInsensitive(primary, "aria-label") ||
      (wrapper ? getAttrCaseInsensitive(wrapper, "aria-label") : "");
    if (ariaLabel) {
      return {
        selector: '[aria-label="' + escapeCssAttribute(ariaLabel) + '"]',
        tier: "3. [aria-label]"
      };
    }

    // 4. [name="..."]
    var nameAttr =
      getAttrCaseInsensitive(primary, "name") ||
      (wrapper ? getAttrCaseInsensitive(wrapper, "name") : "");
    if (nameAttr) {
      return {
        selector: '[name="' + escapeCssAttribute(nameAttr) + '"]',
        tier: "4. [name]"
      };
    }

    // 5. Semantic #id (reject auto-generated pr_id_, mat-input-, ng- IDs)
    var candidateIds = [primary.id || "", wrapper && wrapper.id ? wrapper.id : ""];
    for (var i = 0; i < candidateIds.length; i++) {
      var idVal = candidateIds[i].trim();
      if (idVal && !AUTO_ID_REGEX.test(idVal)) {
        return {
          selector: "#" + escapeCssIdentifier(idVal),
          tier: "5. Semantic #id"
        };
      }
    }

    if (
      primary.tagName.toLowerCase() === "button" &&
      (getAttrCaseInsensitive(primary, "type") || "").toLowerCase() === "submit"
    ) {
      return {
        selector: 'button[type="submit"]',
        tier: "5b. button[type=submit]"
      };
    }

    return null;
  }

  function extractContextSignal(el, doc, rootContainer) {
    var parts = [];
    var attrs = ["formcontrolname", "placeholder", "aria-label", "name", "type", "title"];
    for (var i = 0; i < attrs.length; i++) {
      var v = getAttrCaseInsensitive(el, attrs[i]);
      if (v) parts.push(v);
    }

    if (el.id && !AUTO_ID_REGEX.test(el.id)) {
      parts.push(el.id);
    }

    // Associated <label for="...">
    if (el.id) {
      try {
        var scope = rootContainer || doc;
        var labelFor = scope.querySelector('label[for="' + escapeCssAttribute(el.id) + '"]');
        if (labelFor && labelFor.textContent) {
          parts.push(labelFor.textContent);
        }
      } catch (_err) {
        // Ignore invalid CSS escapes in legacy IDs
      }
    }

    // Wrapping <label> or nearby form field label
    var parentLabel = el.closest ? el.closest("label") : null;
    if (parentLabel && parentLabel.textContent) {
      parts.push(parentLabel.textContent);
    }

    var fieldContainer = el.closest
      ? el.closest(".p-field, .field, .form-group, .mat-form-field, mat-form-field, .passenger-row, tr, td")
      : null;
    if (fieldContainer) {
      var nearbyLabel = fieldContainer.querySelector("label, .field-label, mat-label");
      if (nearbyLabel && nearbyLabel.textContent) {
        parts.push(nearbyLabel.textContent);
      }
    } else if (el.parentElement) {
      var parentLbl = el.parentElement.querySelector("label, span, p");
      if (parentLbl && parentLbl.textContent && parentLbl.textContent.length < 55) {
        parts.push(parentLbl.textContent);
      } else if (el.parentElement.parentElement) {
        var grandLbl = el.parentElement.parentElement.querySelector("label");
        if (grandLbl && grandLbl.textContent && grandLbl.textContent.length < 55) {
          parts.push(grandLbl.textContent);
        }
      }
    }

    var wrapper = el.closest ? el.closest("p-dropdown, p-autocomplete, p-calendar") : null;
    if (wrapper) {
      for (var j = 0; j < attrs.length; j++) {
        var wv = getAttrCaseInsensitive(wrapper, attrs[j]);
        if (wv) parts.push(wv);
      }
    }

    var tag = el.tagName.toLowerCase();
    if (tag === "button" || tag === "p-dropdown") {
      var text = (el.innerText || el.textContent || "").trim();
      if (text) parts.push(text);
    }

    return parts.join(" ").replace(/\s+/g, " ").trim().toLowerCase();
  }

  function classifyLogicalKey(el, signal) {
    var tag = el.tagName.toLowerCase();
    var inputType = (getAttrCaseInsensitive(el, "type") || "").toLowerCase();
    var isButton = tag === "button" || inputType === "submit" || inputType === "button";

    if (isButton) {
      if (/(add\s*infant|add\s*child|\+\s*add\s*infant)/i.test(signal)) {
        return "add_child_btn";
      }
      if (/(add\s*passenger|\+\s*add\s*passenger|add\s*psgn)/i.test(signal) && !/infant/i.test(signal)) {
        return "add_psgn_btn";
      }
      if (/(search\s*trains|availability|find\s*trains|check\s*availability)/i.test(signal)) {
        return "search_trains_btn";
      }
      if (/(pay\s*&\s*book|make\s*payment|proceed\s*to\s*pay|verify\s*and\s*pay|\bpay\s*now\b|\bpay\b)/i.test(signal)) {
        return "pay_btn";
      }
      if (/(sign\s*in|log\s*in|\blogin\b|\bsubmit\b)/i.test(signal) && !/search/i.test(signal)) {
        return "login_submit";
      }
      return null;
    }

    if (inputType === "password" || /(password|passwd|\bpwd\b|passcode)/i.test(signal) || (/\bpass\b/i.test(signal) && !/passenger/i.test(signal))) {
      return "login_pass";
    }

    if (/(captcha|nlpanswer|security\s*code|verification\s*code)/i.test(signal)) {
      return "login_captcha";
    }

    if (/(security\s*answer|security\s*question|secret\s*answer)/i.test(signal)) {
      return "security_ans";
    }

    if (/(auto\s*upgradation|auto\s*upgrade)/i.test(signal)) {
      return "auto_upgrade_chk";
    }

    if (/(book\s*only\s*if\s*confirm|confirm\s*berth)/i.test(signal)) {
      return "confirm_berth_chk";
    }

    if (/(gstin|gst\s*number|gst\s*no|company\s*gst)/i.test(signal)) {
      return "gst_number";
    }

    if (/(payment\s*method|upi\s*app|payment\s*mode|pay\s*via)/i.test(signal)) {
      return "payment_method";
    }

    if (/(upi|vpa|virtual\s*payment|@ok|upi\s*id)/i.test(signal)) {
      return "upi_vpa";
    }

    if (/(infant\s*name|child\s*name|infantname|childname)/i.test(signal)) {
      return "child_name";
    }

    if (/(infant\s*age|child\s*age|infantage|childage)/i.test(signal)) {
      return "child_age";
    }

    if (/(infant\s*gender|child\s*gender|infantgender|childgender)/i.test(signal)) {
      return "child_gender";
    }

    if (/(passenger\s*name|psgnname|psgn\s*name|pax\s*name|full\s*name|govt\.?\s*id|government\s*id)/i.test(signal)) {
      return "psgn_name";
    }

    if (/(passenger\s*age|psgnage|psgn\s*age|\bage\b)/i.test(signal)) {
      return "psgn_age";
    }

    if (/(gender|\bsex\b|psgngender|psgn\s*gender)/i.test(signal)) {
      return "psgn_gender";
    }

    if (/(berth|berth\s*choice|seat\s*preference|psgnberth|preference)/i.test(signal)) {
      return "psgn_berth";
    }

    if (/(meal|food\s*choice|catering|veg\s*\/\s*non)/i.test(signal)) {
      return "psgn_meal";
    }

    if (/(nationality|country)/i.test(signal)) {
      return "psgn_nationality";
    }

    if (/(boarding\s*station|boarding\s*stn|boardingstation)/i.test(signal)) {
      return "boarding_station";
    }

    if (/(train\s*number|train\s*no|trainno)/i.test(signal)) {
      return "train_no";
    }

    if (/(quota|journeyquota|tatkal|general\s*quota)/i.test(signal)) {
      return "quota_select";
    }

    if (/(journey\s*class|travel\s*class|\bclass\b|coach\s*type)/i.test(signal)) {
      return "class_select";
    }

    if (/(userid|username|user\s*name|user\s*id|login\s*id|\buser\b)/i.test(signal) && !/passenger/i.test(signal)) {
      return "login_user";
    }

    if (/(from\s*station|origin|source\s*station|\bsrc\b|\bfrom\b)/i.test(signal)) {
      return "src_station";
    }

    if (/(to\s*station|destination|\bdst\b|\bdest\b|\bto\b)/i.test(signal)) {
      return "dst_station";
    }

    if (inputType === "date" || /(journey\s*date|\bjdate\b|dd\/mm\/yyyy|travel\s*date|\bdate\b)/i.test(signal)) {
      return "journey_date";
    }

    // Fallback check for generic "name" inside passenger forms
    if (/\bname\b/i.test(signal) && !/(user|login|station|bank)/i.test(signal)) {
      return "psgn_name";
    }

    return null;
  }

  function scanAngularDom(rootElement) {
    var doc = (rootElement && rootElement.ownerDocument) || document;
    var scope = rootElement || doc;
    var candidates = scope.querySelectorAll("input, select, p-dropdown, p-autocomplete, p-calendar, button");

    var detectedMap = {};
    var trace = [];
    var seenElements = new Set();

    for (var i = 0; i < candidates.length; i++) {
      var el = candidates[i];
      if (seenElements.has(el)) continue;

      // If this <input> sits inside a PrimeNG host, coordinate with host
      var host = el.closest ? el.closest("p-dropdown, p-autocomplete, p-calendar") : null;
      if (host && host !== el && seenElements.has(host)) {
        continue;
      }

      if (!isElementVisible(el, doc)) continue;

      var signal = extractContextSignal(el, doc, scope);
      var logicalKey = classifyLogicalKey(el, signal);
      if (!logicalKey) continue;

      // Record any auto-generated IDs that were explicitly ignored
      var ignoredAutoId = null;
      var rawId = el.id || (host && host.id ? host.id : "");
      if (rawId && AUTO_ID_REGEX.test(rawId)) {
        ignoredAutoId = rawId;
      }

      var result = generateStableSelector(el);
      if (!result) continue;

      seenElements.add(el);
      if (host) seenElements.add(host);

      if (!detectedMap[logicalKey]) {
        detectedMap[logicalKey] = result.selector;
        trace.push({
          key: logicalKey,
          selector: result.selector,
          tier: result.tier,
          tag: el.tagName.toLowerCase(),
          ignoredAutoId: ignoredAutoId
        });
      }
    }

    return {
      detectedMap: detectedMap,
      trace: trace
    };
  }

  globalScope.scanAngularDom = scanAngularDom;

  // Automatic execution path when injected into Android WebView
  if (!globalScope.__TATKAL_SIMULATOR_MODE__) {
    var scanOutput = scanAngularDom(document);
    var payload = JSON.stringify(scanOutput.detectedMap);
    if (
      globalScope.AndroidBridge &&
      typeof globalScope.AndroidBridge.onSelectorsScanned === "function"
    ) {
      globalScope.AndroidBridge.onSelectorsScanned(payload);
    }
  }
})(typeof window !== "undefined" ? window : globalThis);
