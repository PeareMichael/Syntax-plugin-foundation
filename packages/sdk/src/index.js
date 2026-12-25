const PROTOCOL = "syntax.plugin/1";
const MAX_PENDING = 16;
const ID_PATTERN = /^[A-Za-z0-9._-]{1,64}$/;
const ERROR_CODES = new Set([
  "INVALID_MESSAGE", "UNSUPPORTED_PROTOCOL", "UNKNOWN_METHOD", "INVALID_PARAMS",
  "PERMISSION_DENIED", "PLUGIN_DISABLED", "SESSION_CLOSED", "REQUEST_TIMEOUT",
  "RESOURCE_LIMIT", "STORAGE_QUOTA_EXCEEDED", "SCHEMA_MISMATCH",
  "HOST_UNAVAILABLE", "INTERNAL_ERROR"
]);

const METHOD_CAPABILITY = Object.freeze({
  "ui.panel.present": "ui.panel.present",
  "storage.get": "storage.private",
  "storage.put": "storage.private",
  "storage.delete": "storage.private",
  "health.summary.read": "health.summary.read",
  "diagnostics.report.present": "diagnostics.report.present"
});

export const SYNTAX_PROTOCOL_VERSION = PROTOCOL;

export class SyntaxPluginError extends Error {
  constructor(code, message) {
    super(typeof message === "string" && message.length ? message : code);
    this.name = "SyntaxPluginError";
    this.code = ERROR_CODES.has(code) ? code : "INTERNAL_ERROR";
  }
}

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function safeError(error) {
  if (isRecord(error) && ERROR_CODES.has(error.code)) {
    return new SyntaxPluginError(error.code, error.message);
  }
  return new SyntaxPluginError("INTERNAL_ERROR", "The host returned an unrecognised error.");
}

function validResult(method, result) {
  if (!isRecord(result)) return false;
  switch (method) {
    case "ui.panel.present":
      return typeof result.panelId === "string" && result.panelId.length > 0 &&
        result.presentation === "accepted" && Object.keys(result).length === 2;
    case "storage.get":
      return (result.found === false && Object.keys(result).length === 1) ||
        (result.found === true && Object.hasOwn(result, "value") && Object.keys(result).length === 2);
    case "storage.put":
      return result.stored === true && Object.keys(result).length === 1;
    case "storage.delete":
      return typeof result.deleted === "boolean" && Object.keys(result).length === 1;
    case "diagnostics.report.present":
      return typeof result.reportId === "string" && result.reportId.length > 0 &&
        result.presentation === "accepted" && Object.keys(result).length === 2;
    case "health.summary.read":
      return result.schemaVersion === 1 && typeof result.checkedAt === "string" &&
        ["ok", "degraded", "unavailable", "unknown"].includes(result.overallStatus) &&
        Array.isArray(result.subsystems);
    default:
      return false;
  }
}

function validateStorageValue(value, depth = 1) {
  if (depth > 16) throw new SyntaxPluginError("INVALID_PARAMS", "Storage value exceeds 16 nesting levels.");
  if (value === null || typeof value === "string" || typeof value === "boolean") return;
  if (typeof value === "number" && Number.isFinite(value)) return;
  if (Array.isArray(value)) {
    if (value.length > 256) throw new SyntaxPluginError("INVALID_PARAMS", "Storage array exceeds 256 items.");
    for (const item of value) validateStorageValue(item, depth + 1);
    return;
  }
  if (isRecord(value)) {
    const keys = Object.keys(value);
    if (keys.length > 256) throw new SyntaxPluginError("INVALID_PARAMS", "Storage object exceeds 256 properties.");
    for (const key of keys) validateStorageValue(value[key], depth + 1);
    return;
  }
  throw new SyntaxPluginError("INVALID_PARAMS", "Storage values must be strict JSON values.");
}

export function createPluginClient(transport, options = {}) {
  if (!transport || typeof transport.send !== "function" || typeof transport.subscribe !== "function") {
    throw new TypeError("transport must provide send(message) and subscribe(listener).");
  }

  let sequence = 0;
  const requestIdFactory = options.requestIdFactory ?? (() => {
    sequence += 1;
    return "r-" + sequence.toString(36).padStart(6, "0");
  });
  const pending = new Map();
  const grants = new Map();
  const lifecycleListeners = new Set();
  let active = false;
  let disposed = false;

  const reportViolation = (reason) => {
    try { options.onProtocolViolation?.(reason); } catch { /* diagnostics must not break dispatch */ }
  };

  const rejectPending = (predicate, error) => {
    for (const [id, item] of pending) {
      if (!predicate || predicate(item)) {
        pending.delete(id);
        item.reject(error);
      }
    }
  };

  const receive = (message) => {
    if (!isRecord(message) || message.protocol !== PROTOCOL) {
      reportViolation("invalid-envelope");
      return;
    }

    if (message.type === "response") {
      if (typeof message.id !== "string") {
        reportViolation("response-without-id");
        return;
      }
      const item = pending.get(message.id);
      if (!item) {
        reportViolation("unknown-or-late-response");
        return;
      }
      pending.delete(message.id);
      if (message.ok === false) {
        item.reject(safeError(message.error));
      } else if (message.ok === true && validResult(item.method, message.result)) {
        item.resolve(message.result);
      } else {
        item.reject(new SyntaxPluginError("INVALID_MESSAGE", "The host response did not match the requested method."));
        reportViolation("method-result-mismatch");
      }
      return;
    }

    if (message.type !== "event" || typeof message.event !== "string" || !isRecord(message.params)) {
      reportViolation("unknown-message-type");
      return;
    }

    if (message.event === "lifecycle.start") {
      const caps = message.params.grantedCapabilities;
      if (!Array.isArray(caps) || typeof message.params.sessionContext !== "string") {
        reportViolation("invalid-lifecycle-start");
        return;
      }
      grants.clear();
      for (const item of caps) {
        if (isRecord(item) && typeof item.id === "string" && Number.isInteger(item.version)) {
          grants.set(item.id, item.version);
        }
      }
      active = true;
    } else if (message.event === "lifecycle.stop") {
      active = false;
      grants.clear();
      rejectPending(null, new SyntaxPluginError("SESSION_CLOSED", "The plugin session has stopped."));
    } else if (message.event === "lifecycle.permission_changed") {
      const { capabilityId, version, granted } = message.params;
      if (typeof capabilityId === "string" && Number.isInteger(version) && typeof granted === "boolean") {
        if (granted) grants.set(capabilityId, version);
        else {
          grants.delete(capabilityId);
          rejectPending(item => item.capability === capabilityId,
            new SyntaxPluginError("PERMISSION_DENIED", "The required capability was revoked."));
        }
      } else {
        reportViolation("invalid-permission-change");
        return;
      }
    }

    for (const listener of lifecycleListeners) {
      try { listener(message); } catch { reportViolation("lifecycle-listener-error"); }
    }
  };

  let unsubscribe;
  try {
    unsubscribe = transport.subscribe(receive);
  } catch (error) {
    throw new TypeError("transport subscription failed: " + (error instanceof Error ? error.message : "unknown error"));
  }

  const request = (method, params) => {
    if (disposed || !active) return Promise.reject(new SyntaxPluginError("SESSION_CLOSED", "The plugin session is not active."));
    const capability = METHOD_CAPABILITY[method];
    if (!capability) return Promise.reject(new SyntaxPluginError("UNKNOWN_METHOD", "The method is not supported by protocol v1."));
    if (!grants.has(capability)) return Promise.reject(new SyntaxPluginError("PERMISSION_DENIED", "The plugin has not been granted the required capability."));
    if (pending.size >= MAX_PENDING) return Promise.reject(new SyntaxPluginError("RESOURCE_LIMIT", "The maximum number of outstanding requests has been reached."));

    const id = requestIdFactory();
    if (typeof id !== "string" || !ID_PATTERN.test(id) || pending.has(id)) {
      return Promise.reject(new SyntaxPluginError("INVALID_MESSAGE", "The request ID is invalid or already outstanding."));
    }
    const message = { protocol: PROTOCOL, type: "request", id, method, params };

    return new Promise((resolve, reject) => {
      pending.set(id, { resolve, reject, method, capability });
      try {
        Promise.resolve(transport.send(message)).catch(() => {
          const item = pending.get(id);
          if (item) {
            pending.delete(id);
            item.reject(new SyntaxPluginError("HOST_UNAVAILABLE", "The host transport could not send the request."));
          }
        });
      } catch {
        pending.delete(id);
        reject(new SyntaxPluginError("HOST_UNAVAILABLE", "The host transport could not send the request."));
      }
    });
  };

  const client = {
    presentPanel({ title, body, severity = "info" }) {
      if (typeof title !== "string" || title.length < 1 || title.length > 80 ||
          typeof body !== "string" || body.length > 8192 ||
          !["info", "success", "warning", "error"].includes(severity)) {
        return Promise.reject(new SyntaxPluginError("INVALID_PARAMS", "Panel title, body or severity is invalid."));
      }
      return request("ui.panel.present", { title, body, severity, actions: [] });
    },
    getHealthSummary() {
      return request("health.summary.read", {});
    },
    getStorage(key) {
      if (typeof key !== "string" || !/^[a-z0-9][a-z0-9._-]{0,127}$/.test(key)) {
        return Promise.reject(new SyntaxPluginError("INVALID_PARAMS", "Storage key must be 1–128 lowercase ASCII characters."));
      }
      return request("storage.get", { key });
    },
    putStorage(key, value) {
      if (typeof key !== "string" || !/^[a-z0-9][a-z0-9._-]{0,127}$/.test(key)) {
        return Promise.reject(new SyntaxPluginError("INVALID_PARAMS", "Storage key must be 1–128 lowercase ASCII characters."));
      }
      try { validateStorageValue(value); }
      catch (error) { return Promise.reject(error); }
      return request("storage.put", { key, value });
    },
    deleteStorage(key) {
      if (typeof key !== "string" || !/^[a-z0-9][a-z0-9._-]{0,127}$/.test(key)) {
        return Promise.reject(new SyntaxPluginError("INVALID_PARAMS", "Storage key must be 1–128 lowercase ASCII characters."));
      }
      return request("storage.delete", { key });
    },
    presentDiagnosticsReport(detailLevel = "overview") {
      if (!["overview", "detailed"].includes(detailLevel)) {
        return Promise.reject(new SyntaxPluginError("INVALID_PARAMS", "Diagnostics detail level must be overview or detailed."));
      }
      return request("diagnostics.report.present", { detailLevel });
    },
    onLifecycle(listener) {
      if (typeof listener !== "function") throw new TypeError("listener must be a function");
      lifecycleListeners.add(listener);
      return () => lifecycleListeners.delete(listener);
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      active = false;
      grants.clear();
      rejectPending(null, new SyntaxPluginError("SESSION_CLOSED", "The plugin client has been disposed."));
      if (typeof unsubscribe === "function") unsubscribe();
      lifecycleListeners.clear();
    },
    get isActive() { return active && !disposed; },
    get outstandingRequestCount() { return pending.size; }
  };

  return Object.freeze(client);
}
