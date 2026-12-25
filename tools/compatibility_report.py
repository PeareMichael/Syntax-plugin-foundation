#!/usr/bin/env python3
"""Emit a machine-readable Device 2 compatibility/provenance report.

A real host pass cannot be asserted by this local tool. Supported host statuses are
blocked, skipped and not-run; a host-install pass requires separate host-owned evidence.
"""
from __future__ import annotations

import argparse
import json
import os
import sys
from pathlib import Path

from package_plugin import inspect_package


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("package")
    parser.add_argument("--host-test-status", choices=("blocked", "skipped", "not-run"), default="not-run")
    parser.add_argument("--blocker", default="")
    args = parser.parse_args()

    if args.host_test_status in ("blocked", "skipped") and not args.blocker.strip():
        print("E_REPORT: --blocker is required when host test status is blocked or skipped.", file=sys.stderr)
        return 2

    try:
        package_report = inspect_package(Path(args.package))
    except Exception as exc:
        print("E_REPORT: package inspection failed: " + str(exc), file=sys.stderr)
        return 1

    status_map = {
        "blocked": "HOST_TEST_BLOCKED",
        "skipped": "HOST_TEST_SKIPPED",
        "not-run": "LOCAL_ONLY_NOT_RUN"
    }
    report = {
        "reportFormat": "syntax.plugin-compatibility-report/1",
        **package_report,
        "hostTestStatus": args.host_test_status.upper().replace("-", "_"),
        "hostBlocker": args.blocker.strip() or None,
        "compatibilityStatus": status_map[args.host_test_status],
        "testWorkflowRun": os.environ.get("GITHUB_RUN_ID"),
        "hostVersion": None,
        "hostBuild": None,
        "hostEvidence": None
    }
    print(json.dumps(report, indent=2, sort_keys=True))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
