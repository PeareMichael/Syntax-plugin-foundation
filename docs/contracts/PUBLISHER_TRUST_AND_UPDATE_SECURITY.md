# SYNTAX Publisher Trust, Key Lifecycle and Anti-Rollback Design

**Date:** 2026-12-24  
**Status:** Production publisher-trust design draft; no production publisher key is enrolled or used. A separate development Ed25519 identity has passed read-only key validation but has not signed a plugin package.  
**Scope:** Browser updates and independently installable plugin packages

## 1. Security objectives

- Verify package bytes and payload inventory before any plugin code is admitted.
- Bind every package to an immutable plugin ID, version and publisher identity.
- Distinguish package integrity from publisher trust; a checksum alone does not authenticate a publisher.
- Make unknown publishers visible and require a deliberate first-install trust decision.
- Support key rotation, revocation and recovery without silently trusting a replacement key.
- Prevent downgrade, same-version replacement and cross-channel rollback.
- Keep all key material out of GitHub source, CI logs, package ZIPs and the Android app.
- Fail closed when trust or verification state is ambiguous.

## 2. Identity and trust records

### Publisher identity
- `publisherId` is a stable reverse-domain identifier bound into the manifest and signed publisher statement.
- A publisher may own multiple plugin IDs, but every plugin ID is permanently bound to one publisher ID after first accepted install.
- Changing publisher ID is a transfer, not an ordinary update. It requires an explicit user-visible transfer statement signed by the old and new trusted identities, or a manual recovery flow.

### Signing key
- v1 algorithm: Ed25519.
- Public-key fingerprint: SHA-256 over the raw 32-byte public key.
- `keyId` is a publisher-assigned identifier; it is not itself proof of identity.
- Private keys are generated and held outside the repository and CI. No private key, passphrase, recovery phrase or signing secret is committed, logged or included in package artifacts.

### Local trust store
Persist a local record keyed by `publisherId + keyFingerprint`:
- status: unknown, trusted, revoked or expired;
- scope: allowed plugin IDs and update channel;
- first trust timestamp and last successful verification timestamp;
- key validity interval and rotation-chain reference;
- revocation source and reason code;
- highest accepted version and package digest per plugin/channel.

The trust store is host-owned. Plugins cannot read or modify it. A plugin cannot grant itself a capability or publisher trust.

## 3. First installation and unknown publishers

1. The host downloads the package to a quarantine area.
2. The host validates ZIP structure, manifest/schema, exact inventory, size/ratio/path rules and all payload hashes before code is admitted.
3. The host verifies the detached publisher signature over the canonical publisher statement using the declared public key.
4. If the publisher/key is unknown, the UI clearly labels it **Unknown publisher** and shows publisher ID, plugin ID/name/version, key fingerprint, package digest, requested capabilities, host API range and release channel.
5. The user must explicitly approve the first trust/install action. No silent install or automatic trust.
6. The user may approve only this package once or trust the publisher key for future updates. The default is one-time package approval; persistent publisher trust is a separate explicit choice.
7. If the signature is invalid, the package identity conflicts with the installed binding, or the key is revoked, installation is blocked. A user cannot override a cryptographic failure with a generic "continue anyway" button.

An unknown publisher may be installed only after the user sees the warning and approves the exact package. Automatic updates remain disabled until a persistent trust decision is made.

## 4. Signature and canonical statement

The detached signature covers RFC 8785/JCS canonical UTF-8 bytes of the publisher statement fields:
- format;
- plugin ID and version;
- publisher ID and key ID;
- exact raw manifest SHA-256;
- canonical sorted payload-inventory SHA-256;
- package format;
- UTC creation time;
- signature algorithm and channel metadata where defined.

The detached signature file is exactly 64 bytes for Ed25519. The host:
- rejects duplicate JSON keys and non-UTF-8/BOM input before parsing;
- schema-validates the statement;
- verifies publisher/manifest identity binding;
- computes raw manifest and JCS inventory digests itself;
- verifies the Ed25519 signature;
- checks key status, plugin binding, channel and validity;
- verifies the archive contains exactly the declared files and no undeclared entries.

A valid signature does not make unsafe ZIP contents safe; archive safety and publisher trust are separate gates.

## 5. Key rotation

Normal rotation requires a signed rotation statement:
- signed by the currently trusted key;
- binds publisher ID and the new key fingerprint/public key;
- defines the new key ID, validity start and any overlap window;
- lists the plugin IDs and channels covered;
- has a unique sequence/rotation version to prevent replay.

The host verifies the chain from a locally trusted key to the new key. A key appearing in a new GitHub Release is never trusted solely because it is published in the same repository.

During a bounded overlap window, both old and new keys may be accepted only if the rotation statement explicitly authorizes it. After the overlap expires, the old key cannot sign new packages.

If the old key is unavailable or suspected compromised, normal rotation is not accepted. Recovery requires either:
- a separately enrolled offline recovery key with a pre-defined authority, or
- a manual user trust-reset flow that clearly warns that publisher continuity cannot be cryptographically established.

No recovery key is created by this design. Its creation and custody arrangement require separate approval.

## 6. Revocation

A key can be revoked by:
- a valid revocation statement signed by a pre-enrolled offline recovery key; or
- a deliberate local user action.

A revocation statement includes publisher ID, key fingerprint, effective time, reason code, sequence number and optional replacement key fingerprint. A revoked key cannot install or update packages, even if its signature is mathematically valid.

When a key is confirmed revoked:
- block new installs and updates signed by that key;
- disable affected installed plugins by default and show a clear recovery status;
- preserve user data unless the user separately chooses deletion;
- do not silently uninstall or erase data;
- do not accept an older version signed by the revoked key as a workaround.

A compromised GitHub account is not by itself proof that a publisher key is compromised; the signature and trust chain remain the authentication authority. GitHub repository/tag metadata is discovery information only.

## 7. Anti-rollback and channel separation

Maintain a monotonic high-water mark for each `pluginId + publisherId + channel`:
- highest accepted semantic version;
- exact accepted package digest;
- host API compatibility result.

Rules:
- lower versions are rejected by default;
- same version + same package digest is an idempotent no-op;
- same version + different package digest is rejected as equivocation;
- stable and beta channels have separate version histories and cannot silently cross-install;
- a version that no longer satisfies the current host API is blocked;
- revoked/expired publisher keys block updates regardless of version;
- rollback is a separate host recovery operation, never an ordinary update. It requires a user-visible warning, exact target digest, compatibility checks and explicit confirmation. Rollback does not lower the high-water mark; the host records a recovery exception so automatic update logic cannot silently reapply the rejected version.

For browser APK updates, Android package identity and signing-certificate continuity must also be verified by the Android installer path. The host cannot bypass Android's installer confirmation or package-signature rules.

## 8. GitHub Releases are transport, not trust

- GitHub repository, tag, release title, asset name, download count and checksum text are untrusted discovery metadata.
- The host downloads exact release assets and verifies the package internally.
- Never trust a release's SHA-256 text unless it is itself bound by the verified publisher signature.
- Never install directly from a mutable branch archive as a trusted update.
- Pin source commits and record exact release tag/asset digest for evidence.
- A compromised repository can deny service or distribute junk, but cannot impersonate a trusted publisher without the corresponding private key.

## 9. Failure policy

Fail closed for:
- malformed or duplicate-key JSON;
- invalid manifest/publisher schema;
- ZIP structural ambiguity, duplicate/overlapping entries, traversal, symlink/special files, encryption or unsupported compression;
- payload inventory mismatch, CRC/digest mismatch or quota breach;
- invalid signature, publisher identity mismatch, unknown key without explicit trust, revoked key, expired key;
- host API incompatibility, rollback or same-version equivocation;
- ambiguous trust/rotation state.

Display a stable diagnostic code and safe explanation. Do not expose stack traces, key bytes or sensitive local paths.

## 10. Required tests before acceptance

- [ ] First install with unknown publisher: warning and exact package consent.
- [ ] One-time package approval does not silently create persistent trust.
- [ ] Persistent trust decision is explicit and scoped.
- [ ] Wrong publisher ID, wrong key, wrong fingerprint and invalid signature all reject.
- [ ] Valid rotation chain accepted; replayed, out-of-scope, expired and broken chains reject.
- [ ] Revocation from recovery key blocks installs/updates and disables affected plugins without deleting data.
- [ ] Local revocation works and is auditable.
- [ ] Lower version, same-version/different-digest and stable/beta cross-channel updates reject.
- [ ] Explicit recovery rollback requires user confirmation and preserves high-water mark.
- [ ] GitHub release metadata cannot override signature or trust results.
- [ ] Browser APK package identity and signing-certificate continuity verified through Android installer handoff.
- [ ] No private key or recovery material appears in repo, CI logs, package ZIP, crash reports or diagnostics report.

## 11. Non-acceptance and operation boundaries

This is a production trust design only. No production publisher key, recovery key, production trust-store entry, plugin signature or release has been created. The separately verified development Ed25519 identity is not evidence of production publisher enrolment and has not signed a plugin package. No signing, publishing, deployment, spending or destructive action is authorized. Actual key creation, custody, rotation, revocation and signing operations each remain subject to separate explicit approval.
