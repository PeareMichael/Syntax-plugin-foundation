# Host-Mediated Diagnostics Report Publisher Interface v1

**Status:** Device 2 interface contract draft; not a production host API or implementation.
**Owner:** Device 2 defines the contract and reference conformance cases. Device 1 owns the Android host integration, secure credential boundary and real publisher.
**Input report:** `docs/contracts/diagnostics-report-v1.schema.json`.

## 1. Security and ownership boundary

The report publisher is a host-internal adapter. It is never exposed to plugin code and is not a plugin capability. Universal Diagnostics can request that the host present its own report; it cannot request publication, select a destination, provide repository coordinates, or receive publication results or credentials.

The host must:
1. Generate the report from authoritative host services.
2. Validate it against Diagnostics Report v1 and semantic privacy rules.
3. Persist the sanitised report locally before attempting optional publication.
4. Show a preview of the exact report and configured destination.
5. Obtain explicit user confirmation for that report and destination.
6. Invoke the host-internal publisher adapter only after confirmation.
7. Record publication status in host-owned metadata. Never return it to the plugin.

A missing credential, denied consent, invalid destination or provider outage must not prevent local report generation, display, copy or user-directed export.

## 2. Interface shape

The following language-neutral port is a contract, not an Android API declaration:

```ts
type PublisherFailureCode =
  | "DESTINATION_NOT_ALLOWED"
  | "CONSENT_REQUIRED"
  | "CONSENT_EXPIRED"
  | "REPORT_REJECTED"
  | "REPORT_TOO_LARGE"
  | "CREDENTIALS_UNAVAILABLE"
  | "PROVIDER_UNAVAILABLE"
  | "RATE_LIMITED"
  | "IDEMPOTENCY_CONFLICT"
  | "INTERNAL_ERROR";

interface HostReportPublisherV1 {
  preview(input: {
    report: SanitisedDiagnosticsReportV1;
    destinationId: string; // host-configured alias, never a repository URL
  }): Promise<{
    status: "ready";
    destinationLabel: string;
    reportBytes: number;
    operation: "create_or_update_report";
  } | { status: "rejected"; code: PublisherFailureCode }>;

  publish(input: {
    report: SanitisedDiagnosticsReportV1;
    destinationId: string; // resolve through host allowlist
    idempotencyKey: string; // host-derived, stable for report + destination
    approval: {
      receiptId: string; // opaque host-issued receipt
      reportDigest: string; // SHA-256 of canonical sanitised report
      destinationId: string;
      approvedAt: string; // UTC
      expiresAt: string; // UTC, short-lived
    };
  }): Promise<
    | { status: "published" | "already_published"; publicationId: string; publishedAt: string }
    | { status: "failed"; code: PublisherFailureCode }
  >;
}
```

No method accepts a token, password, private key, raw repository/branch/issue/PR path, arbitrary URL, shell command, commit content or general GitHub API operation. The adapter resolves a configured destination alias through a host-owned allowlist and obtains any credential internally from the host secure credential store. Credentials must never appear in adapter arguments, return values, logs, exceptions, diagnostics or plugin-visible messages.

The only permitted provider operation in v1 is `create_or_update_report` against a preconfigured report destination. Arbitrary repository search, branch writes, commits, pull-request mutation, releases and deployments are out of scope.

## 3. Validation and redaction gate

Before preview and again immediately before publish, the host must:
- validate the complete report against the versioned JSON Schema and semantic rules;
- reject unknown fields and any false redaction claim;
- require `redaction.applied=true`, `rawLogsIncluded=false`, `rawExceptionTextIncluded=false`, and `personalDataIncluded=false`;
- reject URLs, email addresses, filesystem paths, bearer credentials, key material and other prohibited sensitive values in free-text metadata;
- enforce a 128 KiB UTF-8 canonical report limit;
- compute the report digest itself; never trust a plugin-supplied digest;
- bind the approval receipt to the exact report digest and destination alias.

The host must not attempt to redact arbitrary raw logs into publishable text. If a report fails the gate, publication is rejected; the host may still retain the locally generated report in its protected local store according to host policy.

## 4. Consent, destination and idempotency

- Destination aliases are created and managed by the host, not the plugin.
- The preview is read-only and must not contact a write endpoint or create provider content.
- User confirmation is per report and per destination. No blanket consent, background publication or automatic publication is implied.
- The approval receipt is host-issued, short-lived, single-purpose and bound to the exact report digest and destination ID.
- The host derives a stable idempotency key from the report digest and destination ID. Retries of the same approved operation must not create duplicate posts.
- Reusing an idempotency key with a different digest or destination is rejected.
- Provider responses are mapped to bounded result codes. Raw provider error text is never propagated.
- The publisher must apply timeouts and bounded retries for transient failures; it must not retry permanent authorization, destination or validation failures.

## 5. Local-first failure semantics

Local report storage is completed before the publisher is invoked. A publication failure returns a host-owned status and safe code while preserving the local report. The publisher adapter cannot delete, replace or mutate the locally stored report.

The host records only bounded metadata: report ID/digest, destination alias, operation, publication status/code, timestamps and an opaque provider publication ID. A provider URL may be shown only in host UI after validation against the configured provider origin; it is never sent to the plugin.

## 6. Required fake-adapter conformance cases

Device 2 supplies deterministic fake adapters for:
- preview performs no provider write;
- unconfigured destination is denied;
- missing, expired or mismatched approval is denied;
- schema-invalid, privacy-invalid and oversized reports are rejected before provider invocation;
- no credentials or arbitrary destination fields cross the interface;
- same idempotency key + same report returns the existing result without a second provider write;
- same key + different report/destination is rejected;
- missing credentials and provider outage map to fixed safe codes;
- local report remains available after any publication failure;
- provider exception text and credential-like values never appear in returned diagnostics.

These tests exercise a local reference model only. They do not prove Device 1's secure credential store, Android consent UI, provider implementation or real GitHub publication.

## 7. Device 1 integration handoff requirements

Before implementation, Device 1 must provide the accepted host-side integration location, secure credential-store interface, destination allowlist configuration model, consent receipt authority/lifetime, report storage API, provider origin allowlist and audit-record ownership. Device 2 must not invent those host APIs or add credentials/network access to the plugin.

**No credentials, publisher enrolment, signing, APK build, plugin installation, real provider call, publication, deployment or release is authorised by this draft.**
