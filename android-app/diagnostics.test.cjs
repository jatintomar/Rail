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
