#!/usr/bin/env python3
"""Reference package-stage checks for generated SYNTAX ZIP vectors.

This is a test harness, not production admission code. It never extracts to disk,
executes plugin code or verifies real signatures.
"""
from __future__ import annotations
import hashlib, json, sys, zipfile
from pathlib import Path
from jsonschema import Draft202012Validator, FormatChecker
from validate_contracts import (
    load, parse_strict, semantic_errors,
    publisher_binding_errors, publisher_digest_errors, canonical_json
)

MAX_FILE=5*1024*1024
MAX_TOTAL=25*1024*1024
MAX_RATIO=100

class Rejected(Exception):
    def __init__(self, phase, code, detail):
        super().__init__(detail); self.phase=phase; self.code=code

def reject(phase,code,detail):
    raise Rejected(phase,code,detail)

def read_root(zf,name,limit):
    try:
        info=zf.getinfo(name)
        if info.file_size>limit: reject("reject_before_activation","ROOT_ENTRY_TOO_LARGE",name)
        with zf.open(info,"r") as stream:
            data=stream.read(limit+1)
        if len(data)>limit: reject("reject_before_activation","ROOT_ENTRY_TOO_LARGE",name)
        return data
    except KeyError:
        reject("reject_before_activation","MISSING_ROOT_ENTRY",name)

def strict_json(raw,label):
    try: return parse_strict(raw.decode("utf-8","strict"),label)
    except Exception as exc: reject("reject_before_activation","INVALID_JSON",label+": "+str(exc))

def stream_payload(zf,info,declared,sha_expected,total_so_far):
    digest=hashlib.sha256()
    count=0
    try:
        with zf.open(info,"r") as stream:
            while True:
                chunk=stream.read(65536)
                if not chunk: break
                count+=len(chunk)
                total_so_far+=len(chunk)
                if count>MAX_FILE: reject("reject_during_streaming_extraction","FILE_SIZE_LIMIT",info.filename)
                if total_so_far>MAX_TOTAL: reject("reject_during_streaming_extraction","TOTAL_SIZE_LIMIT",info.filename)
                compressed=max(1,info.compress_size)
                if count>compressed*MAX_RATIO:
                    reject("reject_during_streaming_extraction","COMPRESSION_RATIO_LIMIT",info.filename)
                digest.update(chunk)
    except zipfile.BadZipFile as exc:
        reject("reject_before_activation","CRC_MISMATCH",info.filename+": "+str(exc))
    if count!=declared["size"] or count!=info.file_size:
        reject("reject_before_activation","PAYLOAD_SIZE_MISMATCH",info.filename)
    if digest.hexdigest()!=declared["sha256"]:
        reject("reject_before_activation","PAYLOAD_SHA256_MISMATCH",info.filename)
    return total_so_far

def validate_package(archive,context,root):
    with zipfile.ZipFile(archive,"r") as zf:
        infos=zf.infolist()
        if len(infos)>64: reject("reject_before_extraction","ENTRY_COUNT_LIMIT",archive.name)
        if any(info.is_dir() for info in infos):
            reject("reject_before_extraction","DIRECTORY_ENTRY",archive.name)
        names=[info.filename for info in infos]
        if len(names)!=len(set(names)): reject("reject_before_activation","DUPLICATE_ENTRY",archive.name)
        manifest_raw=read_root(zf,"manifest.json",64*1024)
        publisher_raw=read_root(zf,"META-INF/syntax/publisher.json",16*1024)
        signature=read_root(zf,"META-INF/syntax/publisher.sig",64)
        manifest=strict_json(manifest_raw,"manifest.json")
        publisher=strict_json(publisher_raw,"publisher.json")
        manifest_schema=load(root,"schemas/plugin-manifest.schema.json")
        publisher_schema=load(root,"schemas/publisher-statement.schema.json")
        mv=Draft202012Validator(manifest_schema,format_checker=FormatChecker())
        pv=Draft202012Validator(publisher_schema,format_checker=FormatChecker())
        if list(mv.iter_errors(manifest)): reject("reject_before_activation","MANIFEST_SCHEMA","manifest schema rejected")
        if list(pv.iter_errors(publisher)): reject("reject_before_activation","PUBLISHER_SCHEMA","publisher schema rejected")
        catalogue=load(root,"contracts/plugin-capabilities.json")
        sem=semantic_errors(manifest,catalogue)
        if sem: reject("reject_before_activation","MANIFEST_SEMANTIC","; ".join(sem))
        if publisher_binding_errors(manifest,publisher):
            reject("reject_before_activation","PUBLISHER_IDENTITY","publisher/manifest identity mismatch")
        if publisher_digest_errors(manifest,manifest_raw,publisher):
            reject("reject_before_activation","PUBLISHER_DIGEST","publisher statement digest mismatch")
        if len(signature)!=64:
            reject("reject_before_activation","SIGNATURE_LENGTH","Ed25519 signature must be 64 bytes")
        if not publisher["createdAt"].endswith("Z"):
            reject("reject_before_activation","PUBLISHER_TIME_NOT_UTC","publisher timestamp must use UTC Z")
        trust=context.get("trustState","trusted-for-test-only")
        if trust=="unknown": reject("reject_before_activation","UNKNOWN_PUBLISHER","unknown publisher trust state")
        if trust=="revoked": reject("reject_before_activation","REVOKED_PUBLISHER_KEY","revoked publisher key")
        if context.get("signatureVerifierStub")!="accept-for-test-only" and context.get("signatureVerifierStub")!="accept-for-trust-state-test":
            reject("reject_before_activation","NO_TEST_SIGNATURE_STUB","no test verifier context")
        installed=context.get("installedDataSchemaVersion")
        if installed is not None and manifest.get("dataSchemaVersion")!=installed:
            reject("reject_before_activation","DATA_SCHEMA_MIGRATION_REQUIRED","schema version changed without migration fixture")

        declared=manifest["files"]
        paths=[x["path"] for x in declared]
        if paths!=sorted(paths,key=lambda p:p.encode("ascii")):
            reject("reject_before_activation","INVENTORY_ORDER","manifest inventory is not sorted")
        if manifest["entry"] not in paths:
            reject("reject_before_activation","ENTRY_NOT_IN_INVENTORY","entry is absent from inventory")
        payload_infos={n:zf.getinfo(n) for n in names if n.startswith("plugin/")}
        if set(payload_infos)!=set(paths):
            reject("reject_before_activation","INVENTORY_SET_MISMATCH","archive payload entries differ from manifest inventory")
        by_path={x["path"]:x for x in declared}
        total=0
        for name in sorted(payload_infos):
            total=stream_payload(zf,payload_infos[name],by_path[name],by_path[name]["sha256"],total)
        return total

def main():
    if len(sys.argv)!=3: raise SystemExit("usage: validate_generated_packages.py PINNED_ROOT CORPUS_DIR")
    root=Path(sys.argv[1]).resolve(); corpus=Path(sys.argv[2]).resolve()
    index=json.loads((corpus/"corpus-manifest.json").read_text("utf-8"))
    positive=corpus/index["positiveControlArchive"]
    validate_package(positive,{"signatureVerifierStub":"accept-for-test-only","noRealSignature":True,"trustState":"trusted-for-test-only"},root)
    print("PASS PACKAGE-SHAPE positive-control (signature stub only)")
    early=0; streaming=0
    for item in index["cases"]:
        expected=item["expectedRejection"]
        if expected=="reject_before_extraction":
            early+=1
            continue
        context=item.get("context",{})
        archive=corpus/item["archive"]
        try:
            validate_package(archive,context,root)
        except Rejected as exc:
            if exc.phase!=expected:
                raise AssertionError(item["id"]+" rejected in wrong phase: "+exc.phase+" expected "+expected+" ["+exc.code+"]")
            if expected=="reject_during_streaming_extraction": streaming+=1
            print("PASS PACKAGE-REJECT "+item["id"]+" ["+exc.code+"]")
        except Exception as exc:
            raise AssertionError(item["id"]+" package-stage probe failed unexpectedly: "+repr(exc)) from exc
        else:
            raise AssertionError(item["id"]+" unexpectedly passed package-stage validation")
    print("Package-stage rejects: "+str(len(index["cases"])-early)+"; streaming-stage rejects: "+str(streaming))
    print("RESULT: PASS; package-stage reference checks only. Signature verification is stubbed; no extraction to disk, plugin execution or production trust claim.")

if __name__=="__main__": main()
