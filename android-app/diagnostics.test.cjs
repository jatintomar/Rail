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
console.log("Diagnostic checks passed");
