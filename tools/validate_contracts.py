#!/usr/bin/env python3
"""Independent Draft 2020-12 schema and pinned fixture validator for SYNTAX."""
from __future__ import annotations
import copy, hashlib, json, math, os, re, struct, subprocess, sys, unicodedata
import rfc8785
from importlib.metadata import version as package_version
from pathlib import Path

PIN = "293baa3555d3292b93427fbc203b01d3415c805f"
HOST_API = "1.1.0"
SCHEMAS = ["schemas/plugin-manifest.schema.json", "schemas/plugin-protocol.schema.json", "schemas/publisher-statement.schema.json", "schemas/plugin-capability-catalogue.schema.json", "docs/contracts/diagnostics-report-v1.schema.json"]
POSITIVE = {
 "contracts/fixtures/manifest.valid-minimal.json":"schemas/plugin-manifest.schema.json",
 "contracts/fixtures/protocol.request-panel.json":"schemas/plugin-protocol.schema.json",
 "contracts/fixtures/protocol.request-storage-put.json":"schemas/plugin-protocol.schema.json",
 "contracts/fixtures/protocol.response-health-summary.json":"schemas/plugin-protocol.schema.json",
 "contracts/fixtures/protocol.error-permission-denied.json":"schemas/plugin-protocol.schema.json",
 "contracts/fixtures/protocol.request-diagnostics-report.json":"schemas/plugin-protocol.schema.json",
 "contracts/fixtures/protocol.response-diagnostics-report.json":"schemas/plugin-protocol.schema.json",
 "contracts/fixtures/protocol.event-lifecycle-start-diagnostics.json":"schemas/plugin-protocol.schema.json",
 "contracts/fixtures/protocol.event-permission-changed-diagnostics.json":"schemas/plugin-protocol.schema.json",
 "contracts/fixtures/publisher-statement.shape-only.json":"schemas/publisher-statement.schema.json",\n "docs/contracts/fixtures/diagnostics-report-v1/valid-overview.json":"docs/contracts/diagnostics-report-v1.schema.json",\n "docs/contracts/fixtures/diagnostics-report-v1/valid-detailed.json":"docs/contracts/diagnostics-report-v1.schema.json"}
NEGATIVE_SCHEMA = {
 "contracts/fixtures/manifest.invalid-unknown-field.json":"schemas/plugin-manifest.schema.json",
 "contracts/fixtures/protocol.invalid-unknown-method.json":"schemas/plugin-protocol.schema.json",
 "contracts/fixtures/publisher-statement.invalid-non-utc.json":"schemas/publisher-statement.schema.json",\n "docs/contracts/fixtures/diagnostics-report-v1/invalid-raw-log.json":"docs/contracts/diagnostics-report-v1.schema.json",\n "docs/contracts/fixtures/diagnostics-report-v1/invalid-unknown-field.json":"docs/contracts/diagnostics-report-v1.schema.json",\n "docs/contracts/fixtures/diagnostics-report-v1/invalid-overview-detail-leak.json":"docs/contracts/diagnostics-report-v1.schema.json",\n "docs/contracts/fixtures/diagnostics-report-v1/invalid-redaction-claims.json":"docs/contracts/diagnostics-report-v1.schema.json"}
NEGATIVE_SEMANTIC = ["contracts/fixtures/manifest.invalid-duplicate-capability-id.json","contracts/fixtures/manifest.invalid-api-range.json","contracts/fixtures/manifest.invalid-entry-not-in-inventory.json"]

def unique_pairs(pairs):
    result = {}
    for key, value in pairs:
        if key in result: raise ValueError("duplicate JSON key: " + key)
        result[key] = value
    return result

def reject_constant(value):
    raise ValueError("non-JSON numeric constant: " + value)

def parse_strict(raw, label):
    if raw.startswith("\ufeff"): raise ValueError("UTF-8 BOM forbidden: " + label)
    return json.loads(raw, object_pairs_hook=unique_pairs, parse_constant=reject_constant)

def parse_strict_bytes(raw, label):
    try: decoded=raw.decode("utf-8","strict")
    except UnicodeDecodeError as exc: raise ValueError("invalid UTF-8: "+label) from exc
    return parse_strict(decoded,label)

def load(root, rel):
    return parse_strict((root / rel).read_text(encoding="utf-8"), rel)

def semver(value):
    if not isinstance(value,str) or not re.fullmatch(r"(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)", value):
        raise ValueError("invalid strict SemVer: " + str(value))
    return tuple(int(x) for x in value.split("."))

def canonical_path_errors(value):
    errors=[]
    if not isinstance(value,str) or not value.isascii(): return ["path is not ASCII"]
    if not value.startswith("plugin/"): errors.append("path is outside plugin/")
    if "\\" in value or ":" in value or value.startswith("/"): errors.append("path contains forbidden separator or prefix")
    parts=value.split("/")
    if any(part in ("",".","..") for part in parts): errors.append("path contains empty or dot segment")
    if any(part.endswith(("."," ")) for part in parts): errors.append("path segment has trailing dot/space")
    reserved=re.compile(r"(?i)^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\..*)?$")
    if any(reserved.fullmatch(part) for part in parts): errors.append("path contains reserved device name")
    if any(ord(ch)<32 or ord(ch)==127 for ch in value): errors.append("path contains control character")
    return errors

def semantic_errors(manifest, catalogue):
    errors=[]
    caps=manifest["requestedCapabilities"]
    cap_ids=[x["id"] for x in caps]
    if len(cap_ids)!=len(set(cap_ids)): errors.append("duplicate requested capability ID")
    cat={x["id"]:x["version"] for x in catalogue["capabilities"]}
    absent=set(catalogue["explicitlyAbsent"])
    for item in caps:
        if item["id"].split(".")[0] in absent: errors.append("requested capability is explicitly absent: "+item["id"])
        elif item["id"] not in cat: errors.append("unknown capability ID: "+item["id"])
        elif item["version"]!=cat[item["id"]]: errors.append("unsupported capability version: "+item["id"])
    try:
        lo=semver(manifest["hostApi"]["minimum"]); hi=semver(manifest["hostApi"]["maximumExclusive"]); host=semver(HOST_API)
        if lo>=hi: errors.append("host API minimum must be lower than maximumExclusive")
        if not (lo<=host<hi): errors.append("host API version is outside declared range")
    except ValueError as exc: errors.append(str(exc))
    paths=[x["path"] for x in manifest["files"]]
    if manifest["entry"] not in paths: errors.append("entry path absent from files inventory")
    if len(paths)!=len(set(paths)): errors.append("duplicate inventory path")
    normalized=[unicodedata.normalize("NFC",p).casefold() for p in paths]
    if len(normalized)!=len(set(normalized)): errors.append("inventory path collision after NFC/casefold")
    for p in paths: errors.extend(canonical_path_errors(p))
    if paths!=sorted(paths,key=lambda p:p.encode("ascii")): errors.append("inventory is not sorted by ASCII path bytes")
    if manifest["dependencies"]: errors.append("v1 dependencies must be empty")
    if manifest["runtime"]!={"name":"syntax-js-sandbox","version":"1"}: errors.append("runtime pair is not the supported v1 draft pair")
    return errors

def catalogue_errors(catalogue, protocol_schema=None):
    errors=[]
    ids=[x["id"] for x in catalogue["capabilities"]]
    if len(ids)!=len(set(ids)): errors.append("duplicate capability ID")
    methods=[m for x in catalogue["capabilities"] for m in x["methods"]]
    if len(methods)!=len(set(methods)): errors.append("method maps to more than one capability")
    if any(x["defaultGrant"] is not False for x in catalogue["capabilities"]): errors.append("capability is not default-deny")
    if set(x.split(".")[0] for x in ids).intersection(catalogue["explicitlyAbsent"]): errors.append("capability category is both active and explicitly absent")
    if protocol_schema:
        protocol_methods=set(protocol_schema["$defs"]["request"]["properties"]["method"]["enum"])
        if set(methods)!=protocol_methods: errors.append("catalogue methods do not exactly match protocol request allowlist")
        events=protocol_schema["$defs"]["event"]["oneOf"]
        start_ids=set(events[0]["properties"]["params"]["properties"]["grantedCapabilities"]["items"]["properties"]["id"]["enum"])
        changed_ids=set(events[2]["properties"]["params"]["properties"]["capabilityId"]["enum"])
        if set(ids)!=start_ids: errors.append("catalogue capability IDs do not exactly match lifecycle.start grant allowlist")
        if set(ids)!=changed_ids: errors.append("catalogue capability IDs do not exactly match lifecycle.permission_changed allowlist")
    return errors

def publisher_binding_errors(manifest, statement):
    errors=[]
    if statement["pluginId"]!=manifest["id"]: errors.append("publisher pluginId does not match manifest id")
    if statement["pluginVersion"]!=manifest["version"]: errors.append("publisher pluginVersion does not match manifest version")
    if statement["publisherId"]!=manifest["publisher"]["id"]: errors.append("publisher publisherId does not match manifest publisher.id")
    return errors

def canonical_json(value):
    return rfc8785.dumps(value)

def publisher_digest_errors(manifest, manifest_raw, statement):
    errors=[]
    actual_manifest=hashlib.sha256(manifest_raw).hexdigest()
    if statement["manifestSha256"]!=actual_manifest: errors.append("manifest SHA-256 does not bind exact raw manifest bytes")
    ordered=sorted(manifest["files"],key=lambda item:item["path"].encode("ascii"))
    actual_inventory=hashlib.sha256(canonical_json(ordered)).hexdigest()
    if statement["payloadInventorySha256"]!=actual_inventory: errors.append("inventory SHA-256 does not bind canonical sorted inventory")
    return errors

def value_shape_errors(value, depth=1):
    errors=[]
    if depth>16: errors.append("storage value exceeds 16 nesting levels"); return errors
    if isinstance(value,float) and not math.isfinite(value): errors.append("storage value contains non-finite number")
    if isinstance(value,(dict,list)):
        if len(value)>256: errors.append("storage object/array exceeds 256 immediate members")
        children=value.values() if isinstance(value,dict) else value
        for child in children: errors.extend(value_shape_errors(child,depth+1))
    return errors

def storage_value_errors(value):
    errors=value_shape_errors(value)
    try:
        encoded=json.dumps(value,ensure_ascii=False,separators=(",",":"),allow_nan=False).encode("utf-8")
        if len(encoded)>16*1024: errors.append("storage value exceeds 16 KiB UTF-8 serialized limit")
    except (TypeError,ValueError): errors.append("storage value is not strict JSON")
    return errors

def health_summary_errors(summary):
    errors=[]
    ids=[x["id"] for x in summary["subsystems"]]
    if len(ids)!=len(set(ids)): errors.append("health subsystem IDs are not unique")
    stamp=summary["checkedAt"]
    if not stamp.endswith("Z"): errors.append("health checkedAt is not UTC Z form")
    return errors

def diagnostics_report_semantic_errors(report):
    errors=[]
    sections=report.get("sections",{})
    error_section=sections.get("errors",{})
    severity=error_section.get("severityCounts",{})
    if sum(severity.values()) != error_section.get("recentCount"):
        errors.append("diagnostics severity counts do not match recentCount")
    runtime=sections.get("pluginRuntime",{}).get("counts",{})
    if runtime.get("installed",0) < len(report.get("plugins",[])):
        errors.append("diagnostics plugin list exceeds installed count")
    if runtime.get("installed",0) < sum(runtime.get(k,0) for k in ("enabled","disabled","failed")):
        errors.append("diagnostics plugin state counts exceed installed count")
    sensitive=re.compile(r"https?://|\\bwww\\.|\\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\\.[A-Z]{2,}\\b|\\bBearer\\s+\\S+|-----BEGIN [A-Z ]*PRIVATE KEY-----|(?:^|[\\s=:])(?:/[A-Za-z0-9._-]+){2,}(?:$|[\\s])",re.I)
    for plugin in report.get("plugins",[]):
        name=plugin.get("displayName","")
        if sensitive.search(name):
            errors.append("diagnostics displayName contains prohibited sensitive text")
    return errors

def method_capability_map(catalogue):
    return {method:cap["id"] for cap in catalogue["capabilities"] for method in cap["methods"]}

def request_declaration_errors(request, manifest, catalogue):
    errors=[]
    required=method_capability_map(catalogue).get(request["method"])
    if required is None: return ["request method has no catalogue capability"]
    declared={x["id"]:x["version"] for x in manifest["requestedCapabilities"]}
    cap=next((x for x in catalogue["capabilities"] if x["id"]==required),None)
    if required not in declared: errors.append("manifest does not request method capability: "+required)
    elif cap and declared[required]!=cap["version"]: errors.append("manifest requests wrong capability version: "+required)
    if request["method"]=="storage.put":
        errors.extend(storage_value_errors(request["params"]["value"]))
    return errors

def response_method_errors(request, response):
    if response["type"]!="response" or response["ok"] is False: return []
    result=response["result"]; method=request["method"]
    if method=="ui.panel.present": ok=set(result)=={"panelId","presentation"} and result.get("presentation")=="accepted"
    elif method=="storage.get": ok=(result=={"found":False}) or (set(result)=={"found","value"} and result.get("found") is True)
    elif method=="storage.put": ok=result=={"stored":True}
    elif method=="storage.delete": ok=set(result)=={"deleted"} and isinstance(result.get("deleted"),bool)
    elif method=="health.summary.read": ok=set(result)=={"schemaVersion","checkedAt","overallStatus","subsystems"} and not health_summary_errors(result)
    elif method=="diagnostics.report.present": ok=set(result)=={"reportId","presentation"} and result.get("presentation")=="accepted"
    else: ok=False
    return [] if ok else ["successful response result does not match originating method: "+method]

def correlation_errors(request, response, request_session, response_session):
    errors=[]
    if request["id"]!=response["id"]: errors.append("response ID does not match pending request")
    if request_session!=response_session: errors.append("response session does not match request session")
    errors.extend(response_method_errors(request,response))
    return errors

def pending_id_errors(requests):
    ids=[x["id"] for x in requests]
    return ["duplicate request ID while outstanding"] if len(ids)!=len(set(ids)) else []

def assert_schema(instance, schema, label, validator):
    errors=list(validator.iter_errors(instance))
    if errors: raise AssertionError(label+" failed schema: "+"; ".join(e.message for e in errors))

def main():
    if len(sys.argv)!=2: raise SystemExit("usage: validate_contracts.py CONTRACT_ROOT")
    root=Path(sys.argv[1]).resolve()
    handoff=(root/"docs/CONTRACT_HANDOFF.md").read_text(encoding="utf-8")
    match=re.search(r"Exact source commit:\s*`([0-9a-f]{40})`",handoff)
    if not match or match.group(1)!=PIN: raise SystemExit("contract handoff pin mismatch: expected "+PIN)
    descriptor=load(root,"contracts/host-contract.json")
    if descriptor.get("contractVersion")!="0.2.0-draft" or descriptor.get("contractId")!="syntax.plugin-host": raise SystemExit("contract descriptor does not match pinned handoff")
    from jsonschema import Draft202012Validator, FormatChecker
    checker=FormatChecker()
    schemas={p:load(root,p) for p in SCHEMAS}
    results=[]
    for p,schema in schemas.items():
        Draft202012Validator.check_schema(schema)
        results.append("PASS META "+p)
    validators={p:Draft202012Validator(s,format_checker=checker) for p,s in schemas.items()}
    cat_schema=schemas["schemas/plugin-capability-catalogue.schema.json"]
    protocol_schema=schemas["schemas/plugin-protocol.schema.json"]
    manifest_schema=schemas["schemas/plugin-manifest.schema.json"]
    catalogue=load(root,"contracts/plugin-capabilities.json")
    assert_schema(catalogue,cat_schema,"capability catalogue",validators["schemas/plugin-capability-catalogue.schema.json"])
    cat_errors=catalogue_errors(catalogue,protocol_schema)
    if cat_errors: raise AssertionError("catalogue semantic failure: "+"; ".join(cat_errors))
    results.append("PASS SCHEMA + SEMANTIC catalogue/protocol method parity")
    for fixture,schema_path in POSITIVE.items():
        assert_schema(load(root,fixture),schemas[schema_path],fixture,validators[schema_path])
        results.append("PASS POSITIVE "+fixture)
    for fixture,schema_path in NEGATIVE_SCHEMA.items():
        instance=load(root,fixture)
        if not list(validators[schema_path].iter_errors(instance)): raise AssertionError("negative schema fixture unexpectedly passed: "+fixture)
        results.append("PASS EXPECTED-REJECTION "+fixture)
    for fixture in NEGATIVE_SEMANTIC:
        instance=load(root,fixture)
        assert_schema(instance,manifest_schema,fixture,validators["schemas/plugin-manifest.schema.json"])
        semantic=semantic_errors(instance,catalogue)
        if not semantic: raise AssertionError("semantic fixture unexpectedly passed: "+fixture)
        results.append("PASS EXPECTED-SEMANTIC-REJECTION "+fixture+": "+"; ".join(semantic))
    valid=load(root,"contracts/fixtures/manifest.valid-minimal.json")
    valid_raw=(root/"contracts/fixtures/manifest.valid-minimal.json").read_bytes()
    if semantic_errors(valid,catalogue): raise AssertionError("valid minimal manifest failed semantic checks")
    results.append("PASS SEMANTIC valid minimal manifest")

    def expect_semantic(label,candidate,expected):
        assert_schema(candidate,manifest_schema,label,validators["schemas/plugin-manifest.schema.json"])
        got=semantic_errors(candidate,catalogue)
        if not any(expected in item for item in got): raise AssertionError(label+" did not trigger "+expected+"; got "+str(got))
        results.append("PASS GENERATED-SEMANTIC-REJECTION "+label)
    unknown=copy.deepcopy(valid); unknown["requestedCapabilities"][0]["id"]="unknown.feature"
    expect_semantic("unknown capability",unknown,"unknown capability ID")
    absent=copy.deepcopy(valid); absent["requestedCapabilities"][0]["id"]="network.access"
    expect_semantic("explicitly absent capability",absent,"explicitly absent")
    capver=copy.deepcopy(valid); capver["requestedCapabilities"][0]["version"]=99
    expect_semantic("unsupported capability version",capver,"unsupported capability version")
    collision=copy.deepcopy(valid); collision["files"].append({"path":"plugin/MAIN.js","size":0,"sha256":"e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"})
    expect_semantic("case-fold inventory collision",collision,"NFC/casefold")
    unsorted=copy.deepcopy(valid); unsorted["files"].extend([
      {"path":"plugin/z.js","size":0,"sha256":"e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"},
      {"path":"plugin/a.js","size":0,"sha256":"e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"}])
    expect_semantic("unsorted inventory",unsorted,"not sorted by ASCII")

    raw_text=valid_raw.decode("utf-8")
    duplicate=raw_text.replace('"name": "Sample Plugin",','"name": "Sample Plugin",\n  "name": "Shadow Plugin",',1)
    for label,payload,expected in [
      ("duplicate JSON object key",duplicate.encode("utf-8"),"duplicate JSON key"),
      ("UTF-8 BOM",b"\xef\xbb\xbf"+valid_raw,"BOM"),
      ("invalid UTF-8",b"\xff\xfe","invalid UTF-8"),
      ("non-JSON NaN",b'{"value":NaN}',"non-JSON numeric constant")]:
        try: parse_strict_bytes(payload,label)
        except ValueError as exc:
            if expected not in str(exc): raise AssertionError(label+" rejected for wrong reason: "+str(exc))
            results.append("PASS STRICT-PARSER "+label)
        else: raise AssertionError("strict parser accepted "+label)

    statement=load(root,"contracts/fixtures/publisher-statement.shape-only.json")
    if publisher_binding_errors(valid,statement): raise AssertionError("shape-only publisher statement identity should match valid manifest")
    results.append("PASS PUBLISHER-SHAPE identity binding (no signature/trust)")
    mismatch=copy.deepcopy(statement); mismatch["publisherId"]="org.example.other"
    if not publisher_binding_errors(valid,mismatch): raise AssertionError("publisher identity mismatch was not detected")
    results.append("PASS PUBLISHER-SHAPE expected identity mismatch")
    digest_statement=copy.deepcopy(statement)
    digest_statement["manifestSha256"]=hashlib.sha256(valid_raw).hexdigest()
    digest_statement["payloadInventorySha256"]=hashlib.sha256(canonical_json(valid["files"])).hexdigest()
    if publisher_digest_errors(valid,valid_raw,digest_statement): raise AssertionError("synthetic exact publisher digests did not validate")
    digest_statement["manifestSha256"]="0"*64
    if not any("manifest SHA-256" in x for x in publisher_digest_errors(valid,valid_raw,digest_statement)):
        raise AssertionError("manifest digest mismatch was not detected")
    results.append("PASS PUBLISHER-SHAPE exact digest binding and tamper rejection (no signature/trust)")

    # Semantic checks for protocol requests and storage values.
    req_panel=load(root,"contracts/fixtures/protocol.request-panel.json")
    req_storage=load(root,"contracts/fixtures/protocol.request-storage-put.json")
    if request_declaration_errors(req_panel,valid,catalogue): raise AssertionError("panel request should be declared by valid manifest")
    results.append("PASS PROTOCOL request method to declared capability")
    if not any("does not request method capability" in x for x in request_declaration_errors(req_storage,valid,catalogue)):
        raise AssertionError("storage request accepted without declared storage capability")
    results.append("PASS PROTOCOL undeclared method capability rejection")
    storage_manifest=copy.deepcopy(valid)
    storage_manifest["requestedCapabilities"].append({"id":"storage.private","version":1,"reason":"Store own plugin data."})
    if request_declaration_errors(req_storage,storage_manifest,catalogue): raise AssertionError("storage request should be declared after storage capability request")
    results.append("PASS PROTOCOL storage method capability mapping")
    deep={"leaf":None}
    for _ in range(16): deep={"nested":deep}
    deep_req=copy.deepcopy(req_storage); deep_req["params"]["value"]=deep
    assert_schema(deep_req,protocol_schema,"deep storage request",validators["schemas/plugin-protocol.schema.json"])
    if not any("16 nesting levels" in x for x in request_declaration_errors(deep_req,storage_manifest,catalogue)):
        raise AssertionError("17-level storage value was not rejected")
    results.append("PASS STORAGE maximum nesting depth rejection")
    large_req=copy.deepcopy(req_storage); large_req["params"]["value"]="💠"*5000
    assert_schema(large_req,protocol_schema,"large UTF-8 storage request",validators["schemas/plugin-protocol.schema.json"])
    if not any("16 KiB UTF-8" in x for x in request_declaration_errors(large_req,storage_manifest,catalogue)):
        raise AssertionError("oversized UTF-8 storage value was not rejected")
    results.append("PASS STORAGE UTF-8 serialized byte limit rejection")

    health=load(root,"contracts/fixtures/protocol.response-health-summary.json")["result"]
    if health_summary_errors(health): raise AssertionError("valid health summary failed semantic checks")
    dup_health=copy.deepcopy(health); dup_health["subsystems"][-1]["id"]=dup_health["subsystems"][0]["id"]
    assert_schema({"protocol":"syntax.plugin/1","type":"response","id":"health-1","ok":True,"result":dup_health},protocol_schema,"duplicate health subsystem",validators["schemas/plugin-protocol.schema.json"])
    if not any("not unique" in x for x in health_summary_errors(dup_health)): raise AssertionError("duplicate health subsystem was not detected")
    results.append("PASS HEALTH unique subsystem IDs")
    bad_health=copy.deepcopy(health); bad_health["checkedAt"]="2026-12-24T12:00:00+01:00"
    if not any("UTC Z" in x for x in health_summary_errors(bad_health)): raise AssertionError("non-UTC health timestamp was not detected")
    results.append("PASS HEALTH UTC timestamp rule")

    report_schema=schemas["docs/contracts/diagnostics-report-v1.schema.json"]
    for fixture in ("docs/contracts/fixtures/diagnostics-report-v1/valid-overview.json","docs/contracts/fixtures/diagnostics-report-v1/valid-detailed.json"):
        report=load(root,fixture)
        assert_schema(report,report_schema,fixture,validators["docs/contracts/diagnostics-report-v1.schema.json"])
        report_errors=diagnostics_report_semantic_errors(report)
        if report_errors: raise AssertionError("valid Diagnostics report failed semantic checks: "+fixture+": "+"; ".join(report_errors))
        results.append("PASS DIAGNOSTICS REPORT semantic "+fixture)
    for fixture in ("docs/contracts/fixtures/diagnostics-report-v1/invalid-counts.json","docs/contracts/fixtures/diagnostics-report-v1/invalid-sensitive-display-name.json"):
        report=load(root,fixture)
        assert_schema(report,report_schema,fixture,validators["docs/contracts/diagnostics-report-v1.schema.json"])
        report_errors=diagnostics_report_semantic_errors(report)
        if not report_errors: raise AssertionError("Diagnostics semantic rejection fixture unexpectedly passed: "+fixture)
        results.append("PASS DIAGNOSTICS REPORT expected semantic rejection "+fixture+": "+"; ".join(report_errors))


    panel_response={"protocol":"syntax.plugin/1","type":"response","id":req_panel["id"],"ok":True,"result":{"panelId":"panel-1","presentation":"accepted"}}
    if correlation_errors(req_panel,panel_response,"session-a","session-a"): raise AssertionError("matching panel response/session failed correlation")
    results.append("PASS BROKER MODEL matching request/response/session")
    wrong_result=copy.deepcopy(panel_response); wrong_result["result"]={"stored":True}
    assert_schema(wrong_result,protocol_schema,"schema-valid mismatched method result",validators["schemas/plugin-protocol.schema.json"])
    if not any("does not match originating method" in x for x in correlation_errors(req_panel,wrong_result,"session-a","session-a")):
        raise AssertionError("schema-valid mismatched method result was not detected")
    results.append("PASS BROKER MODEL method-specific result correlation")
    if not any("session" in x for x in correlation_errors(req_panel,panel_response,"session-a","session-b")):
        raise AssertionError("cross-session response was not detected")
    results.append("PASS BROKER MODEL cross-session rejection")
    if not pending_id_errors([req_panel,copy.deepcopy(req_panel)]):
        raise AssertionError("duplicate outstanding request ID was not detected")
    results.append("PASS BROKER MODEL duplicate outstanding request ID")

    duplicate_method=copy.deepcopy(catalogue)
    duplicate_method["capabilities"][0]["methods"].append("storage.get")
    assert_schema(duplicate_method,cat_schema,"generated duplicate method catalogue",validators["schemas/plugin-capability-catalogue.schema.json"])
    if not any("method maps to more than one" in x for x in catalogue_errors(duplicate_method,protocol_schema)):
        raise AssertionError("duplicate capability-method mapping was not detected")
    results.append("PASS GENERATED-SEMANTIC-REJECTION duplicate capability method mapping")


    # Draft 0.2.0 host-generated diagnostics report method: response contains no report data.
    diag_req=load(root,"contracts/fixtures/protocol.request-diagnostics-report.json")
    diag_res=load(root,"contracts/fixtures/protocol.response-diagnostics-report.json")
    diag_manifest=copy.deepcopy(valid)
    diag_manifest["requestedCapabilities"].append({"id":"diagnostics.report.present","version":1,"reason":"Show the host-generated privacy-filtered diagnostics report."})
    if request_declaration_errors(diag_req,diag_manifest,catalogue): raise AssertionError("diagnostics report request should be declared")
    if not any("does not request method capability" in x for x in request_declaration_errors(diag_req,valid,catalogue)): raise AssertionError("diagnostics report request accepted without capability")
    if response_method_errors(diag_req,diag_res): raise AssertionError("diagnostics report response shape mismatch")
    if any(k in diag_res["result"] for k in ("plugins","permissions","errors","browser","updates")): raise AssertionError("diagnostics report data leaked to plugin response")
    results.append("PASS DIAGNOSTICS report capability, default-deny declaration and no-data response")
    wrong_diag=copy.deepcopy(diag_res); wrong_diag["result"]={"reportId":"report-1","presentation":"accepted","plugins":[]}
    if not response_method_errors(diag_req,wrong_diag): raise AssertionError("diagnostics response accepted report data leakage")
    results.append("PASS DIAGNOSTICS response data-leak rejection")

    index=load(root,"contracts/fixtures/fixture-set.json")
    jcs_vector=load(root,index["jcsCanonicalizationVector"])
    jcs_bytes=canonical_json(jcs_vector)
    jcs_output=os.environ.get("JCS_OUTPUT")
    if jcs_output: Path(jcs_output).write_bytes(jcs_bytes)
    results.append("PASS RFC8785 Python canonicalization vector")
    ref_vectors=load(root,index["jcsReferenceVectors"])
    for vector in ref_vectors["vectors"]:
        parsed=parse_strict(vector["input"],"RFC8785 reference "+vector["id"])
        actual=canonical_json(parsed).decode("utf-8")
        if actual!=vector["expectedCanonical"]: raise AssertionError("RFC8785 reference mismatch: "+vector["id"])
        results.append("PASS RFC8785 REFERENCE "+vector["id"])
    number_vectors=load(root,index["jcsNumberSerializationVectors"])
    for vector in number_vectors["vectors"]:
        number=struct.unpack(">d",bytes.fromhex(vector["ieee754Hex"]))[0]
        try: actual=canonical_json({"n":number}).decode("utf-8")
        except Exception:
            if vector["expected"] is not None: raise AssertionError("RFC8785 number unexpectedly rejected: "+vector["id"])
            results.append("PASS RFC8785 NUMBER-REJECT "+vector["id"])
        else:
            expected='{"n":'+vector["expected"]+'}'
            if vector["expected"] is None or actual!=expected: raise AssertionError("RFC8785 number mismatch: "+vector["id"]+" got "+actual)
            results.append("PASS RFC8785 NUMBER "+vector["id"])
    if len(ref_vectors["vectors"])!=index["jcsReferenceVectorCount"] or len(number_vectors["vectors"])!=index["jcsNumberSerializationVectorCount"]:
        raise AssertionError("RFC8785 vector index counts mismatch")
    if len(index["positiveFixtures"])!=len(POSITIVE) or len(index["negativeSchemaFixtures"])!=len(NEGATIVE_SCHEMA) or len(index["negativeSemanticFixtures"])!=len(NEGATIVE_SEMANTIC):
        raise AssertionError("fixture index counts differ from runner inventory")
    archive_index=load(root,index["hostileArchiveCaseIndex"])
    case_ids=[x["id"] for x in archive_index["cases"]]
    if index["hostileArchiveCaseCount"]!=len(case_ids) or len(case_ids)!=len(set(case_ids)):
        raise AssertionError("hostile archive case count or ID uniqueness mismatch")
    for case in archive_index["cases"]:
        has_code=bool(case.get("expectedStructuralCode"))
        if has_code != (case["expected"]=="reject_before_extraction"):
            raise AssertionError("structural rejection code missing or unexpected for "+case["id"])
    results.append("PASS FIXTURE INDEX and 44 unique hostile archive case IDs with expected structural codes")
    print("Validator: python-jsonschema "+package_version("jsonschema")+"; rfc8785 "+package_version("rfc8785")+"; Draft202012Validator; FormatChecker enabled")
    print("Pinned contract snapshot: "+PIN)
    for item in results: print(item)
    print("RESULT: PASS ("+str(len(results))+" checks); semantic/broker checks are reference validation only; no ZIP parser, cryptographic trust, production broker or Android runtime claim.")

if __name__=="__main__": main()
