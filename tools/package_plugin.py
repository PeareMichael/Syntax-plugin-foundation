#!/usr/bin/env python3
"""Deterministic local package builder and non-extracting inspector.

This tool only emits a test-only placeholder signature when explicitly requested.
It never creates keys, signs packages, evaluates publisher trust or installs plugins.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import stat
import struct
import subprocess
import sys
import zipfile
from pathlib import Path, PurePosixPath

import rfc8785
from jsonschema import Draft202012Validator, FormatChecker
from validate_contracts import (
    load, parse_strict_bytes, semantic_errors,
    publisher_binding_errors, publisher_digest_errors, PIN, HOST_API
)

ROOT = Path(__file__).resolve().parents[1]
PACKAGE_FORMAT = "syntax-plugin-zip/1"
PUBLISHER_FORMAT = "syntax-publisher-statement/1"
PLACEHOLDER_SIGNATURE = bytes(64)
TEST_CREATED_AT = "2000-01-01T00:00:00Z"
TEST_KEY_ID = "test-only-no-key"
MAX_PACKAGE = 25 * 1024 * 1024
MAX_FILE = 5 * 1024 * 1024
MAX_TOTAL = 25 * 1024 * 1024
MAX_RATIO = 100
MAX_ENTRIES = 64
MAX_PAYLOAD_FILES = 61
MAX_MANIFEST = 64 * 1024
MAX_PUBLISHER = 16 * 1024
ROOT_FILES = {
    "manifest.json",
    "META-INF/syntax/publisher.json",
    "META-INF/syntax/publisher.sig",
}
RESERVED = re.compile(r"(?i)^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\..*)?$")


class PackageError(Exception):
    pass


def fail(message: str) -> None:
    raise PackageError(message)


def schema_errors(value, schema, label):
    validator = Draft202012Validator(schema, format_checker=FormatChecker())
    return [
        f"{label} schema at {'/'.join(str(x) for x in error.absolute_path) or '$'}: {error.message}"
        for error in sorted(validator.iter_errors(value), key=lambda item: tuple(str(x) for x in item.absolute_path))
    ]


def read_project_manifest(project: Path):
    manifest_path = project / "manifest.json"
    try:
        raw = manifest_path.read_bytes()
        manifest = parse_strict_bytes(raw, "manifest.json")
    except Exception as exc:
        fail("invalid manifest.json: " + str(exc))
    if len(raw) > MAX_MANIFEST:
        fail("manifest exceeds 64 KiB")
    schema = load(ROOT, "schemas/plugin-manifest.schema.json")
    catalogue = load(ROOT, "contracts/plugin-capabilities.json")
    errors = schema_errors(manifest, schema, "manifest")
    if errors:
        fail("; ".join(errors))
    semantic = semantic_errors(manifest, catalogue)
    if semantic:
        fail("; ".join(semantic))
    return raw, manifest, catalogue


def validate_project_before_build(project: Path) -> None:
    result = subprocess.run(
        [sys.executable, str(ROOT / "tools/validate_manifest.py"), str(project), "--repo-root", str(ROOT)],
        cwd=ROOT, capture_output=True, text=True, check=False
    )
    if result.returncode != 0:
        detail = (result.stderr or result.stdout or "manifest validation failed").strip()
        fail("local project validation failed: " + detail)


def provenance_fields() -> dict:
    fixture_path = ROOT / "contracts/fixtures/fixture-set.json"
    fixture_raw = fixture_path.read_bytes()
    fixture = parse_strict_bytes(fixture_raw, "fixture-set.json")
    git_blob = hashlib.sha1(b"blob " + str(len(fixture_raw)).encode("ascii") + b"\x00" + fixture_raw).hexdigest()
    source_commit = os.environ.get("GITHUB_SHA")
    if not source_commit:
        try:
            result = subprocess.run(["git", "rev-parse", "HEAD"], cwd=ROOT, capture_output=True, text=True, check=True)
            source_commit = result.stdout.strip()
        except Exception:
            source_commit = None
    return {
        "sourceCommit": source_commit,
        "contractSourceCommit": PIN,
        "contractVersion": fixture["contractVersion"],
        "hostApiVersion": HOST_API,
        "fixtureSetVersion": fixture["version"],
        "fixtureSetBlobSha": git_blob
    }


def canonical_inventory(manifest):
    return sorted(manifest["files"], key=lambda item: item["path"].encode("ascii"))


def inventory_digest(manifest) -> str:
    return hashlib.sha256(rfc8785.dumps(canonical_inventory(manifest))).hexdigest()


def canonical_payload_path(name: str) -> bool:
    if not isinstance(name, str) or not name.isascii():
        return False
    if not name.startswith("plugin/") or name.startswith("/") or "\\" in name or ":" in name or "\x00" in name:
        return False
    parts = name.split("/")
    if any(part in ("", ".", "..") for part in parts):
        return False
    if any(part.endswith((".", " ")) or RESERVED.fullmatch(part) for part in parts):
        return False
    if any(ord(ch) < 32 or ord(ch) == 127 for ch in name):
        return False
    return True


def read_project_payload(project: Path, relative: str) -> bytes:
    """Read a payload through no-follow directory descriptors to prevent path swaps."""
    if not hasattr(os, "O_NOFOLLOW") or not hasattr(os, "O_DIRECTORY") or os.open not in os.supports_dir_fd:
        fail("this platform does not support race-resistant payload path opening")
    parts = PurePosixPath(relative).parts
    if not parts or parts[0] != "plugin" or len(parts) < 2:
        fail("unsafe payload path: " + relative)

    directory_flags = os.O_RDONLY | os.O_DIRECTORY | os.O_NOFOLLOW
    file_flags = os.O_RDONLY | os.O_NOFOLLOW | getattr(os, "O_NONBLOCK", 0)
    descriptors = []
    try:
        current = os.open(project, directory_flags)
        descriptors.append(current)
        for part in parts[:-1]:
            current = os.open(part, directory_flags, dir_fd=current)
            descriptors.append(current)
        payload_fd = os.open(parts[-1], file_flags, dir_fd=current)
        descriptors.append(payload_fd)
        if not stat.S_ISREG(os.fstat(payload_fd).st_mode):
            fail("payload is not a regular file: " + relative)

        chunks = []
        total = 0
        while True:
            chunk = os.read(payload_fd, min(65536, MAX_FILE + 1 - total))
            if not chunk:
                break
            chunks.append(chunk)
            total += len(chunk)
            if total > MAX_FILE:
                fail("payload file exceeds 5 MiB: " + relative)
        return b"".join(chunks)
    except PackageError:
        raise
    except OSError:
        fail("payload path could not be opened safely: " + relative)
    finally:
        for descriptor in reversed(descriptors):
            try:
                os.close(descriptor)
            except OSError:
                pass


def zip_info(name: str) -> zipfile.ZipInfo:
    info = zipfile.ZipInfo(name, date_time=(1980, 1, 1, 0, 0, 0))
    info.compress_type = zipfile.ZIP_STORED
    info.create_system = 3
    info.external_attr = (stat.S_IFREG | 0o644) << 16
    info.internal_attr = 0
    info.flag_bits = 0
    info.extra = b""
    info.comment = b""
    return info


def build_package(project: Path, output: Path, test_only_placeholder_signature: bool) -> dict:
    if not test_only_placeholder_signature:
        fail("real signing is not implemented; pass --test-only-placeholder-signature to create an explicitly untrusted test archive")
    project = project.resolve()
    output = output.resolve()
    if not project.is_dir():
        fail("project directory does not exist")
    if output.is_relative_to(project):
        fail("refusing to write a package inside the plugin project")
    if output.exists():
        fail("refusing to overwrite an existing package file")

    validate_project_before_build(project)
    manifest_raw, manifest, _catalogue = read_project_manifest(project)
    payloads = []
    total = 0
    for item in canonical_inventory(manifest):
        relative = item["path"]
        if not canonical_payload_path(relative):
            fail("unsafe payload path: " + relative)
        data = read_project_payload(project, relative)
        if len(data) != item["size"]:
            fail("payload size mismatch or per-file limit exceeded: " + relative)
        if hashlib.sha256(data).hexdigest() != item["sha256"]:
            fail("payload SHA-256 mismatch: " + relative)
        total += len(data)
        if total > MAX_TOTAL:
            fail("total expanded payload exceeds 25 MiB")
        if relative.lower().endswith(".zip") or data.startswith((b"PK\x03\x04", b"PK\x05\x06", b"PK\x07\x08")):
            fail("nested ZIP payloads are not allowed in package v1")
        payloads.append((relative, data))

    if len(payloads) > MAX_PAYLOAD_FILES:
        fail("payload file count exceeds 61")
    statement = {
        "format": PUBLISHER_FORMAT,
        "pluginId": manifest["id"],
        "pluginVersion": manifest["version"],
        "publisherId": manifest["publisher"]["id"],
        "manifestSha256": hashlib.sha256(manifest_raw).hexdigest(),
        "payloadInventorySha256": inventory_digest(manifest),
        "packageFormat": PACKAGE_FORMAT,
        "keyId": TEST_KEY_ID,
        "createdAt": TEST_CREATED_AT,
        "signatureAlgorithm": "Ed25519"
    }
    publisher_raw = rfc8785.dumps(statement)
    if len(publisher_raw) > MAX_PUBLISHER:
        fail("publisher statement exceeds 16 KiB")

    entries = [
        ("manifest.json", manifest_raw),
        ("META-INF/syntax/publisher.json", publisher_raw),
        ("META-INF/syntax/publisher.sig", PLACEHOLDER_SIGNATURE),
        *payloads
    ]
    entries.sort(key=lambda item: item[0].encode("ascii"))
    if len(entries) > MAX_ENTRIES:
        fail("ZIP entry count exceeds 64")

    output.parent.mkdir(parents=True, exist_ok=True)
    try:
        with output.open("xb") as stream:
            if os.environ.get("SYNTAX_TEST_FAIL_AFTER_PACKAGE_OPEN") == "1":
                fail("test-only injected failure after package file creation")
            with zipfile.ZipFile(stream, mode="w", compression=zipfile.ZIP_STORED, allowZip64=False) as archive:
                archive.comment = b""
                for name, data in entries:
                    archive.writestr(zip_info(name), data, compress_type=zipfile.ZIP_STORED)
        size = output.stat().st_size
        if size > MAX_PACKAGE:
            fail("compressed package exceeds 25 MiB")
        digest = hashlib.sha256(output.read_bytes()).hexdigest()
        return {
            "package": str(output),
            "packageFormat": PACKAGE_FORMAT,
            "pluginId": manifest["id"],
            "pluginVersion": manifest["version"],
            "publisherId": manifest["publisher"]["id"],
            "packageBytes": size,
            "packageSha256": digest,
            **provenance_fields(),
            "signatureStatus": "TEST_PLACEHOLDER_NOT_A_SIGNATURE",
            "publisherTrust": "NOT_EVALUATED",
            "hostTestStatus": "NOT_RUN",
            "compatibilityStatus": "DRAFT_LOCAL_ONLY",
            "hostInstallable": False
        }
    except Exception:
        output.unlink(missing_ok=True)
        raise


def read_limited(archive: zipfile.ZipFile, info: zipfile.ZipInfo, limit: int) -> bytes:
    if info.file_size > limit:
        fail("archive entry exceeds size limit: " + info.filename)
    chunks = []
    count = 0
    with archive.open(info, "r") as stream:
        while True:
            chunk = stream.read(65536)
            if not chunk:
                break
            count += len(chunk)
            if count > limit:
                fail("archive entry exceeds streamed size limit: " + info.filename)
            chunks.append(chunk)
    if count != info.file_size:
        fail("archive entry size mismatch: " + info.filename)
    return b"".join(chunks)


def validate_eocd(package: Path) -> None:
    raw = package.read_bytes()
    if len(raw) < 22:
        fail("truncated ZIP end-of-central-directory record")
    offset = len(raw) - 22
    if raw[offset:offset + 4] != b"PK\x05\x06":
        fail("trailing data or truncated ZIP end-of-central-directory record")
    disk, central_disk, disk_entries, total_entries, central_size, central_offset, comment_length = struct.unpack_from("<HHHHIIH", raw, offset + 4)
    if comment_length != 0:
        fail("ZIP archive comments are not permitted")
    if disk != 0 or central_disk != 0:
        fail("multi-disk ZIP archives are not permitted")
    if total_entries == 0xffff or central_size == 0xffffffff or central_offset == 0xffffffff:
        fail("ZIP64 archives are not permitted")
    if disk_entries != total_entries:
        fail("multi-disk or inconsistent ZIP entry counts are not permitted")
    if central_offset + central_size != offset:
        fail("central directory bounds or trailing-data check failed")
    if offset >= 20 and raw[offset - 20:offset - 16] == b"PK\x06\x07":
        fail("ZIP64 locator is not permitted")


def has_zip64_extra(extra: bytes) -> bool:
    offset = 0
    while offset < len(extra):
        if offset + 4 > len(extra):
            fail("malformed ZIP extra field")
        field_id, field_size = struct.unpack_from("<HH", extra, offset)
        offset += 4
        if offset + field_size > len(extra):
            fail("malformed ZIP extra field length")
        if field_id == 0x0001:
            return True
        offset += field_size
    return False


def validate_local_header(archive: zipfile.ZipFile, info: zipfile.ZipInfo) -> None:
    """Require local ZIP metadata to agree with the central directory."""
    if archive.fp is None:
        fail("ZIP archive file handle is unavailable")
    archive.fp.seek(info.header_offset)
    raw = archive.fp.read(30)
    if len(raw) != 30:
        fail("truncated ZIP local file header")
    fields = struct.unpack("<4s2B4HL2L2H", raw)
    (signature, _version, _reserved, flags, compression, _time, _date,
     crc, compressed_size, file_size, name_length, extra_length) = fields
    if signature != b"PK\x03\x04":
        fail("invalid ZIP local file header signature")
    if flags != info.flag_bits or compression != info.compress_type:
        fail("ZIP local and central flags or compression method differ")
    local_name = archive.fp.read(name_length)
    local_extra = archive.fp.read(extra_length)
    if len(local_name) != name_length or len(local_extra) != extra_length:
        fail("truncated ZIP local filename or extra field")
    try:
        decoded_name = local_name.decode("utf-8" if flags & 0x800 else "cp437")
    except UnicodeDecodeError:
        fail("invalid ZIP local filename encoding")
    if decoded_name != info.orig_filename:
        fail("ZIP local and central filenames differ")
    if has_zip64_extra(local_extra):
        fail("ZIP64 local extra fields are not permitted")
    if (crc, compressed_size, file_size) != (info.CRC, info.compress_size, info.file_size):
        fail("ZIP local and central size or CRC metadata differ")
    data_offset = info.header_offset + 30 + name_length + extra_length
    data_end = data_offset + info.compress_size
    if data_end > archive.start_dir:
        fail("ZIP entry data overlaps the central directory")
    return (info.header_offset, data_end)


def inspect_package(package: Path) -> dict:
    package = package.resolve()
    if not package.is_file():
        fail("package file does not exist")
    package_size = package.stat().st_size
    if package_size > MAX_PACKAGE:
        fail("compressed package exceeds 25 MiB")
    validate_eocd(package)

    try:
        archive = zipfile.ZipFile(package, "r")
    except Exception as exc:
        fail("invalid ZIP archive: " + str(exc))

    with archive:
        infos = archive.infolist()
        if archive.comment:
            fail("ZIP archive comments are not permitted")
        if len(infos) > MAX_ENTRIES:
            fail("ZIP entry count exceeds 64")
        names = [info.filename for info in infos]
        if len(names) != len(set(names)):
            fail("duplicate ZIP entry path")
        if any(info.is_dir() for info in infos):
            fail("explicit ZIP directory entries are not permitted")

        local_ranges = []
        for info in infos:
            if has_zip64_extra(info.extra):
                fail("ZIP64 extra fields are not permitted")
            name = info.filename
            if not name.isascii() or "\\" in name or "\x00" in name or name.startswith("/") or ":" in name:
                fail("unsafe or non-ASCII ZIP path: " + repr(name))
            if any(part in ("", ".", "..") for part in name.split("/")):
                fail("ZIP path contains an empty or dot segment: " + name)
            if info.flag_bits & 0x01:
                fail("encrypted ZIP entries are not permitted")
            if info.flag_bits & 0x08:
                fail("ZIP data-descriptor flag is not permitted")
            if info.flag_bits & ~0x800:
                fail("unsupported ZIP general-purpose flags")
            if info.compress_type not in (zipfile.ZIP_STORED, zipfile.ZIP_DEFLATED):
                fail("unsupported ZIP compression method")
            local_ranges.append(validate_local_header(archive, info))
            if info.file_size > MAX_FILE and name.startswith("plugin/"):
                fail("payload file exceeds 5 MiB")
            if info.file_size and info.file_size / max(1, info.compress_size) > MAX_RATIO:
                fail("payload expansion ratio exceeds 100:1")
            mode = info.external_attr >> 16
            kind = stat.S_IFMT(mode)
            # DOS directory attributes are independent of the Unix mode bits.
            # A crafted entry can otherwise look like a regular file by name
            # while carrying the directory flag in the low attribute byte.
            if info.external_attr & 0x10:
                fail("ZIP directory attributes are not permitted")
            if kind not in (0, stat.S_IFREG):
                fail("ZIP special-file entries are not permitted")
            if name.startswith("plugin/") and not canonical_payload_path(name):
                fail("non-canonical payload path: " + name)
            if name not in ROOT_FILES and not name.startswith("plugin/"):
                fail("undeclared root or metadata entry: " + name)
            if name.startswith("plugin/") and name.lower().endswith(".zip"):
                fail("nested ZIP payloads are not permitted")

        ordered_ranges = sorted(local_ranges)
        if ordered_ranges and ordered_ranges[0][0] != 0:
            fail("ZIP prepended data is not permitted")
        for previous, current in zip(ordered_ranges, ordered_ranges[1:]):
            if current[0] < previous[1]:
                fail("ZIP local entries overlap")
            if current[0] != previous[1]:
                fail("unreferenced bytes between ZIP local entries")
        if ordered_ranges and ordered_ranges[-1][1] != archive.start_dir:
            fail("unreferenced bytes before ZIP central directory")

        if not ROOT_FILES.issubset(set(names)):
            fail("required manifest or publisher metadata file is missing")
        manifest_raw = read_limited(archive, archive.getinfo("manifest.json"), MAX_MANIFEST)
        publisher_raw = read_limited(archive, archive.getinfo("META-INF/syntax/publisher.json"), MAX_PUBLISHER)
        signature = read_limited(archive, archive.getinfo("META-INF/syntax/publisher.sig"), 64)
        if len(signature) != 64:
            fail("publisher.sig must contain exactly 64 raw bytes")

        try:
            manifest = parse_strict_bytes(manifest_raw, "manifest.json")
            statement = parse_strict_bytes(publisher_raw, "publisher.json")
        except Exception as exc:
            fail("strict JSON parse failed: " + str(exc))

        manifest_schema = load(ROOT, "schemas/plugin-manifest.schema.json")
        publisher_schema = load(ROOT, "schemas/publisher-statement.schema.json")
        catalogue = load(ROOT, "contracts/plugin-capabilities.json")
        errors = schema_errors(manifest, manifest_schema, "manifest")
        errors += schema_errors(statement, publisher_schema, "publisher statement")
        if errors:
            fail("; ".join(errors))
        semantic = semantic_errors(manifest, catalogue)
        if semantic:
            fail("; ".join(semantic))
        if publisher_binding_errors(manifest, statement):
            fail("; ".join(publisher_binding_errors(manifest, statement)))
        if publisher_digest_errors(manifest, manifest_raw, statement):
            fail("; ".join(publisher_digest_errors(manifest, manifest_raw, statement)))
        if not statement["createdAt"].endswith("Z"):
            fail("publisher statement timestamp must use UTC Z form")
        if rfc8785.dumps(statement) != publisher_raw:
            fail("publisher.json is not RFC 8785 canonical JSON")

        declared = {item["path"]: item for item in manifest["files"]}
        if len(declared) != len(manifest["files"]):
            fail("manifest inventory contains duplicate paths")
        paths = list(declared)
        if paths != sorted(paths, key=lambda value: value.encode("ascii")):
            fail("manifest inventory is not sorted by ASCII path bytes")
        if manifest["entry"] not in declared:
            fail("manifest entry is not present in inventory")

        payload_infos = {name: archive.getinfo(name) for name in names if name.startswith("plugin/")}
        if set(payload_infos) != set(declared):
            fail("archive payload set differs from manifest inventory")
        if len(payload_infos) > MAX_PAYLOAD_FILES:
            fail("payload file count exceeds 61")

        total = 0
        for name, info in payload_infos.items():
            digest = hashlib.sha256()
            count = 0
            with archive.open(info, "r") as stream:
                while True:
                    chunk = stream.read(65536)
                    if not chunk:
                        break
                    count += len(chunk)
                    total += len(chunk)
                    if count > MAX_FILE or total > MAX_TOTAL:
                        fail("streamed payload size limit exceeded: " + name)
                    digest.update(chunk)
            item = declared[name]
            if count != item["size"] or count != info.file_size:
                fail("payload size mismatch: " + name)
            if digest.hexdigest() != item["sha256"]:
                fail("payload SHA-256 mismatch: " + name)

    signature_status = (
        "TEST_PLACEHOLDER_NOT_A_SIGNATURE"
        if signature == PLACEHOLDER_SIGNATURE
        else "PRESENT_NOT_VERIFIED"
    )
    return {
        "packageFormat": PACKAGE_FORMAT,
        "pluginId": manifest["id"],
        "pluginVersion": manifest["version"],
        "publisherId": manifest["publisher"]["id"],
        "payloadFiles": len(manifest["files"]),
        "packageBytes": package_size,
        "packageSha256": hashlib.sha256(package.read_bytes()).hexdigest(),
        "manifestSha256": hashlib.sha256(manifest_raw).hexdigest(),
        "payloadInventorySha256": inventory_digest(manifest),
        **provenance_fields(),
        "signatureStatus": signature_status,
        "publisherTrust": "NOT_EVALUATED",
        "hostTestStatus": "NOT_RUN",
        "compatibilityStatus": "DRAFT_LOCAL_ONLY",
        "hostInstallable": False,
        "inspectionStatus": "PASS_LOCAL_REFERENCE_INSPECTION"
    }


def main() -> int:
    parser = argparse.ArgumentParser(description="Local deterministic SYNTAX package builder and inspector.")
    sub = parser.add_subparsers(dest="command", required=True)
    build = sub.add_parser("build")
    build.add_argument("project")
    build.add_argument("--out", required=True)
    build.add_argument("--test-only-placeholder-signature", action="store_true")
    inspect = sub.add_parser("inspect")
    inspect.add_argument("package")
    args = parser.parse_args()

    try:
        if args.command == "build":
            result = build_package(Path(args.project), Path(args.out), args.test_only_placeholder_signature)
        else:
            result = inspect_package(Path(args.package))
        print(json.dumps(result, indent=2, sort_keys=True))
        return 0
    except Exception as exc:
        print("E_PACKAGE: " + str(exc), file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
