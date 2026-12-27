import { SyntaxPluginError, toSafeDiagnostic } from "@syntax/plugin-sdk";

const DETAIL_LEVELS = new Set(["overview", "detailed"]);
const REPORT_ID = /^[A-Za-z0-9._-]{1,64}$/;
const clientsWithReportAttempt = new WeakSet();

/**
 * Ask the SYNTAX host to present its own privacy-filtered diagnostics report.
 *
 * The caller must invoke this in response to an explicit user action and pass
 * the host-provided SDK client. This module deliberately defines no bootstrap,
 * transport, browser access, storage, polling, telemetry or repair behaviour.
 *
 * @param {import("@syntax/plugin-sdk").SyntaxPluginClient} client
 * @param {{ detailLevel?: "overview" | "detailed" }} [options]
 * @returns {Promise<
 *   | { status: "accepted"; reportId: string }
 *   | { status: "denied" | "unavailable"; diagnostic: import("@syntax/plugin-sdk").SafeDiagnostic }
 * >}
 */
export async function runUniversalDiagnostics(client, options = {}) {
  const detailLevel = options?.detailLevel ?? "overview";

  if (!DETAIL_LEVELS.has(detailLevel)) {
    return unavailable(new SyntaxPluginError(
      "INVALID_PARAMS",
      "Diagnostics detail level must be overview or detailed."
    ));
  }

  if (!client || typeof client.presentDiagnosticsReport !== "function") {
    return unavailable(new SyntaxPluginError(
      "SESSION_CLOSED",
      "The host-provided diagnostics client is unavailable."
    ));
  }

  if (clientsWithReportAttempt.has(client)) {
    return unavailable(new SyntaxPluginError(
      "RESOURCE_LIMIT",
      "Only one diagnostics report request is permitted per plugin launch."
    ));
  }
  clientsWithReportAttempt.add(client);

  try {
    const response = await client.presentDiagnosticsReport(detailLevel);
    if (!response || typeof response !== "object" ||
        Array.isArray(response) ||
        Object.keys(response).sort().join(",") !== "presentation,reportId" ||
        typeof response.reportId !== "string" ||
        !REPORT_ID.test(response.reportId) ||
        response.presentation !== "accepted") {
      throw new SyntaxPluginError(
        "INVALID_MESSAGE",
        "The host returned an invalid diagnostics acknowledgement."
      );
    }

    return Object.freeze({
      status: "accepted",
      reportId: response.reportId
    });
  } catch (error) {
    return unavailable(error);
  }
}

function unavailable(error) {
  const diagnostic = toSafeDiagnostic(error);
  return Object.freeze({
    status: diagnostic.code === "PERMISSION_DENIED" ? "denied" : "unavailable",
    diagnostic
  });
}
