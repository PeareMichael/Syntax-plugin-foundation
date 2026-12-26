# Diagnostics Report Publisher Interface — Host-Mediated Draft

**Status:** Device 2 interface proposal; pending Device 1 review and acceptance.  
**Related report model:** [diagnostics-report-v1.schema.json](diagnostics-report-v1.schema.json)  
**Related behaviour:** [DIAGNOSTICS_REPORT_SPECIFICATION.md](DIAGNOSTICS_REPORT_SPECIFICATION.md)  
**Plugin contract:** `syntax.plugin/1`, host contract `0.2.0-draft`, capability `diagnostics.report.present@1`.

## 1. Ownership and trust boundary

The report is created from Device 1 host-owned adapters and authoritative state. It is not supplied or assembled by plugin code. The plugin may request a host report after an explicit foreground user action and receives only the existing opaque report ID plus `presentation: "accepted"` acknowledgement.

The schema in this proposal describes the host's sanitised report object. It does **not** extend the plugin protocol, add a new plugin method, return report contents to the plugin, or change the immutable contract/fixture snapshot. Device 1 must review and accept the report format before host implementation treats it as authoritative.

## 2. Host report pipeline

1. Confirm the plugin session, explicit foreground user action, current `diagnostics.report.present@1` grant and per-launch request limit.
2. Gather only fields available from host-owned adapters. Never infer missing values; use the schema's `unknown` or `unavailable` states.
3. Aggregate operational events into the fixed subsystem, code and severity categories.
4. Apply the privacy allowlist and redaction rules before persistence, presentation, export or publication.
5. Validate the resulting object against report schema v1 and the cross-field consistency rules in `tools/validate_diagnostics_report.py`.
6. Save the sanitised report in host-managed local storage and render it in native SYNTAX UI.
7. Allow Copy or Export only after the user explicitly activates the corresponding host-owned control.
8. Attempt optional remote publication only after a separate explicit user action and only when a host administrator/user has configured an approved destination.

Local report creation, storage and presentation must succeed independently of any optional remote publisher. A publisher failure must not erase the local report or prevent the user from seeing it.

## 3. Host-only publisher interface

The following is a language-neutral interface contract, not an implementation or a plugin API:

```ts
type PublishOutcome =
  | { status: "published"; provider: "github"; publicationRef: string }
  | { status: "not_configured" | "denied" | "unavailable" | "failed";
      reasonCode: "NOT_CONFIGURED" | "USER_DECLINED" | "TARGET_NOT_ALLOWED" |
                  "CREDENTIAL_UNAVAILABLE" | "PROVIDER_UNAVAILABLE" | "PUBLISH_FAILED" };

interface DiagnosticsReportPublisher {
  publish(
    report: SanitisedDiagnosticsReportV1,
    approvedTargetId: string,
    idempotencyKey: string
  ): Promise<PublishOutcome>;
}
```

### Required constraints

- The publisher receives only the validated, sanitised report object.
- `approvedTargetId` resolves to a host-configured allowlist entry. It is not an arbitrary repository, URL, path or branch supplied by a plugin or report.
- Credentials are resolved and used only by the host's credential boundary. They are never parameters, return values, report fields, plugin capabilities or plugin-visible errors.
- Use the least-privilege credential and repository scope supported by the provider.
- Publication requires a separate, explicit user action. Merely opening Diagnostics, generating a report, or granting the diagnostics capability does not publish it.
- The host records a bounded audit event containing the user action, approved target ID, report digest and outcome code. It must not record credentials or raw provider responses.
- Retry behaviour must be idempotent and bounded. A timeout must not create unbounded duplicate reports.
- Provider errors are mapped to the fixed outcome codes above; raw API responses, headers, tokens, private repository metadata and exception text are never exposed to the plugin.
- If publication is denied, unavailable or fails, retain the locally saved report and show a safe host-owned status.

## 4. Privacy and export boundary

The schema deliberately has no fields for URLs, page content, browsing history, cookies, credentials, file paths, account identifiers, device serials, precise location, raw logs, stack traces, arbitrary error messages, storage values, source code or key material.

The host must redact before local save, UI presentation, Copy, Export or publication. The schema's closed object shapes and fixed enums are defence-in-depth, not a replacement for host-side source filtering and privacy review.

Copy and Export remain separate user actions. Export uses the host/platform document picker and explicit confirmation. Remote publication is optional and never a fallback when local storage or export fails.

## 5. Device 1 acceptance checklist

- [ ] Accept or revise the report schema and versioning policy.
- [ ] Confirm every field is available from a named host-owned adapter or marked unknown/unavailable.
- [ ] Review the privacy exclusions and aggregation limits.
- [ ] Confirm local persistence and native presentation ownership.
- [ ] Accept the host-only publisher interface and approved-target configuration model.
- [ ] Confirm credential storage, least privilege, audit and idempotency controls.
- [ ] Add host-side schema, redaction, storage, UI, export and publication tests.
- [ ] Provide a concrete accepted host API/commit and a controlled integration test path.

Until those items are accepted, this remains a Device 2 proposal. It does not authorise host implementation, credentials, GitHub publication, signing, trust enrolment, APK build, installation, merge, release or deployment.
