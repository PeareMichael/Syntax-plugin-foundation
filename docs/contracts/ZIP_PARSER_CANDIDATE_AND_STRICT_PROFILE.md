# SYNTAX ZIP Parser Candidate and Strict Package Admission Profile

**Date:** 2026-12-24  
**Status:** Strict-profile candidate passed 44-case CI reference validation; not a production dependency decision  
**Scope:** Plugin ZIP preflight and bounded payload verification

## 1. Candidate

**Leading candidate:** Apache Commons Compress `org.apache.commons:commons-compress:1.28.0`.

Use its file-backed `ZipFile` API for central-directory-first inspection. Do not use `ZipArchiveInputStream` as the only validator for an untrusted package because the central directory contains metadata that is not fully available before streaming entries.

Why this candidate:
- `ZipArchiveEntry` exposes raw entry-name bytes, general-purpose flags, external attributes, disk number, local-header offset, data offset, compression method, compressed size and uncompressed size.
- `ZipFile` exposes every central-directory entry, including duplicate names, and supports reading entry streams after preflight.
- The official project states Java 8 or later is required; this is compatible with the Java language/runtime baseline to evaluate for Android.
- The official ZIP documentation explains why file-backed `ZipFile` is preferred over streaming-only `ZipArchiveInputStream` when complete central-directory metadata is needed.

This is a parser candidate, not a claim that the library alone enforces the SYNTAX package security profile.

## 2. Why Zip4j is not the first candidate

Zip4j 2.12.0 was released after a cluster of 2026 archive-parser/extraction vulnerabilities affecting versions through 2.11.6. The reported issues included symlink extraction traversal and multiple resource-exhaustion/overlap conditions; upstream states the fixes are in 2.12.0.

Even though the fixed release exists, SYNTAX does not need Zip4j-specific encrypted archive support. The package format explicitly rejects encrypted ZIPs. Commons Compress provides the metadata needed for a stricter preflight, so it is the simpler candidate to evaluate first.

This is not a claim that Commons Compress is vulnerability-free. Pin the exact version, inspect advisories/dependency tree, run the corpus and keep the dependency updated.

## 3. Required strict profile around the library

The parser must be wrapped by a SYNTAX-owned preflight and bounded reader. Do not call a convenience extraction method on untrusted archives.

### Raw archive preflight before library allocation

- Maximum compressed archive size: 25 MiB.
- Maximum total entry count: 64, including the three required root files; therefore at most 61 payload files.
- Maximum central-directory bytes: 1 MiB.
- Maximum manifest size: 64 KiB.
- Maximum publisher statement size: 16 KiB.
- Detached signature size: exactly 64 bytes.
- Maximum path length: 240 ASCII bytes.
- No archive comment, entry comment, ZIP64 EOCD/locator, multi-disk or trailing polyglot data.
- EOCD must be present, complete and end exactly at the archive end.
- The first local header must start at byte zero; local-header/data records must be contiguous and end exactly at the central-directory offset. Reject preambles, gaps, unreferenced local records and unreferenced bytes.
- Use overflow-safe arithmetic for every offset/length calculation.
- Reject a central directory or local-header/data range outside file bounds.

### Central/local consistency

For every entry:
- Compare raw central-directory name bytes with local-header name bytes.
- Require local/central flags, method, CRC and sizes to agree; reject data descriptors in the v1 candidate profile.
- Reject duplicate canonical names, case-fold collisions, Unicode normalization collisions and duplicate local-header offsets.
- Calculate local-header plus data ranges and reject overlaps with other entries or the central directory.
- Reject unknown/unparseable extra fields; reject ZIP64 extras in v1.
- Reject non-zero disk numbers and unsupported general-purpose flags.

### Entry policy

- Only STORED and DEFLATED methods.
- No encryption.
- No directory entry, symlink, device, FIFO or other special file.
- Entry paths are ASCII, relative, forward-slash separated, under `plugin/`, with no empty, dot, dot-dot, drive, NUL, backslash, reserved device, trailing dot or trailing space segment.
- No file/directory collisions.
- No path normalization or rewriting; reject ambiguous names.

### Bounded streaming verification

Only after all structural preflight checks pass:
- Stream each entry to private staging storage, never to an archive-controlled filesystem path.
- Per-file uncompressed limit: 5 MiB.
- Total uncompressed payload limit: 25 MiB.
- Root metadata limits: manifest 1 MiB, publisher statement 64 KiB and detached signature exactly 64 bytes.
- Maximum compression ratio: 100:1.
- Enforce limits on actual streamed bytes, not only declared ZIP sizes.
- Compute SHA-256 and CRC-32 while streaming; compare exact sizes and declared hashes.
- Abort and delete staging data on any mismatch, quota breach, timeout or I/O error.
- Do not activate or load plugin code until manifest, publisher, signature, trust, API and all payload checks pass.

The initial limits are conservative test values and must be measured against legitimate plugin packages before contract acceptance.

## 4. Candidate API mapping

Use:
- `ZipFile` for central-directory-first enumeration and stream access.
- `ZipArchiveEntry.getRawName()` for strict UTF-8/ASCII validation.
- `getGeneralPurposeBit()` and `getRawFlag()` for encryption/data-descriptor/unsupported flag checks.
- `getExternalAttributes()` and Unix mode/platform information for symlink/special-file rejection.
- `getLocalHeaderOffset()`, `getDataOffset()`, `getCompressedSize()` and `getSize()` for range and quota checks.
- `getDiskNumberStart()` and compression method for split-volume/unsupported-method rejection.
- `getInputStream(entry)` only after preflight, with explicit streamed-byte counters, SHA-256 and CRC-32.

The custom preflight must independently inspect raw EOCD/local headers and cross-check the library's metadata. The library is a parsing component, not the policy engine.

## 5. Test plan

Run the 44 generated binary ZIP vectors through the candidate:
- All `reject_before_extraction` vectors must fail before any payload stream is opened.
- `reject_during_streaming_extraction` vectors must abort within bounded bytes and time, leaving no staged files.
- `reject_before_activation` vectors may pass ZIP structure but must fail the later manifest/publisher/trust/API/digest stage.
- The positive control must pass structural and CRC checks while remaining untrusted because its signature is a zero-filled fixture placeholder.
- Every test records exact rejection phase, stable diagnostic code, bytes read, elapsed time and temporary storage cleanup.

Run on JVM first, then Android API-level/device compatibility and performance tests. No parser is accepted until the entire corpus has expected phase/diagnostic assertions and fuzzing covers raw header arithmetic and malformed extra fields.

## 6. Dependency and platform proof

Before adding Commons Compress to the Android app:
- [ ] Resolve and record the full dependency tree and licenses.
- [ ] Measure library and transitive dependency DEX/APK size.
- [ ] Build against the chosen Android Gradle Plugin/JDK and candidate minSdk range.
- [ ] Verify no unsupported Java APIs or reflection restrictions on target Android versions.
- [ ] Run the same corpus on desktop JVM and Android device.
- [ ] Review release notes and security advisories for the exact pinned version.
- [ ] Keep the parser isolated behind a narrow `PackageArchiveReader` interface.

## 7. Sources

- Apache Commons Compress 1.28.0 release notes (Java 8+): https://commons.apache.org/proper/commons-compress/changes.html
- Apache Commons Compress ZIP package documentation (`ZipFile` vs `ZipArchiveInputStream`): https://commons.apache.org/proper/commons-compress/zip.html
- `ZipArchiveEntry` 1.28.0 API (raw names, flags, attributes, offsets): https://commons.apache.org/proper/commons-compress/apidocs/org/apache/commons/compress/archivers/zip/ZipArchiveEntry.html
- `ZipFile` 1.28.0 API: https://commons.apache.org/proper/commons-compress/apidocs/org/apache/commons/compress/archivers/zip/ZipFile.html
- CVE-2026-149241 (Zip4j symlink extraction issue): https://www.cve.org/CVERecord?id=CVE-2026-149241
- CVE-2026-149246 (Zip4j central-directory memory amplification): https://www.cve.org/CVERecord?id=CVE-2026-149246
- Zip4j upstream fix release 2.12.0: https://github.com/srikanth-lingala/zip4j/releases/tag/v2.12.0
- RFC 8785 JCS: https://www.rfc-editor.org/rfc/rfc8785

## 8. Non-acceptance

No production parser dependency is added, no plugin is extracted/installed, and no runtime is implemented by this document. This does not authorize signing, key creation, publication, deployment, spending or destructive operations.


## 9. Disposable JVM structural probe result — 24 December 2026

The candidate was exercised in `tools/zip-parser-probe/` using Apache Commons Compress `1.28.0` and Jackson `2.23.1` in a Java 17/Maven runner. GitHub Actions run [51657408249](https://github.com/PeareMichael/Syntax/actions/runs/51657408249) succeeded against the transient corpus generated by the same workflow.

- Positive control passed the strict structural preflight.
- 26 cases expected at `reject_before_extraction` were rejected with stable structural codes or a library parse rejection.
- 16 cases were structurally accepted and correctly deferred to later package/streaming stages (inventory, hashes, API, publisher/trust, schema migration, size/ratio and CRC).
- Specific checks included path traversal and normalization, duplicate entries, symlink/special files, encryption, unsupported compression/flags, local-central name mismatch, overlapping ranges, ZIP64, multi-disk, truncated/out-of-bounds central directory, invalid UTF-8, trailing data, reserved names and file/directory collision.

This is a reference proof, not production extraction. No payload was extracted, no plugin code was executed, and no publisher signature was verified. Android compatibility, streaming quota/CRC/hash enforcement and the 16 deferred package checks remain open. The binary corpus remained ephemeral in CI.


## 10. Deferred package-stage reference result — 24 December 2026

The same CI run now runs `tools/validate_generated_packages.py` after the Commons Compress structural probe. GitHub Actions run [51658121764](https://github.com/PeareMichael/Syntax/actions/runs/51658121764) succeeded:

- Positive control passed package-shape checks with an explicit signature-verifier test stub.
- 26 cases were rejected by the Commons Compress structural preflight before extraction.
- The remaining 16 cases were rejected by the later package/streaming reference stage: undeclared/missing/tampered payloads, per-file size, compression ratio, unknown/revoked publisher state, API mismatch, unknown capability, CRC mismatch, entry-point/inventory order, data-schema migration, publisher digest, signature length and publisher timestamp.
- The streaming tests read payloads in bounded chunks in memory. No archive-controlled path was extracted to disk.

All 42 cases therefore reached their expected rejection phase across the two reference stages. This is not production admission code: the signature verifier is stubbed, the ZIP corpus is ephemeral, and no real Ed25519 verification, filesystem staging/atomic swap, Android runtime or device test occurred. The Commons Compress candidate remains provisional until a production implementation, fuzzing and Android compatibility/performance gates pass.


## 10. Reconciled 44-case validation — 25 December 2026

Run [51701715893](https://github.com/PeareMichael/Syntax/actions/runs/51701715893), job `159824454939`, tested runner commit `97cb3b4c86028097bead6dfc16b08e2dff4d7f81` against pinned snapshot `d2ad1276fc4633f06011c1a1e254c1870d80bc8d`.

- 44 deterministic hostile ZIP vectors generated twice with matching hashes.
- 28 structural rejections with exact expected diagnostic codes; 16 deferred to later package stages.
- Package-stage reference probe rejected all 16 deferred cases, including two streaming checks.
- Directory entries and data-descriptor-flag cases were rejected at the structural stage.
- The probe checked the generated corpus against the pinned case index, required contiguous local records from byte zero to the central directory, and rejected archive gaps/preambles.

This remains a disposable JVM structural probe plus Python reference package-stage model. It does not implement production extraction, staging cleanup, real signature verification, publisher trust or Android device admission. Commons Compress remains a candidate, not an accepted production dependency.
