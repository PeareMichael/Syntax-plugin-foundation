export type CapabilityId =
  | "ui.panel.present"
  | "storage.private"
  | "health.summary.read"
  | "diagnostics.report.present";

export type ProtocolErrorCode =
  | "INVALID_MESSAGE" | "UNSUPPORTED_PROTOCOL" | "UNKNOWN_METHOD" | "INVALID_PARAMS"
  | "PERMISSION_DENIED" | "PLUGIN_DISABLED" | "SESSION_CLOSED" | "REQUEST_TIMEOUT"
  | "RESOURCE_LIMIT" | "STORAGE_QUOTA_EXCEEDED" | "SCHEMA_MISMATCH"
  | "HOST_UNAVAILABLE" | "INTERNAL_ERROR";

export type PanelSeverity = "info" | "success" | "warning" | "error";
export type JsonValue = null | boolean | number | string | JsonValue[] | { [key: string]: JsonValue };

export interface PluginTransport {
  /** Device 1 must map this proposal to the actual host-controlled transport before integration. */
  send(message: PluginRequest): void | Promise<void>;
  /** Subscribe to structured protocol responses and lifecycle events for one plugin session. */
  subscribe(listener: (message: PluginResponse | PluginLifecycleEvent) => void): () => void;
}

export interface PluginRequest {
  protocol: "syntax.plugin/1";
  type: "request";
  id: string;
  method: string;
  params: Record<string, unknown>;
}

export type PluginResponse =
  | {
      protocol: "syntax.plugin/1";
      type: "response";
      id: string;
      ok: true;
      result: Record<string, unknown>;
    }
  | {
      protocol: "syntax.plugin/1";
      type: "response";
      id: string;
      ok: false;
      error: { code: ProtocolErrorCode; message: string };
    };

export interface PluginLifecycleEvent {
  protocol: "syntax.plugin/1";
  type: "event";
  event: string;
  params: Record<string, unknown>;
}

export interface SafeDiagnostic {
  code: ProtocolErrorCode;
  message: string;
}

export interface PanelResult {
  panelId: string;
  presentation: "accepted";
}
export type StorageGetResult = {
  found: false;
} | {
  found: true;
  value: JsonValue;
}
export interface HealthSummary {
  schemaVersion: 1;
  checkedAt: string;
  overallStatus: "ok" | "degraded" | "unavailable" | "unknown";
  subsystems: Array<{ id: "browser" | "update" | "plugin_runtime" | "plugin_storage" | "network"; status: "ok" | "degraded" | "unavailable" | "unknown" }>;
}
export interface DiagnosticsReportResult {
  reportId: string;
  presentation: "accepted";
}

export class SyntaxPluginError extends Error {
  constructor(code: ProtocolErrorCode, message?: string);
  code: ProtocolErrorCode;
}
export const SYNTAX_PROTOCOL_VERSION: "syntax.plugin/1";
export function toSafeDiagnostic(error: unknown): SafeDiagnostic;

export interface SyntaxPluginClient {
  presentPanel(input: { title: string; body: string; severity?: PanelSeverity }): Promise<PanelResult>;
  getHealthSummary(): Promise<HealthSummary>;
  getStorage(key: string): Promise<StorageGetResult>;
  putStorage(key: string, value: JsonValue): Promise<{ stored: true }>;
  deleteStorage(key: string): Promise<{ deleted: boolean }>;
  presentDiagnosticsReport(detailLevel?: "overview" | "detailed"): Promise<DiagnosticsReportResult>;
  onLifecycle(listener: (event: PluginLifecycleEvent) => void): () => void;
  dispose(): void;
  readonly isActive: boolean;
  readonly outstandingRequestCount: number;
}

export function createPluginClient(
  transport: PluginTransport,
  options?: {
    requestIdFactory?: () => string;
    onProtocolViolation?: (reason: string) => void;
  }
): SyntaxPluginClient;
