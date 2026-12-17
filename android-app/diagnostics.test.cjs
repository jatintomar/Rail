const assert = require("node:assert/strict");
const vm = require("node:vm");
const source = require("node:fs").readFileSync(__dirname + "/app/src/diagnostic/assets/diagnose.js","utf8");
const listeners = {};
const window = {
  addEventListener(type,fn) { listeners[type] = fn; },
  removeEventListener(type) { delete listeners[type]; },
  __tatkalLastConfig: {srcStation:"GWALIOR JN - GWL",dstStation:"MORENA - MRA",
    journeyDate:"2026-12-18", password:"NEVER_EXPORT"}
};
const field = (label,text) => ({
  childElementCount:0, textContent:label, innerText:label, getClientRects:()=>[1],
  parentElement:{innerText:label+"\n"+text,localName:"div",matches:()=>false,querySelector:()=>null}
});
const document = {body:{innerText:"Invalid From Station selected. NEVER_EXPORT"},
  querySelectorAll:()=>[field("From","MORENA - MRA"),field("To","Select Destination"),
    field("Date","17 Dec 2026"), field("Quota","NEVER_EXPORT")]};
const location = {origin:"https://www.irctc.co.in",pathname:"/eticket/train-search"};
const run = () => JSON.parse(JSON.stringify(vm.runInNewContext(source,{window,document,location})));
const report = run();
assert.deepEqual(report.errors,["invalid_from"]);
assert.deepEqual(report.fields.map(f=>f.status),["mismatch","empty","mismatch","unknown"]);
assert(!JSON.stringify(report).includes("NEVER_EXPORT"));
listeners.input({type:"input",isTrusted:true,value:"NEVER_EXPORT"});
assert.deepEqual(run().events,["trusted_input"]);
assert.deepEqual(run().events,[]);
listeners.error({target:{localName:"img",src:"NEVER_EXPORT"}});
listeners.error({message:"Cannot read properties of NEVER_EXPORT",filename:location.origin+"/secret",lineno:42,colno:8});
listeners.click({type:"click",isTrusted:false,target:{innerText:"Check Availability"}});
location.pathname="/train-list";
window.__tatkalLastConfig.travelClass="2S";
document.querySelectorAll=()=>[{innerText:"Check Availability",disabled:true,getClientRects:()=>[1]},
  {innerText:"2S",getClientRects:()=>[1],getAttribute:k=>k==="aria-selected"?"true":null}];
const observed=run();
assert.deepEqual(observed.events,["resource_error","js_error","synthetic_click"]);
assert.deepEqual(observed.details,["img","property_access:site:42:8","availability"]);
assert.deepEqual(observed.controls,["availability:disabled","class_2S:selected"]);
assert.equal(observed.expectedClass,"2S");
assert(!JSON.stringify(observed).includes("NEVER_EXPORT"));
assert(!JSON.stringify(observed).includes("/secret"));
listeners.error({message:"NEVER_EXPORT",filename:"rail-autofill.js",error:{stack:"Error: NEVER_EXPORT\n at test (rail-autofill.js:22:11)\n at secret (https://www.irctc.co.in/NEVER_EXPORT:1:22268)"}});
const ex=run();
assert.deepEqual(ex.execution[0].frames,["autofill:22:11","site:1:22268"]);
assert(!JSON.stringify(ex).includes("NEVER_EXPORT"));
assert.deepEqual(run().execution,[]);
assert.equal(observed.taps[0].source,"script");
assert.equal(observed.inventory[0].key,"availability:disabled:other");
const target={innerText:"Check Availability",localName:"button",value:"NEVER_EXPORT"};
const gesture={target,isTrusted:true,pointerId:7,type:"click"};
listeners.pointerdown(gesture);
listeners.pointerup(gesture);
listeners.click(gesture);
listeners.pointerdown(gesture);
listeners.pointercancel(gesture);
listeners.click(gesture);
listeners.pointerdown(gesture);
listeners.pointerup(gesture);
listeners.scroll();
listeners.click(gesture);
listeners.click({...gesture,target:{innerText:"NEVER_EXPORT"}});
listeners.click({...gesture,target:{innerText:"Login",closest:()=>({localName:"input"})}});
vm.runInNewContext('listeners.click({type:"click",target:{innerText:"Second Sitting (2S)"},isTrusted:false})',
  {listeners},{filename:"rail-autofill.js"});
const sample=run();
assert.deepEqual(sample.taps.map(t=>t.source),["manual","unknown","unknown","automatic"]);
assert.equal(sample.taps[3].control,"class_2S");
assert(!JSON.stringify(sample).includes("NEVER_EXPORT"));
assert.deepEqual(run().taps,[]);
location.pathname="/payment";
listeners.pointerdown(gesture);
listeners.pointerup(gesture);
listeners.click(gesture);
assert.deepEqual(run().taps,[]);
assert.deepEqual(run().fields,[]);
window.__railDiagnosticsV1.stop();
assert.equal(Object.keys(listeners).length,0);
location.origin="https://example.org";
assert.equal(run(),null);

// Extended V5 diagnostic assertions: IRCTC alert banners, fetch 503 category, booking pageState & autoActions
(function verifyExtendedDiagnostics() {
  const extListeners = {};
  let origFetchCalled = 0;
  const origFetch = async () => { origFetchCalled++; return { status: 503 }; };
  const extWindow = {
    addEventListener(t, fn) { extListeners[t] = fn; },
    removeEventListener(t) { delete extListeners[t]; },
    fetch: origFetch,
    __tatkalLastConfig: { passengers: [{ name: "SECRET_PAX" }], travelClass: "3A" },
    __railActionReports: [{ kind: "clicked", name: "calculate_fare", at: 1234 }]
  };
  const extLocation = { origin: "https://www.irctc.co.in", pathname: "/eticket/pax-checkout" };
  const alertNode = { getClientRects: () => [1], innerText: "Session Expired please login again SECRET_PAX", matches: () => false };
  const noInsBtn = { localName: "button", innerText: "No, I don't want travel insurance", getClientRects: () => [1], getAttribute: k => k === "aria-pressed" ? "true" : null };
  const upiBtn = { localName: "button", innerText: "Pay through BHIM/UPI", getClientRects: () => [1], getAttribute: k => k === "aria-checked" ? "true" : null };
  const fareBtn = { localName: "button", innerText: "Calculate Fare", getClientRects: () => [1], disabled: false, getAttribute: () => null };
  const extDoc = {
    body: { innerText: "Passengers (1)\nAdd passenger\nTravel Insurance\nCalculate Fare\nSECRET_PAX" },
    querySelectorAll(sel) {
      if (sel.includes('[role="alert"]')) return [alertNode];
      if (sel.includes("button")) return [noInsBtn, upiBtn, fareBtn];
      return [];
    }
  };
  const extRun = () => JSON.parse(JSON.stringify(vm.runInNewContext(source, { window: extWindow, document: extDoc, location: extLocation, URL })));
  const first = extRun();
  assert.equal(first.route, "booking");
  assert.deepEqual(first.errors, ["irctc_session_expired"]);
  assert.deepEqual(first.pageState, {
    paxCount: 1,
    expectedPax: 1,
    insurance: "no",
    upi: "selected",
    fare: "enabled",
    modal: "closed",
    captcha: "hidden"
  });
  assert.equal(first.autoActions.length, 1);
  assert.equal(first.autoActions[0].name, "calculate_fare");
  assert(!JSON.stringify(first).includes("SECRET_PAX"));

  extWindow.fetch("https://www.irctc.co.in/eticket/availability?secret=SECRET_PAX").then(() => {
    assert.equal(origFetchCalled, 1);
    const second = extRun();
    assert.deepEqual(second.events, ["http_error"]);
    assert.deepEqual(second.details, ["503:availability"]);
    assert(!JSON.stringify(second).includes("SECRET_PAX"));

    // BETA Travel Insurance checkbox detection (checked -> "yes", unchecked -> "no")
    const insBox = {
      type: "checkbox",
      checked: false,
      getClientRects: () => [],
      getAttribute: () => null,
      parentElement: {
        getClientRects: () => [1],
        innerText: "I opt for Travel Insurance (₹0.45/person) and accept the Terms & Conditions.",
        querySelectorAll: () => [insBox]
      }
    };
    const origQsa = extDoc.querySelectorAll;
    extDoc.querySelectorAll = sel => {
      if (sel.includes('type="checkbox"') || sel.includes("type=checkbox")) return [insBox];
      if (sel.includes("button")) return [upiBtn, fareBtn];
      return origQsa(sel);
    };
    assert.equal(extRun().pageState.insurance, "no");
    insBox.checked = true;
    assert.equal(extRun().pageState.insurance, "yes");

    // Custom clickable row (no <input>) with 20x20 square + SVG/blue bg
    let customChecked = false;
    const svgCheck = { getClientRects: () => [1], querySelector: sel => sel.includes("path") ? {} : null };
    const squareBox = {
      localName: "div",
      getClientRects: () => [1],
      getBoundingClientRect: () => ({ width: 20, height: 20 }),
      getAttribute: () => null,
      querySelectorAll: sel => sel === "svg" && customChecked ? [svgCheck] : []
    };
    const customRow = {
      localName: "div",
      getClientRects: () => [1],
      getBoundingClientRect: () => ({ width: 320, height: 48 }),
      innerText: "I opt for Travel Insurance (₹0.45/person) and accept the Terms & Conditions.",
      querySelectorAll: sel => sel.includes("button") ? [squareBox] : []
    };
    extDoc.querySelectorAll = sel => {
      if (sel.includes('type="checkbox"') || sel.includes("type=checkbox")) return [];
      if (sel.includes("div,label,button")) return [customRow];
      if (sel.includes("button")) return [upiBtn, fareBtn];
      return origQsa(sel);
    };
    const prevGCS = globalThis.getComputedStyle;
    const customCtxRun = () => JSON.parse(JSON.stringify(vm.runInNewContext(source, {
      window: extWindow,
      document: extDoc,
      location: extLocation,
      URL,
      getComputedStyle: () => ({ backgroundColor: customChecked ? "rgb(29, 78, 216)" : "rgb(255, 255, 255)" })
    })));
    assert.equal(customCtxRun().pageState.insurance, "no");
    customChecked = true;
    assert.equal(customCtxRun().pageState.insurance, "yes");
    if (prevGCS) globalThis.getComputedStyle = prevGCS;

    extWindow.__railDiagnosticsV1.stop();
    assert.equal(extWindow.fetch, origFetch);
    console.log("Diagnostic checks passed");
  });
})();

