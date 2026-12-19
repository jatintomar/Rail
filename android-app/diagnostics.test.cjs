const assert = require("node:assert/strict");
const vm = require("node:vm");
const fs = require("node:fs");

const afSource = fs.readFileSync(__dirname + "/app/src/main/assets/autofill.js", "utf8");

// 1. Autofill backupClass & AndroidBridge step/captcha hook assertions
(function verifyAutofillBackupClass() {
  const afSteps = [];
  let clicked3A = false;
  let clicked2A = false;
  const bodyNode = { nodeType: 1, tagName: "BODY", innerText: "12155 BHOPAL EXP" };
  const panelNode = {
    nodeType: 1,
    tagName: "DIV",
    innerText: "12155 BHOPAL EXP\n3A WL 12 Book\n2A AVAILABLE-0005 Book",
    parentElement: bodyNode,
    querySelectorAll: () => [],
  };
  const tile3A = {
    nodeType: 1,
    tagName: "DIV",
    innerText: "3A WL 12 Book",
    parentElement: panelNode,
    querySelectorAll: () => [],
  };
  const tile2A = {
    nodeType: 1,
    tagName: "DIV",
    innerText: "2A AVAILABLE-0005 Book",
    parentElement: panelNode,
    querySelectorAll: () => [],
  };
  const makeBtn = (text, parent, onClick) => ({
    nodeType: 1,
    tagName: "BUTTON",
    innerText: text,
    textContent: text,
    disabled: false,
    parentElement: parent,
    ownerDocument: null,
    getAttribute: () => null,
    setAttribute: () => {},
    removeAttribute: () => {},
    matches: () => false,
    closest: () => null,
    getClientRects: () => [1],
    getBoundingClientRect: () => ({ width: 100, height: 40, top: 10, right: 110, bottom: 50, left: 10 }),
    querySelector: () => null,
    querySelectorAll: () => [],
    click: onClick,
  });
  const btn3A = makeBtn("Book", tile3A, () => { clicked3A = true; });
  const btn2A = makeBtn("Book", tile2A, () => { clicked2A = true; });

  const afDoc = {
    body: bodyNode,
    querySelector: () => null,
    querySelectorAll: (sel) => (sel.includes("button") ? [btn3A, btn2A] : []),
  };
  const afWindow = {
    location: { origin: "https://www.irctc.co.in", pathname: "/eticket/train-list", href: "https://www.irctc.co.in/eticket/train-list" },
    AndroidBridge: { onStepChanged: (s) => afSteps.push(s), onCaptchaDetected: () => {} },
  };
  const afSandbox = {
    window: afWindow,
    document: afDoc,
    location: afWindow.location,
    setTimeout: () => 0,
    clearTimeout: () => {},
  };
  vm.runInNewContext(afSource, afSandbox);
  const afReport = afWindow.runAutoFill({
    id: "p1",
    trainNumber: "12155",
    travelClass: "3A",
    backupClass: "2A",
    bookOnlyConfirm: true,
    journeyDate: "2026-12-20",
    srcStation: "GWL",
    dstStation: "BPL",
    loginManually: true,
    passengers: [],
  }, {});
  assert.equal(clicked3A, false);
  assert.equal(clicked2A, true);
  assert(afReport.clickedActions.includes("select_train_class:12155_2A"));
  assert(afReport.clickedActions.includes("backup_class:12155_2A"));
  assert(afSteps.some((s) => s.includes("2A")));

  // Verify missing AndroidBridge never throws
  delete afWindow.AndroidBridge;
  afWindow.__railClass = null;
  const noBridgeReport = afWindow.runAutoFill({
    id: "p2",
    trainNumber: "12155",
    travelClass: "3A",
    backupClass: "2A",
    bookOnlyConfirm: true,
    journeyDate: "2026-12-20",
    srcStation: "GWL",
    dstStation: "BPL",
    loginManually: true,
    passengers: [],
  }, {});
  assert(noBridgeReport.clickedActions.includes("select_train_class:12155_2A"));
  console.log("Autofill backup class checks passed");
})();

// 2. IRCTC BETA Change Boarding popup (no search input) + Confirmation PNR capture assertions
(function verifyBetaBoardingAndPnrCapture() {
  const steps = [];
  const confirmedPayloads = [];
  let clickedGwl = false;
  let clickedAgc = false;
  let radioAgcClicked = false;

  const makeRow = (text, tag, role, onClick, childRadio) => ({
    nodeType: 1,
    tagName: tag,
    innerText: text,
    textContent: text,
    disabled: false,
    getAttribute: (name) => (name === "role" ? role : null),
    setAttribute: () => {},
    removeAttribute: () => {},
    matches: () => false,
    closest: () => null,
    getClientRects: () => [1],
    getBoundingClientRect: () => ({ width: 280, height: 48, top: 20, right: 300, bottom: 68, left: 20 }),
    querySelector: (sel) => (sel === 'input[type="radio"]' && childRadio ? childRadio : null),
    querySelectorAll: () => [],
    click: onClick,
  });

  const radioAgc = { click: () => { radioAgcClicked = true; } };
  const rowGwl = makeRow("GWALIOR JN - GWL (15:10)", "DIV", "radio", () => { clickedGwl = true; }, null);
  const rowAgc = makeRow("AGRA CANTT - AGC (17:05)", "DIV", "radio", () => { clickedAgc = true; }, radioAgc);
  const dialogNode = {
    nodeType: 1,
    tagName: "DIV",
    innerText: "Change Boarding Station\nGWALIOR JN - GWL (15:10)\nAGRA CANTT - AGC (17:05)",
    textContent: "Change Boarding Station\nGWALIOR JN - GWL (15:10)\nAGRA CANTT - AGC (17:05)",
    getClientRects: () => [1],
    getBoundingClientRect: () => ({ width: 320, height: 260, top: 50, right: 340, bottom: 310, left: 20 }),
    querySelector: () => null,
    querySelectorAll: (sel) => (sel.includes("radio") || sel.includes("div") ? [rowGwl, rowAgc] : []),
  };

  let bodyText = "Passenger Details Mobile 9876543210";
  const afDoc = {
    body: { nodeType: 1, tagName: "BODY", get innerText() { return bodyText; }, get textContent() { return bodyText; } },
    querySelector: () => null,
    querySelectorAll: (sel) => (sel.includes('[role="dialog"]') ? [dialogNode] : []),
  };
  const afWindow = {
    location: { origin: "https://www.irctc.co.in", pathname: "/eticket/pax-details", href: "https://www.irctc.co.in/eticket/pax-details" },
    AndroidBridge: {
      onStepChanged: (s) => steps.push(s),
      onCaptchaDetected: () => {},
      onBookingConfirmed: (json) => confirmedPayloads.push(JSON.parse(json)),
    },
  };
  vm.runInNewContext(afSource, {
    window: afWindow,
    document: afDoc,
    location: afWindow.location,
    setTimeout: () => 0,
    clearTimeout: () => {},
  });

  const cfg = {
    id: "p_boarding",
    trainNumber: "12155",
    travelClass: "3A",
    journeyDate: "2026-12-20",
    srcStation: "GWALIOR JN - GWL",
    dstStation: "BHOPAL JN - BPL",
    boardingStation: "AGRA CANTT - AGC",
    loginManually: true,
    passengers: [],
  };
  const boardingReport = afWindow.runAutoFill(cfg, {});
  assert.equal(clickedGwl, false);
  assert.equal(clickedAgc, true);
  assert.equal(radioAgcClicked, true);
  assert(boardingReport.clickedActions.includes("beta_boarding:AGC"));
  assert(steps.includes("Boarding: AGC"));
  assert.equal(confirmedPayloads.length, 0);

  afWindow.location.pathname = "/eticket/booking-confirmation";
  afWindow.location.href = "https://www.irctc.co.in/eticket/booking-confirmation";
  bodyText = "Ticket Booked Successfully! PNR Number: 2847192837 Train 12155 GWL to BPL";
  afDoc.querySelectorAll = () => [];
  afWindow.runAutoFill(cfg, {});
  assert.equal(confirmedPayloads.length, 1);
  assert.equal(confirmedPayloads[0].pnr, "2847192837");
  assert.equal(confirmedPayloads[0].trainNumber, "12155");
  assert.equal(confirmedPayloads[0].from, "GWL");
  assert.equal(confirmedPayloads[0].to, "BPL");

  afWindow.runAutoFill(cfg, {});
  assert.equal(confirmedPayloads.length, 1);
  console.log("BETA boarding popup & PNR capture checks passed");
})();

// 3. Backup class chip anti-ping-pong & multi-passenger progression checks
(function verifyBackupChipStabilityAndMultiPax() {
  const clicks = [];
  const bodyNode = { nodeType: 1, tagName: "BODY", innerText: "12155 BHOPAL EXP" };
  const panelAttrs = {};
  const panelNode = {
    nodeType: 1,
    tagName: "DIV",
    innerText: "12155 BHOPAL EXP\n3A WL 14 Book",
    parentElement: bodyNode,
    getAttribute: (name) => (Object.prototype.hasOwnProperty.call(panelAttrs, name) ? panelAttrs[name] : null),
    setAttribute: (name, val) => { panelAttrs[name] = String(val); },
    scrollIntoView: () => {},
    querySelectorAll: () => [],
  };
  const makeChip = (code, selected, onClick) => ({
    nodeType: 1,
    tagName: "BUTTON",
    innerText: code,
    textContent: code,
    disabled: false,
    parentElement: panelNode,
    getAttribute: (name) => (name === "aria-selected" ? (selected ? "true" : "false") : null),
    setAttribute: () => {},
    removeAttribute: () => {},
    matches: () => false,
    closest: () => null,
    getClientRects: () => [1],
    getBoundingClientRect: () => ({ width: 70, height: 36, top: 10, right: 80, bottom: 46, left: 10 }),
    querySelector: () => null,
    querySelectorAll: () => [],
    click: onClick,
  });

  let selected3A = true;
  let selected2A = false;
  const chip3A = makeChip("3A", true, () => clicks.push("chip_3A"));
  chip3A.getAttribute = (n) => (n === "aria-selected" ? (selected3A ? "true" : "false") : null);
  const chip2A = makeChip("2A", false, () => {
    clicks.push("chip_2A");
    selected3A = false;
    selected2A = true;
    panelNode.innerText = "12155 BHOPAL EXP\n2A AVAILABLE-0004 Book";
  });
  chip2A.getAttribute = (n) => (n === "aria-selected" ? (selected2A ? "true" : "false") : null);

  const bookBtn = {
    nodeType: 1,
    tagName: "BUTTON",
    innerText: "Book",
    textContent: "Book",
    disabled: false,
    parentElement: panelNode,
    getAttribute: () => null,
    setAttribute: () => {},
    removeAttribute: () => {},
    matches: () => false,
    closest: () => null,
    getClientRects: () => [1],
    getBoundingClientRect: () => ({ width: 100, height: 40, top: 50, right: 110, bottom: 90, left: 10 }),
    querySelector: () => null,
    querySelectorAll: () => [],
    click: () => clicks.push(selected2A ? "book_2A" : "book_3A"),
  };
  panelNode.querySelectorAll = (sel) => (sel.includes("button") ? [chip3A, chip2A, bookBtn] : []);

  const afDoc = {
    body: bodyNode,
    querySelector: () => null,
    querySelectorAll: (sel) => (sel.includes("button") ? [chip3A, chip2A, bookBtn] : []),
  };
  const afWindow = {
    location: { origin: "https://www.irctc.co.in", pathname: "/eticket/train-list", href: "https://www.irctc.co.in/eticket/train-list" },
    AndroidBridge: { onStepChanged: () => {}, onCaptchaDetected: () => {} },
  };
  vm.runInNewContext(afSource, {
    window: afWindow,
    document: afDoc,
    location: afWindow.location,
    setTimeout: () => 0,
    clearTimeout: () => {},
  });

  const cfg = {
    id: "p_chip",
    trainNumber: "12155",
    travelClass: "3A",
    backupClass: "2A",
    bookOnlyConfirm: true,
    journeyDate: "2026-12-20",
    srcStation: "GWL",
    dstStation: "BPL",
    loginManually: true,
    passengers: [],
  };
  afWindow.runAutoFill(cfg, {});
  assert.deepEqual(clicks, ["chip_2A"]);
  // Second render after 2A chip loads must book 2A and never bounce back to 3A!
  afWindow.runAutoFill(cfg, {});
  assert.deepEqual(clicks, ["chip_2A", "book_2A"]);

  // Multi-passenger: Passenger 0 ("JITENDRA TOMAR") already listed on page -> should open modal for Passenger 1 ("ANITA TOMAR")
  let addModalOpened = false;
  const openBtn = {
    nodeType: 1,
    tagName: "BUTTON",
    innerText: "+ Add passenger",
    textContent: "+ Add passenger",
    disabled: false,
    getAttribute: () => null,
    setAttribute: () => {},
    removeAttribute: () => {},
    closest: () => null,
    getClientRects: () => [1],
    getBoundingClientRect: () => ({ width: 160, height: 42, top: 200, right: 180, bottom: 242, left: 20 }),
    querySelector: () => null,
    querySelectorAll: () => [],
    click: () => { addModalOpened = true; },
  };
  afWindow.location.pathname = "/eticket/pax-details";
  afWindow.location.href = "https://www.irctc.co.in/eticket/pax-details";
  const paxDoc = {
    body: { nodeType: 1, tagName: "BODY", innerText: "Passengers (1)\nJITENDRA TOMAR\nMobile 9999999999" },
    querySelector: () => null,
    querySelectorAll: (sel) => (sel.includes("button") ? [openBtn] : []),
  };
  afWindow.runAutoFill({
    id: "p_pax",
    trainNumber: "12155",
    travelClass: "3A",
    journeyDate: "2026-12-20",
    srcStation: "GWL",
    dstStation: "BPL",
    loginManually: true,
    passengers: [
      { name: "Jitendra Tomar", age: 28, gender: "M", nationality: "India" },
      { name: "Anita Tomar", age: 26, gender: "F", nationality: "India" },
    ],
  }, {}, paxDoc);
  assert.equal(addModalOpened, true);
  assert.equal(afWindow.__tatkalBetaPaxIndex, 1);
  console.log("Backup chip stability & multi-passenger progression checks passed");
})();

// 4. Scheduled trigger gating, strict TQ quota card verification, non-India/no-nationality modal & payment reset
(function verifyScheduledTriggerQuotaModalAndPayment() {
  const mkNode = (tag, extra = {}) => {
    const attrs = {};
    return {
      nodeType: 1,
      tagName: tag,
      disabled: false,
      isConnected: true,
      click: () => {},
      getAttribute: (k) => (Object.prototype.hasOwnProperty.call(attrs, k) ? attrs[k] : null),
      setAttribute: (k, v) => { attrs[k] = String(v); },
      removeAttribute: (k) => { delete attrs[k]; },
      matches: () => false,
      closest: () => null,
      getClientRects: () => [1],
      getBoundingClientRect: () => ({ width: 200, height: 60, top: 10, right: 210, bottom: 70, left: 10 }),
      querySelector: () => null,
      querySelectorAll: () => [],
      ...extra,
    };
  };

  // 4a. Quota gating & waitForScheduledTrigger
  const steps = [];
  let searchClicked = false;
  let quotaText = "Quota PREMIUM TATKAL";
  const fromCard = mkNode("DIV", { innerText: "From GWALIOR JN (GWL)", textContent: "From GWALIOR JN (GWL)" });
  const toCard = mkNode("DIV", { innerText: "To BHOPAL JN (BPL)", textContent: "To BHOPAL JN (BPL)" });
  const dateCard = mkNode("DIV", { innerText: "Date 20 Dec 2026", textContent: "Date 20 Dec 2026" });
  const quotaCard = mkNode("DIV");
  Object.defineProperties(quotaCard, {
    innerText: { get: () => quotaText },
    textContent: { get: () => quotaText },
  });
  const searchBtn = mkNode("BUTTON", {
    innerText: "Search Trains",
    textContent: "Search Trains",
    click: () => { searchClicked = true; },
  });
  const searchDoc = {
    body: mkNode("BODY", { innerText: "Search Trains" }),
    querySelector: () => null,
    querySelectorAll: (sel) => {
      if (sel.includes("div, button")) return [fromCard, toCard, dateCard, quotaCard];
      if (sel.includes("button")) return [searchBtn];
      return [];
    },
  };
  const searchWin = {
    location: { origin: "https://www.irctc.co.in", pathname: "/eticket/train-search", href: "https://www.irctc.co.in/eticket/train-search" },
    AndroidBridge: { onStepChanged: (s) => steps.push(s), onCaptchaDetected: () => {} },
  };
  const timers = [];
  let nextTimerId = 1;
  vm.runInNewContext(afSource, {
    window: searchWin,
    document: searchDoc,
    location: searchWin.location,
    setTimeout: (fn) => { timers.push(fn); return nextTimerId++; },
    clearTimeout: () => {},
  });

  const baseSearchCfg = {
    id: "p_tq",
    srcStation: "GWALIOR JN - GWL",
    dstStation: "BHOPAL JN - BPL",
    journeyDate: "2026-12-20",
    quota: "TQ",
    travelClass: "3A",
    availabilityMode: "AT_10AM",
    autoRefreshSecond: "59:57",
    waitForScheduledTrigger: false,
    loginManually: true,
    passengers: [],
  };
  // PREMIUM TATKAL must NOT pass as TQ
  searchWin.runAutoFill(baseSearchCfg, {}, searchDoc);
  while (timers.length) timers.shift()();
  assert.equal(searchClicked, false);

  // GENERAL must NOT pass as TQ
  quotaText = "Quota GENERAL";
  searchWin.runAutoFill(baseSearchCfg, {}, searchDoc);
  while (timers.length) timers.shift()();
  assert.equal(searchClicked, false);

  // TATKAL with waitForScheduledTrigger=true must hold off until triggerAvailabilityClick fires
  quotaText = "Quota TATKAL";
  searchWin.runAutoFill({ ...baseSearchCfg, waitForScheduledTrigger: true }, {}, searchDoc);
  while (timers.length) timers.shift()();
  assert.equal(searchClicked, false);
  assert(steps.includes("Waiting 59:57"));

  assert.equal(searchWin.triggerAvailabilityClick({}, searchDoc), true);
  assert.equal(searchClicked, true);

  // 4b. Passenger modal without nationality + Non-India (Nepal) + Meal <select>
  const makeSelect = (id, options, initialIdx = 0) => {
    const opts = options.map(([value, text]) => ({ value, text, textContent: text, selected: false }));
    opts[initialIdx].selected = true;
    const sel = mkNode("SELECT", {
      id,
      name: id,
      options: opts,
      selectedIndex: initialIdx,
      dispatchEvent: () => {},
    });
    Object.defineProperty(sel, "value", {
      get() { return this.options[this.selectedIndex]?.value || ""; },
      set(v) {
        const i = this.options.findIndex((o) => o.value === v);
        if (i >= 0) {
          this.selectedIndex = i;
          this.options.forEach((o, oi) => { o.selected = oi === i; });
        }
      },
    });
    return sel;
  };
  const makeTextInput = (placeholder, attrs = {}) => {
    const elAttrs = { placeholder, ...attrs };
    return mkNode("INPUT", {
      type: attrs.type || "text",
      placeholder,
      value: "",
      getAttribute: (k) => (Object.prototype.hasOwnProperty.call(elAttrs, k) ? elAttrs[k] : null),
      setAttribute: (k, v) => { elAttrs[k] = String(v); },
      dispatchEvent: () => {},
    });
  };

  let submittedNoNat = false;
  const noNatName = makeTextInput("Full Name (As per Govt ID)");
  const noNatAge = makeTextInput("Age", { type: "number", formcontrolname: "passengerAge" });
  const noNatSubmit = mkNode("BUTTON", {
    innerText: "Add Passenger",
    textContent: "Add Passenger",
    click: () => { submittedNoNat = true; },
  });
  const noNatModal = mkNode("DIV", {
    innerText: "Add Passenger",
    querySelector: (sel) => (sel === "button" ? noNatSubmit : null),
    querySelectorAll: (sel) => {
      if (sel === "input") return [noNatName, noNatAge];
      if (sel === "button") return [noNatSubmit];
      if (sel.includes("button")) return [noNatSubmit];
      return [];
    },
  });
  noNatName.closest = () => noNatModal;

  const paxWin = {
    location: { origin: "https://www.irctc.co.in", pathname: "/eticket/pax-details", href: "https://www.irctc.co.in/eticket/pax-details" },
    AndroidBridge: { onStepChanged: () => {}, onCaptchaDetected: () => {} },
  };
  const paxTimers = [];
  const noNatDoc = {
    body: mkNode("BODY", { innerText: "Passenger Details Mobile 9876543210" }),
    querySelector: () => null,
    querySelectorAll: (sel) => (sel.includes("Full Name") ? [noNatName] : sel.includes("button") ? [noNatSubmit] : []),
  };
  vm.runInNewContext(afSource, {
    window: paxWin,
    document: noNatDoc,
    location: paxWin.location,
    Event,
    setTimeout: (fn) => { paxTimers.push(fn); return paxTimers.length; },
    clearTimeout: () => {},
  });
  paxWin.runAutoFill({
    id: "p_no_nat",
    trainNumber: "12155",
    travelClass: "3A",
    journeyDate: "2026-12-20",
    srcStation: "GWL",
    dstStation: "BPL",
    loginManually: true,
    passengers: [{ name: "Sita Devi", age: 29, gender: "F", nationality: "India" }],
  }, {}, noNatDoc);
  while (paxTimers.length) paxTimers.shift()();
  assert.equal(submittedNoNat, true);

  // Non-India passenger (Nepal) + Meal <select>
  let submittedNepal = false;
  const nepalName = makeTextInput("Full Name (As per Govt ID)");
  const nepalAge = makeTextInput("Age", { type: "number", formcontrolname: "passengerAge" });
  const nepalCountrySel = makeSelect("passengerCountry", [["IN", "India"], ["NP", "Nepal"]], 0);
  nepalCountrySel.getAttribute = (k) => (k === "formcontrolname" ? "passengerCountry" : null);
  const mealSel = makeSelect("passengerFoodChoice", [["", "Select Meal"], ["V", "Veg"], ["N", "Non Veg"]], 0);
  mealSel.getAttribute = (k) => (k === "formcontrolname" ? "passengerFoodChoice" : null);
  const nepalSubmit = mkNode("BUTTON", {
    innerText: "Add Passenger",
    textContent: "Add Passenger",
    click: () => { submittedNepal = true; },
  });
  const nepalModal = mkNode("DIV", {
    innerText: "Add Passenger Nationality Meal",
    querySelector: (sel) => (sel === "button" ? nepalSubmit : sel === 'select[formcontrolname="passengerCountry"]' ? nepalCountrySel : null),
    querySelectorAll: (sel) => {
      if (sel === "input") return [nepalName, nepalAge];
      if (sel === "select") return [nepalCountrySel, mealSel];
      if (sel === "button") return [nepalSubmit];
      if (sel.includes("button")) return [nepalSubmit];
      return [];
    },
  });
  nepalName.closest = () => nepalModal;
  paxWin.__tatkalBetaPaxIndex = 0;
  paxWin.__railPassengerFlow = null;
  const nepalDoc = {
    body: mkNode("BODY", { innerText: "Passenger Details Mobile 9876543210" }),
    querySelector: () => null,
    querySelectorAll: (sel) => (sel.includes("Full Name") ? [nepalName] : sel.includes("button") ? [nepalSubmit] : []),
  };
  paxWin.runAutoFill({
    id: "p_nepal",
    trainNumber: "12155",
    travelClass: "3A",
    journeyDate: "2026-12-20",
    srcStation: "GWL",
    dstStation: "BPL",
    loginManually: true,
    passengers: [{ name: "Ramesh Thapa", age: 30, gender: "M", nationality: "Nepal", meal: "N" }],
  }, {}, nepalDoc);
  while (paxTimers.length) paxTimers.shift()();
  assert.equal(nepalCountrySel.value, "NP");
  assert.equal(mealSel.value, "N");
  assert.equal(submittedNepal, true);

  // 4c. Payment flow SPA reset across bookings
  let methodClicks = 0;
  let providerClicks = 0;
  const payMethodBtn = mkNode("BUTTON", {
    innerText: "BHIM UPI",
    textContent: "BHIM UPI",
    click: () => { methodClicks++; },
  });
  const payProviderBtn = mkNode("DIV", {
    innerText: "Paytm / BHIM UPI",
    textContent: "Paytm / BHIM UPI",
    click: () => { providerClicks++; },
  });
  const payRoot = mkNode("APP-PAYMENT-OPTIONS", {
    querySelectorAll: (sel) => (sel.includes("bank-type") ? [payMethodBtn] : sel.includes("bank-text") ? [payProviderBtn] : []),
  });
  const payDoc = {
    body: mkNode("BODY", { innerText: "Payment" }),
    querySelector: (sel) => (sel === "app-payment-options" ? payRoot : null),
    querySelectorAll: () => [],
  };
  const payWin = {
    location: { origin: "https://www.irctc.co.in", pathname: "/eticket/payment", href: "https://www.irctc.co.in/eticket/payment?tx=1" },
    AndroidBridge: { onStepChanged: () => {}, onCaptchaDetected: () => {} },
  };
  vm.runInNewContext(afSource, {
    window: payWin,
    document: payDoc,
    location: payWin.location,
    setTimeout: () => 0,
    clearTimeout: () => {},
  });
  const payCfg = { id: "p_pay", paymentMode: "UPI", upiApp: "PAYTM", upiVpa: "user@paytm", passengers: [] };
  payWin.runAutoFill(payCfg, {}, payDoc);
  assert.equal(methodClicks, 1);
  assert.equal(providerClicks, 1);

  // Repeated tick on same URL does not double-click
  payWin.runAutoFill(payCfg, {}, payDoc);
  assert.equal(methodClicks, 1);
  assert.equal(providerClicks, 1);

  // Second booking href resets __railPayFlow automatically
  payWin.location.href = "https://www.irctc.co.in/eticket/payment?tx=2";
  payWin.runAutoFill(payCfg, {}, payDoc);
  assert.equal(methodClicks, 2);
  assert.equal(providerClicks, 2);
  assert.equal(payWin.__railAutofillVer, 2);

  console.log("Scheduled trigger, TQ quota gating, non-India modal & payment reset checks passed");
})();

// 5. Backup train fallback, TQ->PT fallback opt-in & payment action scroll focus
(function testBackupTrainPtFallbackAndPayScroll() {
  const mkNode = (tag, extra = {}) => {
    const node = {
      nodeType: 1,
      disabled: false,
      tagName: tag,
      style: {},
      className: "",
      children: [],
      attributes: {},
      getAttribute: (k) => node.attributes[k] ?? null,
      setAttribute: (k, v) => { node.attributes[k] = String(v); },
      removeAttribute: (k) => { delete node.attributes[k]; },
      getBoundingClientRect: () => ({ top: 10, left: 10, width: 120, height: 40 }),
      querySelector: () => null,
      querySelectorAll: () => [],
      closest: () => null,
      scrollIntoView: () => {},
      click: () => {},
      ...extra,
    };
    return node;
  };

  // 5a. Primary train 12155 is WL -> automatically clicks Book Now on backupTrainNumber 12919
  let primaryBookClicks = 0;
  let backupBookClicks = 0;
  const primaryBookBtn = mkNode("BUTTON", {
    innerText: "Book Now",
    textContent: "Book Now",
    click: () => { primaryBookClicks++; },
  });
  const primaryTile = mkNode("DIV", { innerText: "3A WL 12", textContent: "3A WL 12" });
  const primaryPanel = mkNode("DIV", { innerText: "12155 Express 3A WL 12", textContent: "12155 Express 3A WL 12" });
  primaryBookBtn.parentElement = primaryTile;
  primaryTile.parentElement = primaryPanel;
  primaryPanel.parentElement = mkNode("BODY");

  const backupBookBtn = mkNode("BUTTON", {
    innerText: "Book Now",
    textContent: "Book Now",
    click: () => { backupBookClicks++; },
  });
  const backupTile = mkNode("DIV", { innerText: "3A AVL 24", textContent: "3A AVL 24" });
  const backupPanel = mkNode("DIV", { innerText: "12919 Malwa 3A AVL 24", textContent: "12919 Malwa 3A AVL 24" });
  backupBookBtn.parentElement = backupTile;
  backupTile.parentElement = backupPanel;
  backupPanel.parentElement = primaryPanel.parentElement;

  const listDoc = {
    body: primaryPanel.parentElement,
    querySelector: () => null,
    querySelectorAll: (sel) => (sel.includes("button") ? [primaryBookBtn, backupBookBtn] : []),
  };
  const win = {
    location: { origin: "https://www.irctc.co.in", pathname: "/eticket/train-list", href: "https://www.irctc.co.in/eticket/train-list?b=1" },
    AndroidBridge: { onStepChanged: () => {}, onCaptchaDetected: () => {} },
  };
  vm.runInNewContext(afSource, {
    window: win,
    document: listDoc,
    location: win.location,
    setTimeout: () => 0,
    clearTimeout: () => {},
  });
  win.runAutoFill({
    id: "p_bt",
    trainNumber: "12155",
    backupTrainNumber: "12919",
    travelClass: "3A",
    quota: "TQ",
    fallbackToPt: false,
    bookOnlyConfirm: true,
    journeyDate: "2026-12-20",
    srcStation: "GWL",
    dstStation: "BPL",
    loginManually: true,
  }, {}, listDoc);
  assert.equal(primaryBookClicks, 0);
  assert.equal(backupBookClicks, 1);

  // 5b. TQ->PT fallback only triggers when fallbackToPt === true
  const ptDoc = {
    body: primaryPanel.parentElement,
    querySelector: () => null,
    querySelectorAll: (sel) => (sel.includes("button") ? [primaryBookBtn] : []),
  };
  const winNoPt = {
    location: { origin: "https://www.irctc.co.in", pathname: "/eticket/train-list", href: "https://www.irctc.co.in/eticket/train-list?b=2" },
    AndroidBridge: { onStepChanged: () => {}, onCaptchaDetected: () => {} },
  };
  vm.runInNewContext(afSource, { window: winNoPt, document: ptDoc, location: winNoPt.location, setTimeout: () => 0, clearTimeout: () => {} });
  winNoPt.runAutoFill({ id: "p_pt0", trainNumber: "12155", travelClass: "3A", quota: "TQ", fallbackToPt: false, bookOnlyConfirm: true, srcStation: "GWL", dstStation: "BPL", loginManually: true }, {}, ptDoc);
  assert.equal(Boolean(winNoPt.__railPtFallbackTried), false);

  const winWithPt = {
    location: { origin: "https://www.irctc.co.in", pathname: "/eticket/train-list", href: "https://www.irctc.co.in/eticket/train-list?b=3" },
    AndroidBridge: { onStepChanged: () => {}, onCaptchaDetected: () => {} },
  };
  vm.runInNewContext(afSource, { window: winWithPt, document: ptDoc, location: winWithPt.location, setTimeout: () => 0, clearTimeout: () => {} });
  winWithPt.runAutoFill({ id: "p_pt1", trainNumber: "12155", travelClass: "3A", quota: "TQ", fallbackToPt: true, bookOnlyConfirm: true, srcStation: "GWL", dstStation: "BPL", loginManually: true }, {}, ptDoc);
  assert.equal(winWithPt.__railPtFallbackTried, true);
  assert.equal(winWithPt.__railOverrideQuota, "PT");

  // 5c. Payment page scrolls final Verify & Pay button into view once
  let payScrolls = 0;
  const payCat = mkNode("BUTTON", { innerText: "BHIM UPI", textContent: "BHIM UPI" });
  const verifyPayBtn = mkNode("BUTTON", {
    innerText: "Verify & Pay",
    textContent: "Verify & Pay",
    scrollIntoView: () => { payScrolls++; },
  });
  const payRoot = mkNode("APP-PAYMENT-OPTIONS", {
    querySelectorAll: (sel) => (sel.includes("bank-type") ? [payCat] : sel.includes("input") ? [verifyPayBtn] : []),
  });
  const payDoc = { body: mkNode("BODY"), querySelector: (s) => (s === "app-payment-options" ? payRoot : null), querySelectorAll: () => [] };
  const winPay = {
    location: { origin: "https://www.irctc.co.in", pathname: "/eticket/payment", href: "https://www.irctc.co.in/eticket/payment?s=1" },
    AndroidBridge: { onStepChanged: () => {}, onCaptchaDetected: () => {} },
  };
  vm.runInNewContext(afSource, { window: winPay, document: payDoc, location: winPay.location, setTimeout: () => 0, clearTimeout: () => {} });
  const pCfg = { id: "p_ps", paymentMode: "UPI", upiApp: "PAYTM", passengers: [] };
  winPay.runAutoFill(pCfg, {}, payDoc);
  winPay.runAutoFill(pCfg, {}, payDoc);
  assert.equal(payScrolls, 1);

  console.log("Backup train, TQ->PT fallback & payment scroll checks passed");
})();

