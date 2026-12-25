# SYNTAX Plugin Package Specification

**Format:** `syntax-plugin-zip/1`  
**Status:** Draft; paired with `PLUGIN_HOST_CONTRACT.md` `0.2.0-draft`.

## 1. Archive layout

A v1 package is one ZIP file with exactly these root-level items:

```text
syntax-plugin.zip
├── manifest.json
├── plugin/
│   └── ... declared regular payload files ...
└── META-INF/
    └── syntax/
        ├── publisher.json
        └── publisher.sig
```

Directory entries are forbidden; the directory hierarchy is inferred from declared regular-file paths. No undeclared file, symlink, device, FIFO, encrypted entry, executable native library, nested archive, alternate manifest, duplicate path or unsupported compression method is permitted. Payload paths must begin with `plugin/`. The manifest, signature envelope and signature file are not listed as payload files in `manifest.files`; their integrity is covered by the signed package statement. The manifest must be strict UTF-8 without a BOM or duplicate object keys. Its SHA-256 is computed over the exact raw UTF-8 bytes.

## 2. Manifest and inventory

The root `manifest.json` must validate against `schemas/plugin-manifest.schema.json` and semantic rules in the host contract. It declares immutable plugin and publisher IDs, version, display metadata, entry path, runtime, host API compatibility range, requested capabilities, dependencies, data schema version and exact payload inventory.

Every inventory record has a canonical relative path, byte length and lowercase SHA-256 digest. Payload paths use the ASCII path alphabet only. Inventory records are sorted by ascending ASCII byte order of the canonical path. Paths are unique after Unicode NFC normalisation and case folding. The inventory must contain the entry point. The archive's actual payload file set must equal the declared inventory exactly. The host verifies byte length and digest after safe extraction and before activation.

v1 dependencies must be an empty array. There is no remote dependency resolution or code download after installation.

## 3. Signature and publisher statement

`publisher.json` is a canonical JSON statement containing:
- `format`: `syntax-publisher-statement/1`;
- `pluginId`, `pluginVersion`, `publisherId`;
- `manifestSha256`;
- `payloadInventorySha256`;
- `packageFormat`;
- `keyId`;
- `createdAt` (UTC RFC 3339);
- `signatureAlgorithm`: `Ed25519`.

`publisher.sig` contains the detached Ed25519 signature over the UTF-8 bytes of the RFC 8785 JSON Canonicalization Scheme representation of `publisher.json` with the signature field absent (the statement itself contains no signature field). The inventory digest is SHA-256 over the RFC 8785 canonical JSON representation of the `manifest.files` array after sorting records by ascending ASCII byte order of their canonical `path` values. The manifest's `entry` must equal exactly one inventory path. The publisher statement's plugin ID, version and publisher ID must exactly equal the manifest's `id`, `version` and `publisher.id`. The manifest digest is SHA-256 over the exact raw UTF-8 manifest bytes. The signature authenticates the statement; the statement binds the manifest and payload inventory. Reject duplicate JSON keys before canonicalization. The publisher statement is strict UTF-8 JSON with no BOM; `createdAt` must be valid RFC 3339 UTC with a trailing `Z`. The verifier MUST enable JSON Schema format assertion for date-time and independently enforce the UTC-only rule.

This is a proposed cryptographic profile, not a completed trust system. Before implementation, specify publisher key enrolment, trust-anchor distribution, proof of control, key rotation, revocation, compromise response, recovery and timestamp/rollback policy. A valid signature from an untrusted or revoked key is not trusted. Never treat a repository URL or checksum as publisher authentication.

## 4. Safe archive parser requirements

The installer must validate both ZIP central-directory and local-file metadata and reject disagreement. Reject:
- absolute paths, drive-letter paths, UNC paths, backslashes, NUL bytes, empty/dot/dot-dot path segments and paths outside the staging root;
- duplicate names, case-fold or Unicode-normalisation collisions, alternate separators and ambiguous encodings;
- symlinks, hard links, special files, encrypted entries, unsupported compression, multi-disk archives and malformed headers;
- overlapping data ranges, local-header/central-directory name mismatch, unexpected trailing data or multiple manifests/signature files;
- undeclared files, missing inventory entries, directory/file collisions and nested archives;
- decompression bombs and entries exceeding limits.

Extraction occurs only in a newly created private staging directory. Resolve and validate every destination against the canonical staging root immediately before file creation. Create files exclusively without following links. Do not overwrite an existing path. On any error, delete the staging directory as one host-controlled cleanup operation and leave the installed version untouched.

## 5. Initial resource ceilings — proposal for device validation

| Limit | Draft ceiling |
|---|---:|
| Compressed package | 25 MiB |
| Payload file count | 61 maximum (64 total ZIP entries include the three required metadata files) |
| Individual expanded file | 5 MiB |
| Total expanded payload | 25 MiB |
| Expansion ratio per entry | 100:1 |
| Manifest | 64 KiB |
| Publisher statement | 16 KiB |
| Protocol message | 64 KiB |
| Host-rendered panel text | 8 KiB |
| Outstanding requests per plugin | 16 |

The parser must enforce limits while streaming, not trust ZIP metadata alone. These are initial product ceilings, not proven security controls. Device and adversarial tests may require lower values. The host must fail closed when a limit cannot be measured or enforced.

## 6. Installation transaction

1. Download to a temporary private file; preserve source URL only as untrusted provenance metadata.
2. Validate compressed size and archive structure.
3. Extract into isolated staging under strict limits.
4. Validate manifest, inventory and signature.
5. Check trusted publisher state, revocation, API compatibility, runtime support and capability policy.
6. Show user the exact publisher, plugin identity, version, requested/granted capabilities and update changes.
7. Obtain consent; stage plugin disabled.
8. Require the same `dataSchemaVersion` as the installed version; reject a changed value with `SCHEMA_MISMATCH` (protocol v1 has no migration callback).
9. Activate in isolated runtime; require bounded startup success.
10. Commit new active version only after host health checks; otherwise restore previous package/data and leave disabled.

The existing package remains untouched until the new package is fully validated and staged. No plugin code runs during admission. Android APK installation is separate and never performed by this plugin package installer.

## 7. Reproducibility and release metadata

Each published package must be traceable to an immutable source commit and build workflow. Release metadata records repository, commit SHA, tag, package format, contract version, manifest digest, package SHA-256, publisher key ID and build provenance. The release tag must resolve to the exact source commit used to build the artifact. Rebuilding from that commit must reproduce the package bytes or document deterministic-build exceptions. Validation workflows receive no signing or publication credentials.

## 8. Package rejection and rollback

Any invalid archive, signature, publisher state, manifest, file inventory, hash, capability, API range or runtime support check rejects the package before activation. No partial permissions or data migration survive. Updates are staged; rollback restores package and data but re-evaluates current trust, revocation and permissions. Backup restoration never bypasses admission checks.


## 9. Detached signature byte encoding clarification

For the proposed profile, `publisher.sig` is exactly 64 raw bytes containing the Ed25519 detached signature; it is not PEM, hexadecimal text or base64. Reject any other length or encoding. The signature input remains the exact UTF-8 RFC 8785 canonical representation of `publisher.json`. This byte-level definition removes an archive-format ambiguity but does not resolve publisher trust enrolment, key distribution, rotation, revocation or recovery.


## 10. Normative ZIP profile and hostile archive vectors

### 10.1 Accepted ZIP subset

The v1 profile accepts only single-disk, non-encrypted ZIP archives using Stored or Deflate compression. ZIP64, split archives, unsupported general-purpose flags, encrypted entries, symlinks and special-file modes are rejected. Directory entries are forbidden. Data descriptors are forbidden; the general-purpose data-descriptor flag must be clear, and local headers must carry CRC and size values that exactly match the central directory.

The parser must validate EOCD, central-directory bounds, every local header, filename bytes/encoding, compression method, flags, CRC-32, compressed/uncompressed sizes and data offsets. Reject overlapping entry data ranges, duplicate local-header offsets, central/local name or metadata disagreement, multi-disk fields, truncated structures, trailing polyglot payloads and ambiguous filename encodings. Enforce compressed, expanded, count and ratio limits from the first byte streamed; ZIP metadata is untrusted.

ZIP entry names must be valid UTF-8, use forward slashes, be relative, and match the exact ASCII manifest path after canonicalization. v1 payload path alphabet is ASCII only. Reject NUL, control characters, backslashes, colon, drive/UNC prefixes, empty segments, `.`, `..`, trailing dot/space segments, reserved device names, percent-encoded separator ambiguity and NFC/case-fold collisions. Reject ZIP64 rather than attempting partial ZIP64 support.

### 10.2 Normative rejection corpus

The JSON index `contracts/fixtures/package.rejection-cases.json` defines required case IDs. The binary corpus is a future test deliverable, not present in this documentation-only milestone. Each binary test archive must be generated deterministically from a minimal known-good package and exactly one named mutation, with its SHA-256, generator version, expected rejection phase and parser diagnostic class recorded in a separate corpus manifest. No case may contain executable plugin payload that is run.

Add the following required vectors to the existing index:

- `zip64-eocd`: ZIP64 EOCD/locator present; reject before extraction.
- `multi-disk`: non-zero disk numbers or split-volume markers; reject before extraction.
- `truncated-eocd`: missing/truncated EOCD; reject before extraction.
- `central-directory-out-of-bounds`: central directory offset/size outside archive; reject before extraction.
- `duplicate-local-offset`: two central records reference one local header; reject before extraction.
- `crc-mismatch`: streamed payload CRC differs; reject before activation.
- `invalid-utf8-name`: invalid UTF-8 entry name; reject before extraction.
- `unsupported-flags`: unsupported general-purpose bit set; reject before extraction.
- `trailing-polyglot-data`: appended data after accepted archive end; reject before extraction.
- `reserved-device-name`: path contains a reserved device segment; reject before extraction.
- `directory-entry`: an explicit ZIP directory entry is present; reject before extraction.
- `data-descriptor-flag`: an entry sets the general-purpose data-descriptor flag; reject before extraction.
- `trailing-dot-space`: path segment ends in dot or space; reject before extraction.
- `file-directory-collision`: a path is both a file and a parent directory; reject before extraction.
- `entry-point-not-in-inventory`: manifest entry is not an exact inventory member; reject before activation.
- `inventory-order-ambiguity`: inventory is not canonical sorted order; reject before activation.
- `data-schema-version-change`: update changes dataSchemaVersion in v1; reject before activation.
- `signature-statement-mismatch`: publisher statement does not bind exact manifest/inventory; reject before activation.
- `signature-length-invalid`: signature is not exactly 64 raw bytes; reject before activation.
- `publisher-time-not-utc`: statement timestamp is not UTC Z form; reject before activation.

For every rejected package, assert: no plugin code executed; no installed package or user data changed; no capability grant was created; staging is cleaned safely; the rejection is bounded and does not disclose secrets.
