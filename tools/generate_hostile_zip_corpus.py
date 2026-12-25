#!/usr/bin/env python3
"""Deterministically generate the indexed SYNTAX hostile ZIP corpus.

This is a test-vector generator only. It never extracts or executes package contents,
never signs packages, and uses only zero-filled signature placeholders.
"""
from __future__ import annotations
import hashlib, io, json, os, struct, stat, sys, warnings, zipfile
from pathlib import Path
import rfc8785

VERSION = "syntax-hostile-zip-generator/0.1.0"
ZERO_SIG = bytes(64)
EMPTY_SHA = hashlib.sha256(b"").hexdigest()
REGULAR = stat.S_IFREG | 0o644

def sha(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()

def compact(value) -> bytes:
    return json.dumps(value, ensure_ascii=False, separators=(",", ":"), allow_nan=False).encode("utf-8")

def make_manifest(payloads, entry="plugin/main.js"):
    files = [{"path": n, "size": len(data), "sha256": sha(data)} for n, data, _mode, _comp in payloads]
    files.sort(key=lambda x: x["path"].encode("ascii", "strict"))
    return {
        "manifestVersion": 1, "id": "org.example.syntax.sample", "version": "1.0.0",
        "name": "ZIP Corpus Fixture", "description": "Synthetic unsigned parser test vector.",
        "publisher": {"id": "org.example.publisher", "displayName": "Example Publisher"},
        "entry": entry, "runtime": {"name": "syntax-js-sandbox", "version": "1"},
        "hostApi": {"minimum": "1.0.0", "maximumExclusive": "2.0.0"},
        "requestedCapabilities": [{"id": "ui.panel.present", "version": 1, "reason": "Show a test result panel."}],
        "dependencies": [], "files": files, "dataSchemaVersion": 1
    }

def make_publisher(manifest, manifest_raw):
    ordered = sorted(manifest["files"], key=lambda x: x["path"].encode("ascii", "strict"))
    return {
        "format": "syntax-publisher-statement/1",
        "pluginId": manifest["id"], "pluginVersion": manifest["version"],
        "publisherId": manifest["publisher"]["id"],
        "manifestSha256": sha(manifest_raw),
        "payloadInventorySha256": sha(rfc8785.dumps(ordered)),
        "packageFormat": "syntax-plugin-zip/1",
        "keyId": "test-fixture-key-not-real",
        "createdAt": "2026-12-24T00:00:00Z",
        "signatureAlgorithm": "Ed25519"
    }

def zip_info(name, mode=REGULAR, compression=zipfile.ZIP_STORED):
    info = zipfile.ZipInfo(name, date_time=(2020, 1, 1, 0, 0, 0))
    info.create_system = 3
    info.external_attr = (mode & 0xFFFF) << 16
    info.compress_type = compression
    info.flag_bits = 0
    return info

def build_zip(payloads, manifest=None, publisher=None, signature=ZERO_SIG,
              root_extras=(), payload_overrides=None):
    manifest = manifest if manifest is not None else make_manifest(payloads)
    manifest_raw = compact(manifest)
    publisher = publisher if publisher is not None else make_publisher(manifest, manifest_raw)
    publisher_raw = compact(publisher)
    entries = [
        ("manifest.json", manifest_raw, REGULAR, zipfile.ZIP_STORED),
        ("META-INF/syntax/publisher.json", publisher_raw, REGULAR, zipfile.ZIP_STORED),
        ("META-INF/syntax/publisher.sig", signature, REGULAR, zipfile.ZIP_STORED)
    ]
    entries.extend((n, d, m, c) for n, d, m, c in payloads)
    entries.extend(root_extras)
    out = io.BytesIO()
    with warnings.catch_warnings():
        warnings.simplefilter("ignore", UserWarning)
        with zipfile.ZipFile(out, "w", allowZip64=True) as zf:
            for name, data, mode, comp in entries:
                zf.writestr(zip_info(name, mode, comp), data)
    return out.getvalue()

def find_eocd(data):
    pos = data.rfind(b"PK\x05\x06")
    if pos < 0: raise ValueError("EOCD not found")
    return pos

def central_records(data):
    records=[]
    pos=0
    while True:
        pos=data.find(b"PK\x01\x02",pos)
        if pos<0: break
        if pos+46>len(data): raise ValueError("truncated central record")
        n,e,c=struct.unpack_from("<HHH",data,pos+28)
        records.append(pos)
        pos += 46+n+e+c
    return records

def local_record(data, wanted=b"plugin/main.js"):
    pos=0
    while True:
        pos=data.find(b"PK\x03\x04",pos)
        if pos<0: raise ValueError("local record not found")
        if pos+30>len(data): raise ValueError("truncated local record")
        n,e=struct.unpack_from("<HH",data,pos+26)
        name=data[pos+30:pos+30+n]
        if name==wanted:
            comp=struct.unpack_from("<I",data,pos+18)[0]
            return pos, pos+30+n+e, comp, n
        pos += 30+n+e+struct.unpack_from("<I",data,pos+18)[0]

def patch_names(data, old, new, local=True, central=True):
    if len(old)!=len(new): raise ValueError("name patch must preserve byte length")
    buf=bytearray(data)
    if local:
        pos=0
        while True:
            pos=buf.find(b"PK\x03\x04",pos)
            if pos<0: break
            n,e=struct.unpack_from("<HH",buf,pos+26)
            start=pos+30
            if bytes(buf[start:start+n])==old: buf[start:start+n]=new
            pos=start+n+e+struct.unpack_from("<I",buf,pos+18)[0]
    if central:
        for pos in central_records(bytes(buf)):
            n=struct.unpack_from("<H",buf,pos+28)[0]
            start=pos+46
            if bytes(buf[start:start+n])==old: buf[start:start+n]=new
    return bytes(buf)

def patch_flags(data, mask):
    buf=bytearray(data)
    pos=0
    while True:
        pos=buf.find(b"PK\x03\x04",pos)
        if pos<0: break
        flags=struct.unpack_from("<H",buf,pos+6)[0]
        struct.pack_into("<H",buf,pos+6,flags|mask)
        pos += 30
    for pos in central_records(bytes(buf)):
        flags=struct.unpack_from("<H",buf,pos+8)[0]
        struct.pack_into("<H",buf,pos+8,flags|mask)
    return bytes(buf)

def patch_crc_payload(data):
    buf=bytearray(data)
    _h,start,comp,_n=local_record(bytes(buf))
    if comp<1: raise ValueError("fixture payload unexpectedly empty")
    buf[start] ^= 0x01
    return bytes(buf)

def patch_central_offset(data, mode):
    buf=bytearray(data)
    recs=central_records(bytes(buf))
    if len(recs)<2: raise ValueError("requires at least two central entries")
    first=struct.unpack_from("<I",buf,recs[0]+42)[0]
    if mode=="duplicate": value=first
    elif mode=="overlap": value=first+1
    else: raise ValueError(mode)
    struct.pack_into("<I",buf,recs[1]+42,value)
    return bytes(buf)

def patch_zip64(data):
    e=find_eocd(data)
    entries=struct.unpack_from("<H",data,e+10)[0]
    cd_size=struct.unpack_from("<I",data,e+12)[0]
    cd_off=struct.unpack_from("<I",data,e+16)[0]
    record_off=e
    z64=struct.pack("<IQHHIIQQQQ",0x06064B50,44,45,45,0,0,entries,entries,cd_size,cd_off)
    locator=struct.pack("<IIQI",0x07064B50,0,record_off,1)
    classic=bytearray(data[e:e+22])
    struct.pack_into("<HHHHII",classic,4,0,0,0xFFFF,0xFFFF,0xFFFFFFFF,0xFFFFFFFF)
    return data[:e]+z64+locator+bytes(classic)

def patch_multidisk(data):
    buf=bytearray(data); e=find_eocd(buf)
    struct.pack_into("<HH",buf,e+4,1,1)
    for pos in central_records(bytes(buf)):
        struct.pack_into("<H",buf,pos+34,1)
    return bytes(buf)

def patch_oob_central(data):
    buf=bytearray(data); e=find_eocd(buf)
    struct.pack_into("<I",buf,e+16,0xFFFFFF00)
    return bytes(buf)

def patch_truncated(data):
    return data[:-10]

def patch_trailing(data):
    return data+b"SYNTAX-POLYGLOT-TRAILER"

def patch_local_mismatch(data):
    return patch_names(data,b"plugin/main.js",b"plugin/evil.js",local=True,central=False)

def patch_nul_name(data):
    return patch_names(data,b"plugin/main.js",b"plugin/\x00ain.js")

def patch_invalid_utf8(data):
    return patch_flags(patch_names(data,b"plugin/main.js",b"plugin/\xffain.js"),0x0800)

def patch_unsupported_flags(data):
    return patch_flags(data,0x0040)

def patch_encrypted(data):
    return patch_flags(data,0x0001)

def patch_duplicate_manifest(data):
    extra=("manifest.json",b'{"shadow":true}',REGULAR,zipfile.ZIP_STORED)
    # Rebuild by appending a second local/central entry using zipfile's deterministic writer.
    payload=[("plugin/main.js",b"// synthetic fixture\n",REGULAR,zipfile.ZIP_STORED)]
    base=build_zip(payload)
    return append_duplicate_entry(base,extra)

def append_duplicate_entry(data, entry):
    # Rebuild the archive from its known fixture entries plus a second manifest candidate.
    with zipfile.ZipFile(io.BytesIO(data),"r") as src:
        items=[(i.filename,src.read(i),i.external_attr>>16, i.compress_type) for i in src.infolist()]
    items.append(entry)
    out=io.BytesIO()
    with warnings.catch_warnings():
        warnings.simplefilter("ignore",UserWarning)
        with zipfile.ZipFile(out,"w") as zf:
            for n,d,m,c in items: zf.writestr(zip_info(n,m,c),d)
    return out.getvalue()

def payload(name, data=b"// fixture\n", mode=REGULAR, comp=zipfile.ZIP_STORED):
    return (name,data,mode,comp)

def default_payload():
    return [payload("plugin/main.js",b"// synthetic plugin test fixture\n")]

def case_data(case_id):
    base=default_payload()
    manifest=make_manifest(base)
    publisher=None; sig=ZERO_SIG; extras=(); context={"signatureVerifierStub":"accept-for-test-only","noRealSignature":True}; archive=None
    if case_id in ("absolute-path","drive-path","dot-dot","backslash"):
        names={"absolute-path":"/plugin/main.js","drive-path":"C:/plugin/main.js","dot-dot":"plugin/../main.js","backslash":"plugin\\main.js"}
        archive=build_zip(base)+b""
        # Rebuild only the payload path; the manifest continues to declare plugin/main.js.
        mutated=[payload(names[case_id],base[0][1])]
        archive=build_zip(mutated,manifest=manifest)
    elif case_id=="nul-path":
        archive=patch_nul_name(build_zip(base,manifest=manifest))
    elif case_id=="duplicate-path":
        archive=build_zip(base+[payload("plugin/main.js",b"duplicate")],manifest=manifest)
    elif case_id=="casefold-collision":
        archive=build_zip(base+[payload("plugin/MAIN.js")],manifest=manifest)
    elif case_id=="unicode-normalization-collision":
        archive=build_zip(base+[payload("plugin/caf\u00e9.js"),payload("plugin/cafe\u0301.js")],manifest=manifest)
    elif case_id=="symlink-entry":
        archive=build_zip(base+[payload("plugin/link.js",b"main.js",stat.S_IFLNK|0o777)])
    elif case_id=="special-file":
        archive=build_zip(base+[payload("plugin/pipe",b"",stat.S_IFIFO|0o600)])
    elif case_id=="encrypted-entry":
        archive=patch_encrypted(build_zip(base))
    elif case_id=="unsupported-compression":
        archive=build_zip([payload("plugin/main.js",base[0][1],REGULAR,zipfile.ZIP_BZIP2)])
    elif case_id=="local-central-mismatch":
        archive=patch_local_mismatch(build_zip(base))
    elif case_id=="overlapping-ranges":
        archive=patch_central_offset(build_zip(base+[payload("plugin/other.js")]),"overlap")
    elif case_id=="duplicate-manifest":
        archive=patch_duplicate_manifest(build_zip(base))
    elif case_id=="undeclared-file":
        archive=build_zip(base+[payload("plugin/extra.js")],manifest=manifest)
    elif case_id=="missing-file":
        manifest=make_manifest(base); manifest["files"].append({"path":"plugin/missing.js","size":0,"sha256":EMPTY_SHA})
        manifest["files"].sort(key=lambda x:x["path"].encode("ascii"))
        archive=build_zip(base,manifest=manifest)
    elif case_id=="tampered-payload":
        manifest=make_manifest(base); tampered=[payload("plugin/main.js",b"// synthetic plugin test altered"+bytes([10]))]
        archive=build_zip(tampered,manifest=manifest)
    elif case_id=="oversized-entry":
        data=b"A"*(5*1024*1024+1); huge=[payload("plugin/main.js",data)]
        manifest=make_manifest(huge); manifest["files"][0]["size"]=5*1024*1024
        archive=build_zip(huge,manifest=manifest)
    elif case_id=="expansion-bomb":
        data=b"A"*(1024*1024); bomb=[payload("plugin/main.js",data,REGULAR,zipfile.ZIP_DEFLATED)]
        archive=build_zip(bomb)
        context.update({"expectedCompressionRatioOver":100})
    elif case_id in ("untrusted-publisher","revoked-key"):
        publisher=make_publisher(manifest,compact(manifest))
        publisher["keyId"]="untrusted-test-key" if case_id=="untrusted-publisher" else "revoked-test-key"
        context={"signatureVerifierStub":"accept-for-trust-state-test","trustState":"unknown" if case_id=="untrusted-publisher" else "revoked","noRealSignature":True}
        archive=build_zip(base,manifest=manifest,publisher=publisher)
    elif case_id=="api-incompatible":
        manifest=make_manifest(base); manifest["hostApi"]={"minimum":"2.0.0","maximumExclusive":"3.0.0"}
        archive=build_zip(base,manifest=manifest)
    elif case_id=="unknown-capability":
        manifest=make_manifest(base); manifest["requestedCapabilities"]=[{"id":"org.example.unknown","version":1,"reason":"Unknown capability test."}]
        archive=build_zip(base,manifest=manifest)
    elif case_id=="zip64-eocd":
        archive=patch_zip64(build_zip(base))
    elif case_id=="multi-disk":
        archive=patch_multidisk(build_zip(base))
    elif case_id=="truncated-eocd":
        archive=patch_truncated(build_zip(base))
    elif case_id=="central-directory-out-of-bounds":
        archive=patch_oob_central(build_zip(base))
    elif case_id=="duplicate-local-offset":
        archive=patch_central_offset(build_zip(base+[payload("plugin/other.js")]),"duplicate")
    elif case_id=="crc-mismatch":
        archive=patch_crc_payload(build_zip(base))
    elif case_id=="invalid-utf8-name":
        archive=patch_invalid_utf8(build_zip(base))
    elif case_id=="directory-entry":
        archive=build_zip(base,root_extras=[("plugin/",b"",REGULAR,zipfile.ZIP_STORED)])
    elif case_id=="data-descriptor-flag":
        archive=patch_flags(build_zip(base),0x0008)
    elif case_id=="unsupported-flags":
        archive=patch_unsupported_flags(build_zip(base))
    elif case_id=="trailing-polyglot-data":
        archive=patch_trailing(build_zip(base))
    elif case_id=="reserved-device-name":
        p=[payload("plugin/CON.txt")]; archive=build_zip(p,manifest=make_manifest(p,"plugin/CON.txt"))
    elif case_id=="trailing-dot-space":
        p=[payload("plugin/name.")]; archive=build_zip(p,manifest=make_manifest(p,"plugin/name."))
    elif case_id=="file-directory-collision":
        p=[payload("plugin/a"),payload("plugin/a/b")]; archive=build_zip(p,manifest=make_manifest(p,"plugin/a"))
    elif case_id=="entry-point-not-in-inventory":
        manifest=make_manifest(base); manifest["entry"]="plugin/ghost.js"; archive=build_zip(base,manifest=manifest)
    elif case_id=="inventory-order-ambiguity":
        p=[payload("plugin/a.js"),payload("plugin/z.js")]
        manifest=make_manifest(p); manifest["files"].reverse()
        archive=build_zip(p,manifest=manifest)
    elif case_id=="data-schema-version-change":
        manifest=make_manifest(base); manifest["dataSchemaVersion"]=2
        context.update({"installedDataSchemaVersion":1,"updateScenario":True})
        archive=build_zip(base,manifest=manifest)
    elif case_id=="signature-statement-mismatch":
        publisher=make_publisher(manifest,compact(manifest)); publisher["manifestSha256"]="0"*64
        archive=build_zip(base,manifest=manifest,publisher=publisher)
    elif case_id=="signature-length-invalid":
        archive=build_zip(base,signature=ZERO_SIG[:-1])
    elif case_id=="publisher-time-not-utc":
        publisher=make_publisher(manifest,compact(manifest)); publisher["createdAt"]="2026-12-24T01:00:00+01:00"
        archive=build_zip(base,manifest=manifest,publisher=publisher)
    else:
        raise KeyError("No generator for indexed case: "+case_id)
    if archive is None: raise AssertionError("case generator returned no archive: "+case_id)
    return archive,context

def main():
    if len(sys.argv)!=3: raise SystemExit("usage: generate_hostile_zip_corpus.py PINNED_CHECKOUT OUTPUT_DIR")
    root=Path(sys.argv[1]).resolve(); out=Path(sys.argv[2]).resolve()
    out.mkdir(parents=True,exist_ok=True)
    index=json.loads((root/"contracts/fixtures/package.rejection-cases.json").read_text("utf-8"))
    cases=index["cases"]
    ids=[x["id"] for x in cases]
    if len(ids)!=44 or len(ids)!=len(set(ids)): raise SystemExit("expected 44 unique indexed cases")
    positive=build_zip(default_payload())
    # Verify the unmodified positive control using the standard library reader.
    with zipfile.ZipFile(io.BytesIO(positive),"r") as zf:
        if zf.testzip() is not None: raise SystemExit("positive control failed CRC check")
        if "manifest.json" not in zf.namelist(): raise SystemExit("positive control missing manifest")
    source_hash=sha(positive)
    (out/"positive-control.zip").write_bytes(positive)
    manifest=[]
    for case in cases:
        archive,context=case_data(case["id"])
        second,context2=case_data(case["id"])
        digest=sha(archive)
        if digest!=sha(second) or context!=context2: raise SystemExit("non-deterministic generation: "+case["id"])
        name=case["id"]+".zip"
        (out/name).write_bytes(archive)
        manifest.append({
            "id":case["id"],"archive":name,"archiveSha256":digest,
            "sourceFixtureSha256":source_hash,"generator":VERSION,
            "expectedRejection":case["expected"],
            "diagnosticClass":case["id"],"expectedStructuralCode":case.get("expectedStructuralCode"),
            "mutation":case["mutation"],"context":context
        })
    corpus={"generator":VERSION,"positiveControlArchive":"positive-control.zip","sourceFixtureSha256":source_hash,"caseCount":len(manifest),"cases":manifest,"signatureNote":"All publisher.sig files are zero-filled placeholders. Trust-state cases use a verifier stub in context; no real signing keys or signatures are created."}
    (out/"corpus-manifest.json").write_text(json.dumps(corpus,indent=2,ensure_ascii=False)+"\n",encoding="utf-8")
    print("Generator: "+VERSION)
    print("Positive control SHA-256: "+source_hash)
    print("Generated "+str(len(manifest))+" deterministic hostile ZIP vectors (each generated twice and hash-compared).")
    for item in manifest: print("PASS CORPUS "+item["id"]+" "+item["archiveSha256"])
    print("RESULT: PASS; binary corpus was generated transiently for this CI run only; no parser execution, extraction, plugin execution, signing or publication.")

if __name__=="__main__": main()
