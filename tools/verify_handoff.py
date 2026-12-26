#!/usr/bin/env python3
"""Verify Device 2's local immutable contract/fixture and handoff records."""
from __future__ import annotations

import hashlib
import json
import sys
from pathlib import Path

from validate_contracts import HOST_API, PIN, load, parse_strict_bytes

ROOT = Path(__file__).resolve().parents[1]
EXPECTED_PIN = "293baa3555d3292b93427fbc203b01d3415c805f"
EXPECTED_FIXTURE_BLOB = "6cd090451842b570551f11acedbfa0e1605712de"
EXPECTED_CONTRACT = "syntax.plugin-host"
EXPECTED_VERSION = "0.2.0-draft"


def git_blob_sha(raw: bytes) -> str:
    header = b"blob " + str(len(raw)).encode("ascii") + b"\x00"
    return hashlib.sha1(header + raw).hexdigest()


def main() -> int:
    errors: list[str] = []
    descriptor = load(ROOT, "contracts/host-contract.json")
    fixture_path = ROOT / "contracts/fixtures/fixture-set.json"
    fixture_raw = fixture_path.read_bytes()
    fixtures = parse_strict_bytes(fixture_raw, "fixture-set.json")
    actual_blob = git_blob_sha(fixture_raw)

    if PIN != EXPECTED_PIN:
        errors.append("validator contract PIN differs from the immutable Device 1 snapshot")
    if descriptor.get("contractId") != EXPECTED_CONTRACT or descriptor.get("contractVersion") != EXPECTED_VERSION:
        errors.append("host-contract.json identity/version differs from the pinned contract")
    if descriptor.get("status") != "draft":
        errors.append("host contract status changed unexpectedly; require owner review")
    if descriptor.get("hostApi", {}).get("version") != HOST_API or HOST_API != "1.1.0":
        errors.append("host API version differs from the pinned SDK baseline")
    if descriptor.get("protocol") != {"id": "syntax.plugin", "version": 1, "schema": "schemas/plugin-protocol.schema.json"}:
        errors.append("protocol descriptor differs from the pinned baseline")
    if descriptor.get("package", {}).get("id") != "syntax-plugin-zip" or descriptor.get("package", {}).get("version") != 1:
        errors.append("package descriptor differs from syntax-plugin-zip/1")
    if actual_blob != EXPECTED_FIXTURE_BLOB:
        errors.append("fixture-set Git blob SHA differs from the immutable snapshot")
    if fixtures.get("fixtureSetId") != "syntax.plugin-contract" or fixtures.get("version") != EXPECTED_VERSION:
        errors.append("fixture-set identity/version mismatch")
    if fixtures.get("contractId") != EXPECTED_CONTRACT or fixtures.get("contractVersion") != EXPECTED_VERSION:
        errors.append("fixture-set contract identity/version mismatch")
    if fixtures.get("protocol") != "syntax.plugin/1":
        errors.append("fixture-set protocol mismatch")

    referenced = list(fixtures.get("schemas", []))
    for key in (
        "catalogue", "hostileArchiveCaseIndex", "jcsCanonicalizationVector",
        "jcsReferenceVectors", "jcsNumberSerializationVectors", "binaryArchiveCorpusGenerator"
    ):
        value = fixtures.get(key)
        if isinstance(value, str):
            referenced.append(value)
    for key in ("positiveFixtures", "negativeSchemaFixtures", "negativeSemanticFixtures"):
        referenced.extend(fixtures.get(key, []))
    for relative in referenced:
        if not (ROOT / relative).exists():
            errors.append("fixture-set reference is missing: " + relative)

    hostile = load(ROOT, fixtures["hostileArchiveCaseIndex"])
    case_ids = [case["id"] for case in hostile.get("cases", [])]
    if len(case_ids) != fixtures.get("hostileArchiveCaseCount") or len(case_ids) != len(set(case_ids)):
        errors.append("hostile ZIP case count/identity differs from fixture index")

    required_docs = {
        "docs/contracts/PLUGIN_HOST_CONTRACT.md": ["syntax.plugin-host", EXPECTED_VERSION],
        "docs/contracts/PLUGIN_PACKAGE_SPECIFICATION.md": ["syntax-plugin-zip/1", "Draft"],
        "docs/DEVICE_2_HOST_HANDOFF.md": ["BLOCKED", "send(message)", "subscribe(listener)"],
        "docs/DEVICE_1_DIAGNOSTICS_REPORT_PUBLISHER_HANDOFF_V1.md": ["diagnostics-report-v1.schema.json", "GITHUB_REPORT_PUBLISHER_INTERFACE_V1.md", "single-purpose", "PR #20", "BLOCKED"],
        "docs/COMPATIBILITY_MATRIX.md": [EXPECTED_PIN, EXPECTED_FIXTURE_BLOB, "BLOCKED"],
        "docs/cycles/CYCLE_1_V0_1_TEST_AND_RECOMMENDATIONS.md": ["C1-R1", "V0.2"],
        "docs/cycles/CYCLE_1_V0_2_CLOSEOUT_AND_CYCLE_2_RECOMMENDATIONS.md": ["VERIFIED COMPLETE", "C2-R1"],
        "docs/cycles/CYCLE_2_V0_3_CLOSEOUT_AND_CYCLE_3_RECOMMENDATIONS.md": ["VERIFIED COMPLETE", "C3-R1"],
        "docs/cycles/CYCLE_3_V0_4_CLOSEOUT_AND_CYCLE_4_RECOMMENDATIONS.md": ["BLOCKED", "C4-R1"],
        "docs/cycles/CYCLE_4_V0_5_CLOSEOUT_AND_CYCLE_5_RECOMMENDATIONS.md": ["VERIFIED COMPLETE", "C5-R1"],
        "docs/cycles/CYCLE_5_V0_6_CLOSEOUT.md": ["Cycle 5", "GOAL 1 STATUS: INCOMPLETE", "BLOCKED ON DEVICE 1"]
    }
    for relative, tokens in required_docs.items():
        path = ROOT / relative
        if not path.is_file():
            errors.append("required handoff/decision record missing: " + relative)
            continue
        text = path.read_text("utf-8")
        for token in tokens:
            if token not in text:
                errors.append(relative + " is missing required marker: " + token)

    result = {
        "status": "PASS_LOCAL_HANDOFF" if not errors else "FAIL_LOCAL_HANDOFF",
        "contractSourceCommit": PIN,
        "contractId": descriptor.get("contractId"),
        "contractVersion": descriptor.get("contractVersion"),
        "hostApiVersion": HOST_API,
        "fixtureSetVersion": fixtures.get("version"),
        "fixtureSetBlobSha": actual_blob,
        "hostileZipCaseCount": len(case_ids),
        "localCycleRecords": 5,
        "remoteDevice1State": "NOT_QUERIED",
        "hostTestStatus": "BLOCKED",
        "errors": errors
    }
    print(json.dumps(result, indent=2, sort_keys=True))
    return 0 if not errors else 1


if __name__ == "__main__":
    raise SystemExit(main())
