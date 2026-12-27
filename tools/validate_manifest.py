#!/usr/bin/env python3
"""Validate one local plugin manifest against the immutable Device 2 contract pin."""
from __future__ import annotations
import argparse
import hashlib
import sys
from pathlib import Path, PurePosixPath

from jsonschema import Draft202012Validator, FormatChecker
from validate_contracts import load, parse_strict, semantic_errors

ROOT = Path(__file__).resolve().parents[1]

def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("project", help="plugin project directory containing manifest.json")
    parser.add_argument("--repo-root", default=str(ROOT))
    args = parser.parse_args()
    root = Path(args.repo_root).resolve()
    project = Path(args.project).resolve()
    errors: list[str] = []

    try:
        raw = (project / "manifest.json").read_bytes()
        manifest = parse_strict(raw.decode("utf-8", "strict"), "manifest.json")
    except Exception as exc:
        print("E_MANIFEST_JSON: " + str(exc), file=sys.stderr)
        return 1

    try:
        schema = load(root, "schemas/plugin-manifest.schema.json")
        catalogue = load(root, "contracts/plugin-capabilities.json")
    except Exception as exc:
        print("E_CONTRACT_LOAD: " + str(exc), file=sys.stderr)
        return 2

    validator = Draft202012Validator(schema, format_checker=FormatChecker())
    schema_errors = sorted(validator.iter_errors(manifest), key=lambda item: list(item.absolute_path))
    for item in schema_errors:
        location = "/".join(str(part) for part in item.absolute_path) or "$"
        errors.append(f"E_MANIFEST_SCHEMA at {location}: {item.message}")

    if not schema_errors:
        for item in semantic_errors(manifest, catalogue):
            errors.append("E_MANIFEST_SEMANTIC: " + item)

        declared = {item["path"]: item for item in manifest["files"]}
        actual: set[str] = set()
        payload_root = project / "plugin"
        if payload_root.exists():
            for candidate in payload_root.rglob("*"):
                if candidate.is_symlink():
                    errors.append("E_PAYLOAD_SYMLINK: " + str(candidate.relative_to(project)))
                elif candidate.is_dir():
                    continue
                elif candidate.is_file():
                    actual.add(candidate.relative_to(project).as_posix())
                else:
                    errors.append("E_PAYLOAD_SPECIAL_FILE: " + str(candidate.relative_to(project)))

        if actual != set(declared):
            missing = sorted(set(declared) - actual)
            extra = sorted(actual - set(declared))
            if missing: errors.append("E_INVENTORY_MISSING: " + ", ".join(missing))
            if extra: errors.append("E_INVENTORY_UNDECLARED: " + ", ".join(extra))

        for relative, item in declared.items():
            posix = PurePosixPath(relative)
            if posix.is_absolute() or ".." in posix.parts or "\\" in relative:
                errors.append("E_PAYLOAD_PATH: unsafe path " + relative)
                continue
            candidate = (project / Path(*posix.parts)).resolve()
            if not candidate.is_relative_to(project) or not candidate.is_file():
                errors.append("E_PAYLOAD_MISSING: " + relative)
                continue
            content = candidate.read_bytes()
            if len(content) != item["size"]:
                errors.append("E_PAYLOAD_SIZE: " + relative)
            if hashlib.sha256(content).hexdigest() != item["sha256"]:
                errors.append("E_PAYLOAD_SHA256: " + relative)

    if errors:
        for error in errors: print(error, file=sys.stderr)
        print(f"RESULT: FAIL ({len(errors)} manifest/project errors)", file=sys.stderr)
        return 1

    print("Manifest schema: PASS (pinned Draft 2020-12 schema)")
    print("Manifest semantics: PASS (pinned capability catalogue and v1 rules)")
    print("Payload inventory: PASS (exact paths, sizes and SHA-256)")
    print("RESULT: PASS — local validation only; not host admission, signature or publisher trust.")
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
