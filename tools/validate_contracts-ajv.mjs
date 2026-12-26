import fs from "node:fs";
import path from "node:path";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import canonicalize from "canonicalize";
const root=path.resolve(process.argv[2]||".");
const schemas=["schemas/plugin-manifest.schema.json","schemas/plugin-protocol.schema.json","schemas/publisher-statement.schema.json","schemas/plugin-capability-catalogue.schema.json","docs/contracts/diagnostics-report-v1.schema.json"];
const positive={
 "contracts/fixtures/manifest.valid-minimal.json":"schemas/plugin-manifest.schema.json",
 "contracts/fixtures/protocol.request-panel.json":"schemas/plugin-protocol.schema.json",
 "contracts/fixtures/protocol.request-storage-put.json":"schemas/plugin-protocol.schema.json",
 "contracts/fixtures/protocol.response-health-summary.json":"schemas/plugin-protocol.schema.json",
 "contracts/fixtures/protocol.error-permission-denied.json":"schemas/plugin-protocol.schema.json",
 "contracts/fixtures/publisher-statement.shape-only.json":"schemas/publisher-statement.schema.json",
 "contracts/fixtures/protocol.request-diagnostics-report.json":"schemas/plugin-protocol.schema.json",
 "contracts/fixtures/protocol.response-diagnostics-report.json":"schemas/plugin-protocol.schema.json",
 "contracts/fixtures/protocol.event-lifecycle-start-diagnostics.json":"schemas/plugin-protocol.schema.json",
 "contracts/fixtures/protocol.event-permission-changed-diagnostics.json":"schemas/plugin-protocol.schema.json",\n "docs/contracts/fixtures/diagnostics-report-v1/valid-overview.json":"docs/contracts/diagnostics-report-v1.schema.json",\n "docs/contracts/fixtures/diagnostics-report-v1/valid-detailed.json":"docs/contracts/diagnostics-report-v1.schema.json"};
const negative={
 "contracts/fixtures/manifest.invalid-unknown-field.json":"schemas/plugin-manifest.schema.json",
 "contracts/fixtures/protocol.invalid-unknown-method.json":"schemas/plugin-protocol.schema.json",
 "contracts/fixtures/publisher-statement.invalid-non-utc.json":"schemas/publisher-statement.schema.json",\n "docs/contracts/fixtures/diagnostics-report-v1/invalid-raw-log.json":"docs/contracts/diagnostics-report-v1.schema.json",\n "docs/contracts/fixtures/diagnostics-report-v1/invalid-unknown-field.json":"docs/contracts/diagnostics-report-v1.schema.json",\n "docs/contracts/fixtures/diagnostics-report-v1/invalid-overview-detail-leak.json":"docs/contracts/diagnostics-report-v1.schema.json",\n "docs/contracts/fixtures/diagnostics-report-v1/invalid-redaction-claims.json":"docs/contracts/diagnostics-report-v1.schema.json"};
function readJson(rel){
 const raw=fs.readFileSync(path.join(root,rel),"utf8");
 if(raw.charCodeAt(0)===0xfeff) throw new Error("BOM forbidden: "+rel);
 return JSON.parse(raw);
}
const ajv=new Ajv2020({allErrors:true,strict:true,validateSchema:true,validateFormats:true});
addFormats(ajv);
const validators=new Map();
for(const rel of schemas){
 const schema=readJson(rel);
 if(schema.$schema!=="https://json-schema.org/draft/2020-12/schema") throw new Error("wrong draft: "+rel);
 if(!ajv.validateSchema(schema)) throw new Error("meta-schema rejection: "+rel+" "+JSON.stringify(ajv.errors));
 validators.set(rel,ajv.compile(schema));
 console.log("PASS AJV META "+rel);
}
const cat=readJson("contracts/plugin-capabilities.json");
if(!validators.get("schemas/plugin-capability-catalogue.schema.json")(cat)) throw new Error("catalogue schema failure "+JSON.stringify(validators.get("schemas/plugin-capability-catalogue.schema.json").errors));
console.log("PASS AJV SCHEMA contracts/plugin-capabilities.json");
for(const [fixture,schema] of Object.entries(positive)){
 const validate=validators.get(schema);
 if(!validate(readJson(fixture))) throw new Error("positive fixture failed "+fixture+" "+JSON.stringify(validate.errors));
 console.log("PASS AJV POSITIVE "+fixture);
}
for(const [fixture,schema] of Object.entries(negative)){
 const validate=validators.get(schema);
 if(validate(readJson(fixture))) throw new Error("negative fixture unexpectedly passed "+fixture);
 console.log("PASS AJV EXPECTED-REJECTION "+fixture);
}
const vector=readJson("contracts/fixtures/jcs-cross-language-vector.json");
const jsCanonical=canonicalize(vector);
const output=process.env.JCS_OUTPUT;
if(!output) throw new Error("JCS_OUTPUT is required for Python/JavaScript canonicalization cross-check");
const pyCanonical=fs.readFileSync(output,"utf8");
if(jsCanonical!==pyCanonical) throw new Error("Python rfc8785 and JavaScript canonicalize outputs differ");
console.log("PASS RFC8785 cross-language canonicalization (Python rfc8785 0.1.4 == canonicalize 5.1.0)");
const refs=readJson("contracts/fixtures/jcs-reference-vectors.json");
for(const item of refs.vectors){
 const actual=canonicalize(JSON.parse(item.input));
 if(actual!==item.expectedCanonical) throw new Error("RFC8785 reference vector mismatch "+item.id);
 console.log("PASS RFC8785 REFERENCE "+item.id);
}
const numberVectors=readJson("contracts/fixtures/jcs-number-serialization-vectors.json");
for(const item of numberVectors.vectors){
 const n=Buffer.from(item.ieee754Hex,"hex").readDoubleBE(0);
 let actual,failed=false;
 try { actual=canonicalize({n}); } catch(e) { failed=true; }
 if(item.expected===null){
  if(!failed) throw new Error("RFC8785 non-finite number unexpectedly accepted "+item.id);
  console.log("PASS RFC8785 NUMBER-REJECT "+item.id);
 } else {
  const expected="{\"n\":"+item.expected+"}";
  if(failed || actual!==expected) throw new Error("RFC8785 number mismatch "+item.id+" got "+actual);
  console.log("PASS RFC8785 NUMBER "+item.id);
 }
}
console.log("Validator: Ajv 8.17.1 + ajv-formats 3.0.1 + canonicalize 5.1.0; Draft 2020-12");
console.log("RESULT: PASS; independent schema/meta-schema cross-check. Semantic rules separately exercised by Python runner.");
