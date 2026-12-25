# Local Package Build & Inspection — V0.3

**Status:** Development-only workflow; not production admission tooling.  
**Contract pin:** `syntax.plugin-host 0.2.0-draft` at `PeareMichael/Syntax@293baa3555d3292b93427fbc203b01d3415c805f`.  
**Package format:** `syntax-plugin-zip/1` draft.

## Commands

Create a deterministic local test archive:

```sh
node tools/syntax-plugin.mjs package ./my-syntax-plugin --out ./my-syntax-plugin-test.zip --test-only-placeholder-signature
```

Inspect it without extracting or executing anything:

```sh
node tools/syntax-plugin.mjs inspect ./my-syntax-plugin-test.zip
```

The Python tool validates the source project first, then writes the manifest, exact payload inventory, canonical publisher statement and 64-byte placeholder signature entry. ZIP metadata and timestamps are fixed; files are written in deterministic ASCII path order using the Stored method.

## Mandatory trust boundary

`--test-only-placeholder-signature` writes 64 zero bytes only to exercise the archive layout and inspector. It is **not an Ed25519 signature**. The generated publisher statement uses `keyId=test-only-no-key` and a fixed test timestamp. The inspector reports:

- `signatureStatus=TEST_PLACEHOLDER_NOT_A_SIGNATURE`;
- `publisherTrust=NOT_EVALUATED`;
- `hostInstallable=false`.

The tool does not generate or access private keys, sign, verify signatures, enrol publishers, evaluate trust, publish, install or execute plugin code. A non-zero signature is reported as present but unverified; the inspector does not claim it is valid.

## Inspector scope

The inspector performs bounded local reference checks:
- package size, entry count and entry sizes;
- required metadata and exact payload inventory;
- duplicate, undeclared, non-ASCII, traversal and special-file path checks;
- allowed ZIP compression/flags and rejection of directory/data-descriptor entries;
- strict JSON and pinned manifest/publisher schemas;
- manifest semantic rules and publisher/manifest/inventory digest binding;
- payload byte counts and SHA-256 values;
- canonical RFC 8785 publisher statement.

It reads entries through Python's `zipfile` API and does not extract files. It is not the Android host installer or a production-grade hostile ZIP parser. The independent Commons Compress structural probe remains separate evidence; the host must implement its own defensive parser and enforce limits while streaming.

## Determinism and limitations

Two builds from identical project source and the same pinned contract snapshot should be byte-identical. The builder uses a fixed ZIP timestamp, fixed metadata, sorted entries and no compression. Package output is a local development artifact only.

No package produced by this tool is installable by SYNTAX because the signature is a placeholder and publisher trust is not evaluated. Production signing, key enrolment, revocation, signature verification, release provenance and host admission remain separate work and approval gates.

## V0.3 acceptance

- [ ] Same source produces identical archive bytes and SHA-256.
- [ ] Inspector confirms package/manifest/payload binding without extraction.
- [ ] Inspector rejects corrupt/truncated archives, duplicate paths, traversal, extra entries and tampered payloads.
- [ ] Limits and unsupported ZIP features fail closed.
- [ ] Test placeholder is visibly untrusted and never marked host-installable.
- [ ] Existing SDK, CLI, contract and hostile-archive suites remain green.
