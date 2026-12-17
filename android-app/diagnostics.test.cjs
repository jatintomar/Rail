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
location.pathname="/payment";
assert.deepEqual(run().fields,[]);
window.__railDiagnosticsV1.stop();
assert.equal(Object.keys(listeners).length,0);
location.origin="https://example.org";
assert.equal(run(),null);
console.log("Diagnostic checks passed");
