#!/usr/bin/env python3
"""Compare the immutable Device 1 host baseline with the Device 2 draft candidate.

This is a read-only consumer compatibility check. It does not select, accept, or
migrate a production contract.
"""
from __future__ import annotations

import hashlib
import json
import re
import sys
from pathlib import Path

DEVICE1_HOST_BASELINE_COMMIT = "0d3045c28aa98aa54447e26b4c11f8924f8a515a"
DEVICE2_CANDIDATE_SNAPSHOT_BASE_COMMIT = "1f9d3233befd44851fcf4e8e934891b8f6a022ea"


def read_json(root: Path, relative: str):
    return json.loads((root / relative).read_text(encoding="utf-8"))


def require(condition: bool, message: str) -> None:
    if not condition:
        raise AssertionError(message)


def package_limit(spec: str, label: str) -> int:
    for line in spec.splitlines():
        if line.strip().startswith("|") and label.lower() in line.lower():
            cells = [cell.strip() for cell in line.strip().strip("|").split("|")]
            if len(cells) >= 2:
                match = re.search(r"\d+", cells[1])
                if match:
                    return int(match.group(0))
    raise AssertionError(f"package limit not found: {label}")


def sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def main() -> int:
    if len(sys.argv) != 3:
        print("usage: compare_contract_snapshots.py DEVICE2_ROOT DEVICE1_ROOT", file=sys.stderr)
        return 2
    device2 = Path(sys.argv[1]).resolve()
    device1 = Path(sys.argv[2]).resolve()

    host = read_json(device1, "contracts/host-contract.json")
    candidate = read_json(device2, "contracts/host-contract.json")
    host_manifest = read_json(device1, "schemas/plugin-manifest.schema.json")
    candidate_manifest = read_json(device2, "schemas/plugin-manifest.schema.json")
    host_caps = read_json(device1, "contracts/plugin-capabilities.json")
    candidate_caps = read_json(device2, "contracts/plugin-capabilities.json")
    host_protocol = read_json(device1, "schemas/plugin-protocol.schema.json")
    candidate_protocol = read_json(device2, "schemas/plugin-protocol.schema.json")
    host_fixtures = read_json(device1, "contracts/fixtures/fixture-set.json")
    candidate_fixtures = read_json(device2, "contracts/fixtures/fixture-set.json")

    host_spec = (device1 / "docs/contracts/PLUGIN_PACKAGE_SPECIFICATION.md").read_text(encoding="utf-8")
    candidate_spec = (device2 / "docs/contracts/PLUGIN_PACKAGE_SPECIFICATION.md").read_text(encoding="utf-8")

    require(host["contractId"] == candidate["contractId"], "contract ID differs")
    require(host["protocol"]["id"] == candidate["protocol"]["id"], "protocol ID differs")
    require(host["protocol"]["version"] == candidate["protocol"]["version"], "protocol major differs")
    require(host["package"]["id"] == candidate["package"]["id"], "package format ID differs")
    require(host["package"]["version"] == candidate["package"]["version"], "package format version differs")

    host_negative_schema = set(host_fixtures["negativeSchemaFixtures"])
    candidate_negative_schema = set(candidate_fixtures["negativeSchemaFixtures"])
    host_negative_semantic = set(host_fixtures["negativeSemanticFixtures"])
    candidate_negative_semantic = set(candidate_fixtures["negativeSemanticFixtures"])
    require(host_negative_schema == candidate_negative_schema,
            "candidate negative-schema fixture inventory does not preserve the host baseline")
    require(host_negative_semantic == candidate_negative_semantic,
            "candidate negative-semantic fixture inventory does not preserve the host baseline")
    require(set(host_fixtures["positiveFixtures"]).issubset(set(candidate_fixtures["positiveFixtures"])),
            "candidate removed a host-baseline positive fixture")

    host_caps_ids = {item["id"] for item in host_caps["capabilities"]}
    candidate_caps_ids = {item["id"] for item in candidate_caps["capabilities"]}
    require(host_caps_ids.issubset(candidate_caps_ids), "candidate removed a host capability")
    require(candidate_caps_ids - host_caps_ids == {"diagnostics.report.present"},
            "unexpected capability delta; update this review explicitly")

    host_methods = set(host_protocol["$defs"]["request"]["properties"]["method"]["enum"])
    candidate_methods = set(candidate_protocol["$defs"]["request"]["properties"]["method"]["enum"])
    require(host_methods.issubset(candidate_methods), "candidate removed a protocol method")
    require(candidate_methods - host_methods == {"diagnostics.report.present"},
            "unexpected protocol method delta; update this review explicitly")

    host_files_max = host_manifest["properties"]["files"]["maxItems"]
    candidate_files_max = candidate_manifest["properties"]["files"]["maxItems"]
    require(host_files_max == 200 and candidate_files_max == 61,
            "manifest inventory limits changed from the reviewed 200 -> 61 delta")

    limits = {
        "compressedPackageMiB": (package_limit(host_spec, "Compressed package"),
                                 package_limit(candidate_spec, "Compressed package")),
        "payloadFileCount": (package_limit(host_spec, "Payload file count"),
                             package_limit(candidate_spec, "Payload file count")),
        "individualExpandedFileMiB": (package_limit(host_spec, "Individual expanded file"),
                                      package_limit(candidate_spec, "Individual expanded file")),
        "totalExpandedPayloadMiB": (package_limit(host_spec, "Total expanded payload"),
                                    package_limit(candidate_spec, "Total expanded payload")),
        "expansionRatio": (package_limit(host_spec, "Expansion ratio per entry"),
                           package_limit(candidate_spec, "Expansion ratio per entry")),
    }
    require(limits["compressedPackageMiB"] == (25, 25), "compressed package ceiling changed unexpectedly")
    require(limits["payloadFileCount"] == (200, 61), "payload file count delta changed unexpectedly")
    require(limits["individualExpandedFileMiB"] == (5, 5), "per-file ceiling changed unexpectedly")
    require(limits["totalExpandedPayloadMiB"] == (50, 25), "expanded payload delta changed unexpectedly")
    require(limits["expansionRatio"] == (100, 100), "expansion ratio changed unexpectedly")

    require("Directory entries are optional" in host_spec and "Directory entries are forbidden" in candidate_spec,
            "directory-entry compatibility rule changed unexpectedly")
    require("Data descriptors may be present only" in host_spec and "Data descriptors are forbidden" in candidate_spec,
            "data-descriptor compatibility rule changed unexpectedly")

    host_publisher_schema = device1 / "schemas/publisher-statement.schema.json"
    candidate_publisher_schema = device2 / "schemas/publisher-statement.schema.json"
    require(sha256(host_publisher_schema) == sha256(candidate_publisher_schema),
            "publisher-statement schema changed; consumer review required")

    report = {
        "result": "PASS",
        "classification": "READ_ONLY_DRAFT_COMPATIBILITY_COMPARISON_NOT_ACCEPTANCE",
        "device1HostBaselineCommit": DEVICE1_HOST_BASELINE_COMMIT,
        "device2CandidateSnapshotBaseCommit": DEVICE2_CANDIDATE_SNAPSHOT_BASE_COMMIT,
        "hostContract": host["contractVersion"],
        "candidateContract": candidate["contractVersion"],
        "hostApi": host["hostApi"]["version"],
        "candidateApi": candidate["hostApi"]["version"],
        "negativeSchemaFixtures": len(candidate_negative_schema),
        "negativeSemanticFixtures": len(candidate_negative_semantic),
        "positiveFixtures": {
            "host": len(host_fixtures["positiveFixtures"]),
            "candidate": len(candidate_fixtures["positiveFixtures"]),
        },
        "hostileArchiveCases": {
            "host": host_fixtures["hostileArchiveCaseCount"],
            "candidate": candidate_fixtures["hostileArchiveCaseCount"],
        },
        "additionalCapability": sorted(candidate_caps_ids - host_caps_ids),
        "additionalProtocolMethod": sorted(candidate_methods - host_methods),
        "manifestFilesMaxItems": [host_files_max, candidate_files_max],
        "packageLimits": {key: list(value) for key, value in limits.items()},
        "directoryEntries": "HOST_BASELINE_OPTIONAL_SAFE_MARKERS / CANDIDATE_FORBIDDEN",
        "dataDescriptors": "HOST_BASELINE_CONDITIONALLY_ALLOWED / CANDIDATE_FORBIDDEN",
        "publisherStatementSchema": "BYTE_IDENTICAL",
    }
    print(json.dumps(report, indent=2, sort_keys=True))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
