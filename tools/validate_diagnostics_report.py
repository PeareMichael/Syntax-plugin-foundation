#!/usr/bin/env python3
"""Validate the host-generated SYNTAX diagnostics report draft and fixtures.

This is a Device 2 schema/fixture check. It does not call a host, generate a
real report, publish anything, or establish acceptance by Device 1.
"""
from __future__ import annotations

import ipaddress
import json
import re
import sys
from pathlib import Path

from jsonschema import Draft202012Validator, FormatChecker

ROOT = Path(__file__).resolve().parents[1]
SCHEMA_PATH = ROOT / "docs/contracts/diagnostics-report-v1.schema.json"
FIXTURES = ROOT / "docs/contracts/fixtures/diagnostics-report-v1"
IPV6_CANDIDATE = re.compile(r"(?<![\w.])\[?([0-9A-Fa-f:.]{2,})\]?(?![\w.])")
SENSITIVE_TEXT = re.compile(
    r"https?://|\bwww\.|\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b|"
    r"\bBearer\s+\S+|-----BEGIN [A-Z ]*PRIVATE KEY-----|"
    r"\b[A-Z]:\\(?:[^\\\s]+\\)*[^\\\s]*|"
    r"\b(?:gh[pousr]_[A-Za-z0-9_]{20,}|github_pat_[A-Za-z0-9_]{20,}|AKIA[0-9A-Z]{16})\b|"
    r"\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\b|"
    r"(?:^|[\s=:])(?:/[A-Za-z0-9._-]+){2,}(?:$|[\s])|(?<![\w.])(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(?:\.(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}(?![\w.])|(?<![0-9A-F])(?:[0-9A-F]{2}[:-]){5}[0-9A-F]{2}(?![0-9A-F])|\b[A-Z][A-Z0-9+.-]{0,31}:[^\s]*|\\\\[^\\\s]+\\[^\\\s]+|\b(?:[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?\.)+(?:COM|NET|ORG|IO|DEV|APP|CO|UK|GOV|EDU|INVALID|TEST|INTERNAL|LOCAL|CORP|LAN|HOME)(?::\d{1,5})?\b",
    re.IGNORECASE,
)


def load_json(path: Path):
    with path.open("r", encoding="utf-8") as stream:
        return json.load(stream)


def semantic_errors(report: dict) -> list[str]:
    errors: list[str] = []

    def inspect_strings(value, location="$"):
        if isinstance(value, str):
            ipv6 = False
            for candidate in IPV6_CANDIDATE.findall(value):
                try:
                    ipv6 = ipaddress.ip_address(candidate).version == 6
                except ValueError:
                    continue
                if ipv6:
                    break
            if SENSITIVE_TEXT.search(value) or ipv6:
                errors.append(f"prohibited sensitive text at {location}")
        elif isinstance(value, list):
            for index, item in enumerate(value):
                inspect_strings(item, f"{location}[{index}]")
        elif isinstance(value, dict):
            for key, item in value.items():
                inspect_strings(item, f"{location}.{key}")

    inspect_strings(report)
    recent = report["recentErrors"]
    summary = report["sections"]["errors"]
    if summary["recentCount"] != len(recent):
        errors.append("recentCount must equal the number of recent error records")
    updates = report["sections"]["updates"]
    if updates["availableVersion"] is not None and not (
        updates["state"] == "available" and updates["verificationState"] == "verified"
    ):
        errors.append("availableVersion may be exposed only for an available, verified update")
    severity_total = sum(summary["severityCounts"].values())
    if severity_total != summary["recentCount"]:
        errors.append("severityCounts must sum to recentCount")
    observed_severity_counts = {
        severity: sum(1 for item in recent if item["severity"] == severity)
        for severity in ("info", "warning", "error")
    }
    if summary["severityCounts"] != observed_severity_counts:
        errors.append("severityCounts must exactly match the severities in recentErrors")

    runtime_counts = report["sections"]["pluginRuntime"]["counts"]
    if runtime_counts["installed"] < len(report["plugins"]):
        errors.append("plugin list cannot exceed installed plugin count")
    if runtime_counts["installed"] < sum(runtime_counts[key] for key in ("enabled", "disabled", "failed")):
        errors.append("plugin state counts cannot exceed installed plugin count")

    # Detailed records may be truncated, so aggregate totals can exceed visible
    # records but must never undercount any state that is explicitly represented.
    visible_plugin_counts = {"enabled": 0, "disabled": 0, "failed": 0}
    visible_state_map = {
        "enabled": "enabled",
        "installed-disabled": "disabled",
        "failed": "failed",
    }
    for plugin in report["plugins"]:
        aggregate_state = visible_state_map.get(plugin["state"])
        if aggregate_state is not None:
            visible_plugin_counts[aggregate_state] += 1
    for state, visible_count in visible_plugin_counts.items():
        if runtime_counts[state] < visible_count:
            errors.append(f"{state} count cannot be lower than visible plugin records")

    permission_counts = report["sections"]["permissions"]
    visible_permission_counts = {"granted": 0, "denied": 0, "revoked": 0, "notRequested": 0}
    for plugin in report["plugins"]:
        for capability in plugin["capabilities"]:
            visible_permission_state = {"granted": "granted", "denied": "denied", "revoked": "revoked", "not-requested": "notRequested"}[capability["grantState"]]
            visible_permission_counts[visible_permission_state] += 1
    for state, visible_count in visible_permission_counts.items():
        if permission_counts[state] < visible_count:
            errors.append(f"{state} permission count cannot be lower than visible capability records")

    plugin_ids = [plugin["pluginId"] for plugin in report["plugins"]]
    if len(plugin_ids) != len(set(plugin_ids)):
        errors.append("plugin records must have unique pluginId values")

    for plugin in report["plugins"]:
        capability_ids = [item["id"] for item in plugin["capabilities"]]
        if len(capability_ids) != len(set(capability_ids)):
            errors.append("a plugin must not repeat a capability ID")

    error_keys = [
        (item["subsystem"], item["code"], item["severity"])
        for item in recent
    ]
    if len(error_keys) != len(set(error_keys)):
        errors.append("recent error records must be grouped uniquely by subsystem, code and severity")
    return errors


def main() -> int:
    schema = load_json(SCHEMA_PATH)
    Draft202012Validator.check_schema(schema)
    validator = Draft202012Validator(schema, format_checker=FormatChecker())

    valid_names = ("valid-overview.json", "valid-detailed.json")
    invalid_schema_names = (
        "invalid-raw-log.json",
        "invalid-unknown-field.json",
        "invalid-overview-detail-leak.json",
        "invalid-redaction-claims.json",
    )

    for name in valid_names:
        report = load_json(FIXTURES / name)
        errors = sorted(validator.iter_errors(report), key=lambda item: list(item.path))
        if errors:
            print(f"FAIL {name}: " + "; ".join(error.message for error in errors))
            return 1
        semantic = semantic_errors(report)
        if semantic:
            print(f"FAIL {name}: " + "; ".join(semantic))
            return 1
        print(f"PASS valid report fixture: {name}")

    for name in invalid_schema_names:
        report = load_json(FIXTURES / name)
        errors = list(validator.iter_errors(report))
        if not errors:
            print(f"FAIL {name}: privacy/shape violation was accepted")
            return 1
        print(f"PASS rejected report fixture: {name}")

    semantic_names = ("invalid-counts.json", "invalid-unverified-update-version.json", "invalid-sensitive-display-name.json", "invalid-windows-path.json", "invalid-token-display-name.json", "invalid-severity-counts.json", "invalid-ipv4-endpoint.json", "invalid-mac-address.json", "invalid-content-uri.json", "invalid-ftp-url.json", "invalid-unc-path.json", "invalid-network-endpoint.json", "invalid-ipv6-endpoint.json", "invalid-single-char-uri.json", "invalid-file-uri.json", "invalid-opaque-uri.json", "invalid-plugin-state-counts.json", "invalid-permission-counts.json", "invalid-not-requested-permission-counts.json")
    for name in semantic_names:
        semantic_fixture = load_json(FIXTURES / name)
        schema_errors = list(validator.iter_errors(semantic_fixture))
        if schema_errors:
            print(f"FAIL {name}: fixture should pass structural schema before semantic checks")
            return 1
        semantic = semantic_errors(semantic_fixture)
        if not semantic:
            print(f"FAIL {name}: semantic violation was accepted")
            return 1
        print(f"PASS rejected semantic fixture: {name}")

    print("PASS diagnostics report v1 schema and privacy/consistency fixtures")
    print("BOUNDARY: host-generated report contract proposal; no host execution or publication performed")
    return 0


if __name__ == "__main__":
    sys.exit(main())
