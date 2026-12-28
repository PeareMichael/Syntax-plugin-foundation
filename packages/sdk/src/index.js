const PROTOCOL = "syntax.plugin/1";
const MAX_PENDING = 16;
const MAX_QUEUED_MESSAGES = 64;
const MAX_LIFECYCLE_LISTENERS = 64;
const MAX_INBOUND_MESSAGE_BYTES = 64 * 1024;
const MAX_INBOUND_MESSAGE_NODES = 2048;
const MAX_INBOUND_MESSAGE_DEPTH = 20;
const ID_PATTERN = /^[A-Za-z0-9._-]{1,64}$/;
const SEMVER_PATTERN = /^(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)$/;
const ERROR_CODES = new Set([
  "INVALID_MESSAGE", "UNSUPPORTED_PROTOCOL", "UNKNOWN_METHOD", "INVALID_PARAMS",
  "PERMISSION_DENIED", "PLUGIN_DISABLED", "SESSION_CLOSED", "REQUEST_TIMEOUT",
  "RESOURCE_LIMIT", "STORAGE_QUOTA_EXCEEDED", "SCHEMA_MISMATCH",
  "HOST_UNAVAILABLE", "INTERNAL_ERROR"
]);
const CAPABILITY_VERSIONS = new Map([
  ["ui.panel.present", 1],
  ["storage.private", 1],
  ["health.summary.read", 1],
  ["diagnostics.report.present", 1]
]);
const CAPABILITIES = new Set(CAPABILITY_VERSIONS.keys());
const METHOD_CAPABILITY = Object.freeze({
  "ui.panel.present": "ui.panel.present",
  "storage.get": "storage.private",
  "storage.put": "storage.private",
  "storage.delete": "storage.private",
  "health.summary.read": "health.summary.read",
  "diagnostics.report.present": "diagnostics.report.present"
});
const LIFECYCLE_EVENTS = new Set([
  "lifecycle.start", "lifecycle.stop", "lifecycle.permission_changed",
  "lifecycle.host_state_changed", "lifecycle.update_pending"
]);
const HEALTH_SUBSYSTEMS = new Set(["browser", "update", "plugin_runtime", "plugin_storage", "network"]);
const HEALTH_STATES = new Set(["ok", "degraded", "unavailable", "unknown"]);

export const SYNTAX_PROTOCOL_VERSION = PROTOCOL;

const SAFE_DIAGNOSTIC_MESSAGES = Object.freeze({
  INVALID_MESSAGE: "The message was invalid.",
  UNSUPPORTED_PROTOCOL: "The protocol version is not supported.",
  UNKNOWN_METHOD: "The requested method is not supported.",
  INVALID_PARAMS: "The request parameters are invalid.",
  PERMISSION_DENIED: "The required capability is not granted.",
  PLUGIN_DISABLED: "The plugin is disabled.",
  SESSION_CLOSED: "The plugin session is closed.",
  REQUEST_TIMEOUT: "The host did not respond before the request deadline.",
  RESOURCE_LIMIT: "The request exceeded a resource limit.",
  STORAGE_QUOTA_EXCEEDED: "The private-storage quota was exceeded.",
  SCHEMA_MISMATCH: "The plugin data schema is incompatible.",
  HOST_UNAVAILABLE: "The host is unavailable.",
  INTERNAL_ERROR: "An internal plugin or host error occurred."
});

export class SyntaxPluginError extends Error {
  constructor(code, message) {
    super(typeof message === "string" && message.length ? message : code);
    this.name = "SyntaxPluginError";
    this.code = ERROR_CODES.has(code) ? code : "INTERNAL_ERROR";
  }
}

export function toSafeDiagnostic(error) {
  try {
    const code = error instanceof SyntaxPluginError && ERROR_CODES.has(error.code)
      ? error.code
      : "INTERNAL_ERROR";
    return Object.freeze({ code, message: SAFE_DIAGNOSTIC_MESSAGES[code] });
  } catch {
    return Object.freeze({
      code: "INTERNAL_ERROR",
      message: SAFE_DIAGNOSTIC_MESSAGES.INTERNAL_ERROR
    });
  }
}

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function exactKeys(value, expected) {
  if (!isRecord(value)) return false;
  const actual = Object.keys(value).sort();
  const wanted = [...expected].sort();
  return actual.length === wanted.length && actual.every((key, index) => key === wanted[index]);
}

function validSemver(value) {
  return typeof value === "string" && SEMVER_PATTERN.test(value);
}

function validUtcTimestamp(value) {
  if (typeof value !== "string") return false;
  const match = /^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.\d+)?Z$/.exec(value);
  if (!match) return false;
  const [, datePart, hour, minute, second] = match;
  const calendarDate = new Date(datePart + "T00:00:00.000Z");
  if (!Number.isFinite(calendarDate.getTime()) || calendarDate.toISOString().slice(0, 10) !== datePart) return false;
  if (Number(hour) > 23 || Number(minute) > 59 || Number(second) > 59) return false;
  return Number.isFinite(Date.parse(value));
}

function safeError(error) {
  if (isRecord(error) && exactKeys(error, ["code", "message"]) &&
      typeof error.message === "string" && error.message.length >= 1 && error.message.length <= 240) {
    if (ERROR_CODES.has(error.code)) return new SyntaxPluginError(error.code, SAFE_DIAGNOSTIC_MESSAGES[error.code]);
    return new SyntaxPluginError("INTERNAL_ERROR", SAFE_DIAGNOSTIC_MESSAGES.INTERNAL_ERROR);
  }
  return new SyntaxPluginError("INVALID_MESSAGE", "The host returned a malformed error response.");
}

function validJsonValue(value, depth = 1) {
  if (depth > 16) return false;
  if (value === null || typeof value === "string" || typeof value === "boolean") return true;
  if (typeof value === "number") return Number.isFinite(value);
  if (Array.isArray(value)) return value.length <= 256 && value.every(item => validJsonValue(item, depth + 1));
  if (isRecord(value)) {
    const prototype = Object.getPrototypeOf(value);
    if (prototype !== Object.prototype && prototype !== null) return false;
    const keys = Object.keys(value);
    if (keys.length > 256) return false;
    return keys.every(key => {
      const descriptor = Object.getOwnPropertyDescriptor(value, key);
      return descriptor && Object.hasOwn(descriptor, "value") && validJsonValue(descriptor.value, depth + 1);
    });
  }
  return false;
}

function utf8ByteLength(value) {
  let bytes = 0;
  for (let index = 0; index < value.length; index += 1) {
    const code = value.charCodeAt(index);
    if (code <= 0x7f) bytes += 1;
    else if (code <= 0x7ff) bytes += 2;
    else if (code >= 0xd800 && code <= 0xdbff &&
             index + 1 < value.length &&
             value.charCodeAt(index + 1) >= 0xdc00 && value.charCodeAt(index + 1) <= 0xdfff) {
      bytes += 4;
      index += 1;
    } else bytes += 3;
  }
  return bytes;
}

function validStorageValue(value) {
  if (!validJsonValue(value)) return false;
  try {
    const serialized = JSON.stringify(value);
    return typeof serialized === "string" && utf8ByteLength(serialized) <= 16 * 1024;
  } catch {
    return false;
  }
}

function validHealthSummary(result) {
  if (!exactKeys(result, ["schemaVersion", "checkedAt", "overallStatus", "subsystems"])) return false;
  if (result.schemaVersion !== 1 || !validUtcTimestamp(result.checkedAt) ||
      !HEALTH_STATES.has(result.overallStatus)) return false;
  if (!Array.isArray(result.subsystems) || result.subsystems.length < 1 || result.subsystems.length > 5) return false;
  const seen = new Set();
  return result.subsystems.every(item => {
    if (!exactKeys(item, ["id", "status"]) || !HEALTH_SUBSYSTEMS.has(item.id) ||
        !HEALTH_STATES.has(item.status) || seen.has(item.id)) return false;
    seen.add(item.id);
    return true;
  });
}

function validResult(method, result) {
  if (!isRecord(result)) return false;
  switch (method) {
    case "ui.panel.present":
      return exactKeys(result, ["panelId", "presentation"]) &&
        typeof result.panelId === "string" && /^[A-Za-z0-9._-]{1,64}$/.test(result.panelId) &&
        result.presentation === "accepted";
    case "storage.get":
      return (exactKeys(result, ["found"]) && result.found === false) ||
        (exactKeys(result, ["found", "value"]) && result.found === true && validStorageValue(result.value));
    case "storage.put":
      return exactKeys(result, ["stored"]) && result.stored === true;
    case "storage.delete":
      return exactKeys(result, ["deleted"]) && typeof result.deleted === "boolean";
    case "health.summary.read":
      return validHealthSummary(result);
    case "diagnostics.report.present":
      return exactKeys(result, ["reportId", "presentation"]) &&
        typeof result.reportId === "string" && ID_PATTERN.test(result.reportId) &&
        result.presentation === "accepted";
    default:
      return false;
  }
}

function validLifecycleEvent(message) {
  if (!exactKeys(message, ["protocol", "type", "event", "params"]) ||
      message.protocol !== PROTOCOL || message.type !== "event" ||
      !LIFECYCLE_EVENTS.has(message.event) || !isRecord(message.params)) return false;

  const params = message.params;
  switch (message.event) {
    case "lifecycle.start": {
      if (!exactKeys(params, ["hostApiVersion", "pluginVersion", "grantedCapabilities", "sessionContext"]) ||
          !validSemver(params.hostApiVersion) || !validSemver(params.pluginVersion) ||
          typeof params.sessionContext !== "string" || params.sessionContext.length < 16 ||
          params.sessionContext.length > 256 || !Array.isArray(params.grantedCapabilities) ||
          params.grantedCapabilities.length > 16) return false;
      const seen = new Set();
      return params.grantedCapabilities.every(item => {
        if (!exactKeys(item, ["id", "version"]) || !CAPABILITIES.has(item.id) ||
            item.version !== CAPABILITY_VERSIONS.get(item.id) || seen.has(item.id)) return false;
        seen.add(item.id);
        return true;
      });
    }
    case "lifecycle.stop":
      return exactKeys(params, ["reason"]) &&
        ["user_disabled", "permission_revoked", "host_shutdown", "update", "uninstall", "runtime_failure", "resource_limit"].includes(params.reason);
    case "lifecycle.permission_changed":
      return exactKeys(params, ["capabilityId", "version", "granted"]) &&
        CAPABILITIES.has(params.capabilityId) && params.version === CAPABILITY_VERSIONS.get(params.capabilityId) &&
        typeof params.granted === "boolean";
    case "lifecycle.host_state_changed":
      return exactKeys(params, ["state"]) && ["ready", "degraded", "offline", "recovering"].includes(params.state);
    case "lifecycle.update_pending":
      return exactKeys(params, ["targetVersion"]) && validSemver(params.targetVersion);
    default:
      return false;
  }
}

function snapshotLifecycleEvent(message) {
  let params;
  switch (message.event) {
    case "lifecycle.start":
      params = {
        hostApiVersion: message.params.hostApiVersion,
        pluginVersion: message.params.pluginVersion,
        grantedCapabilities: Object.freeze(message.params.grantedCapabilities.map(item =>
          Object.freeze({ id: item.id, version: item.version })
        )),
        sessionContext: message.params.sessionContext
      };
      break;
    case "lifecycle.stop":
      params = { reason: message.params.reason };
      break;
    case "lifecycle.permission_changed":
      params = {
        capabilityId: message.params.capabilityId,
        version: message.params.version,
        granted: message.params.granted
      };
      break;
    case "lifecycle.host_state_changed":
      params = { state: message.params.state };
      break;
    case "lifecycle.update_pending":
      params = { targetVersion: message.params.targetVersion };
      break;
    default:
      throw new TypeError("Unsupported lifecycle event.");
  }
  return Object.freeze({
    protocol: PROTOCOL,
    type: "event",
    event: message.event,
    params: Object.freeze(params)
  });
}

function validateStorageValue(value, depth = 1) {
  if (!validJsonValue(value, depth) || !validStorageValue(value)) {
    throw new SyntaxPluginError("INVALID_PARAMS", "Storage value must be strict JSON within the v1 nesting and member limits.");
  }
}

function snapshotInboundMessage(message) {
  let bytes = 0;
  let nodes = 0;
  const ancestors = new WeakSet();
  const addBytes = amount => {
    bytes += amount;
    if (bytes > MAX_INBOUND_MESSAGE_BYTES) throw new RangeError("Inbound message byte limit exceeded.");
  };
  const clone = (value, depth) => {
    nodes += 1;
    if (nodes > MAX_INBOUND_MESSAGE_NODES || depth > MAX_INBOUND_MESSAGE_DEPTH) {
      throw new RangeError("Inbound message structure limit exceeded.");
    }
    if (value === null) { addBytes(4); return null; }
    if (typeof value === "string") {
      if (value.length > MAX_INBOUND_MESSAGE_BYTES) throw new RangeError("Inbound string limit exceeded.");
      addBytes(utf8ByteLength(value) + 2);
      return value;
    }
    if (typeof value === "boolean") { addBytes(value ? 4 : 5); return value; }
    if (typeof value === "number") {
      if (!Number.isFinite(value)) throw new TypeError("Inbound message contains a non-finite number.");
      addBytes(String(value).length);
      return value;
    }
    if (typeof value !== "object") throw new TypeError("Inbound message is not strict JSON.");
    if (ancestors.has(value)) throw new TypeError("Inbound message contains a cycle.");
    ancestors.add(value);
    try {
      if (Array.isArray(value)) {
        if (Object.getPrototypeOf(value) !== Array.prototype) throw new TypeError("Inbound array prototype is invalid.");
        const lengthDescriptor = Object.getOwnPropertyDescriptor(value, "length");
        const length = lengthDescriptor?.value;
        if (!Number.isSafeInteger(length) || length < 0 || length > 256) {
          throw new RangeError("Inbound array length is outside the supported bound.");
        }
        const keys = Reflect.ownKeys(value);
        if (keys.length !== length + 1 || keys.some(key =>
          key !== "length" && (typeof key !== "string" || !/^(0|[1-9][0-9]*)$/.test(key) || Number(key) >= length)
        )) throw new TypeError("Inbound array has unsupported properties.");
        const output = [];
        addBytes(2);
        for (let index = 0; index < length; index += 1) {
          const descriptor = Object.getOwnPropertyDescriptor(value, String(index));
          if (!descriptor || !Object.hasOwn(descriptor, "value")) {
            throw new TypeError("Inbound array contains a hole or accessor.");
          }
          output.push(clone(descriptor.value, depth + 1));
          addBytes(index + 1 < length ? 1 : 1);
        }
        addBytes(1);
        return output;
      }
      const prototype = Object.getPrototypeOf(value);
      if (prototype !== Object.prototype && prototype !== null) {
        throw new TypeError("Inbound object prototype is invalid.");
      }
      const keys = Reflect.ownKeys(value);
      if (keys.length > 256 || keys.some(key => typeof key !== "string")) {
        throw new RangeError("Inbound object member limit exceeded.");
      }
      const output = {};
      addBytes(2);
      for (const key of keys) {
        const descriptor = Object.getOwnPropertyDescriptor(value, key);
        if (!descriptor || !Object.hasOwn(descriptor, "value")) {
          throw new TypeError("Inbound object contains an accessor.");
        }
        if (key.length > MAX_INBOUND_MESSAGE_BYTES) throw new RangeError("Inbound key limit exceeded.");
        addBytes(utf8ByteLength(key) + 3);
        Object.defineProperty(output, key, {
          value: clone(descriptor.value, depth + 1), enumerable: true, writable: true, configurable: true
        });
      }
      addBytes(1);
      return output;
    } finally {
      ancestors.delete(value);
    }
  };
  // Preserve malformed JSON primitives as bounded snapshots so protocol validation
  // can report invalid envelopes in order instead of treating them as clone failures.
  return clone(message, 0);
}

function validResponseEnvelope(message) {
  if (!isRecord(message) || message.protocol !== PROTOCOL || message.type !== "response" ||
      typeof message.id !== "string" || !ID_PATTERN.test(message.id) || typeof message.ok !== "boolean") return false;
  if (message.ok) return exactKeys(message, ["protocol", "type", "id", "ok", "result"]);
  return exactKeys(message, ["protocol", "type", "id", "ok", "error"]);
}

export function createPluginClient(transport, options = {}) {
  let sendTransport;
  let subscribeTransport;
  try {
    sendTransport = transport?.send;
    subscribeTransport = transport?.subscribe;
  } catch {
    throw new TypeError("transport must provide send(message) and subscribe(listener).");
  }
  if (typeof sendTransport !== "function" || typeof subscribeTransport !== "function") {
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
  let ended = false;
  let disposed = false;

  const reportViolation = reason => {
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

  const processMessage = message => {
    let processingId;
    let processingItem;
    try {
    if (!isRecord(message)) {
      reportViolation("invalid-envelope");
      return;
    }
    if (message.protocol !== PROTOCOL) {
      const mismatchedItem = message.type === "response" && typeof message.id === "string"
        ? pending.get(message.id)
        : undefined;
      if (mismatchedItem) {
        pending.delete(message.id);
        mismatchedItem.reject(new SyntaxPluginError(
          "INVALID_MESSAGE",
          "The host response protocol is not supported."
        ));
      }
      reportViolation("invalid-envelope");
      return;
    }

    if (message.type === "response") {
      const item = typeof message.id === "string" ? pending.get(message.id) : undefined;
      if (!validResponseEnvelope(message)) {
        if (item) {
          pending.delete(message.id);
          item.reject(new SyntaxPluginError("INVALID_MESSAGE", "The host response envelope is malformed."));
        }
        reportViolation("malformed-response");
        return;
      }
      if (!item) {
        reportViolation("unknown-or-late-response");
        return;
      }
      processingId = message.id;
      processingItem = item;
      pending.delete(message.id);
      if (message.ok === false) {
        item.reject(safeError(message.error));
      } else if (validResult(item.method, message.result)) {
        item.resolve(message.result);
      } else {
        item.reject(new SyntaxPluginError("INVALID_MESSAGE", "The host response did not match the requested method."));
        reportViolation("method-result-mismatch");
      }
      processingId = undefined;
      processingItem = undefined;
      return;
    }

    if (message.type !== "event" || !validLifecycleEvent(message)) {
      reportViolation("malformed-or-unknown-lifecycle-event");
      return;
    }

    if (message.event === "lifecycle.start") {
      if (active || ended || disposed) {
        reportViolation("unexpected-lifecycle-start");
        return;
      }
      grants.clear();
      for (const item of message.params.grantedCapabilities) grants.set(item.id, item.version);
      active = true;
    } else {
      if (!active || ended || disposed) {
        reportViolation("lifecycle-event-outside-active-session");
        return;
      }
      if (message.event === "lifecycle.stop") {
        active = false;
        ended = true;
        grants.clear();
        rejectPending(null, new SyntaxPluginError("SESSION_CLOSED", "The plugin session has stopped."));
      } else if (message.event === "lifecycle.permission_changed") {
        const { capabilityId, version, granted } = message.params;
        if (granted) grants.set(capabilityId, version);
        else {
          grants.delete(capabilityId);
          rejectPending(item => item.capability === capabilityId,
            new SyntaxPluginError("PERMISSION_DENIED", "The required capability was revoked."));
        }
      }
    }

    const lifecycleSnapshot = snapshotLifecycleEvent(message);
    // Listener registration during delivery takes effect on the next event;
    // removals still take effect immediately for listeners not yet invoked.
    for (const listener of [...lifecycleListeners]) {
      if (!lifecycleListeners.has(listener)) continue;
      try { listener(lifecycleSnapshot); } catch { reportViolation("lifecycle-listener-error"); }
    }
    // Deliver the terminal stop event to the current listeners, then release every
    // retained callback. A stopped client cannot receive another lifecycle event.
    if (message.event === "lifecycle.stop") lifecycleListeners.clear();
    } catch {
      const safeFailure = new SyntaxPluginError("INVALID_MESSAGE", "The host message could not be processed.");
      if (processingItem) {
        pending.delete(processingId);
        processingItem.reject(safeFailure);
      }
      rejectPending(null, safeFailure);
      reportViolation("malformed-host-message");
    }
  };

  // Serialize re-entrant transport delivery. A listener may synchronously cause
  // the host adapter to emit another event; queue it until every listener has
  // observed the current event so callbacks cannot see lifecycle order inverted.
  const incomingMessages = [];
  let processingMessages = false;
  let queueOverflowed = false;
  let unsubscribe;
  const failClosedOnInboundLimit = (violation, message) => {
    if (queueOverflowed) return;
    queueOverflowed = true;
    incomingMessages.length = 0;
    active = false;
    ended = true;
    grants.clear();
    rejectPending(null, new SyntaxPluginError("RESOURCE_LIMIT", message));
    lifecycleListeners.clear();
    reportViolation(violation);
    if (typeof unsubscribe === "function") {
      const cleanup = unsubscribe;
      unsubscribe = undefined;
      try {
        cleanup();
      } catch {
        reportViolation("transport-unsubscribe-error");
      }
    }
  };
  const failClosedOnInvalidInbound = () => {
    if (queueOverflowed) return;
    queueOverflowed = true;
    incomingMessages.length = 0;
    active = false;
    ended = true;
    grants.clear();
    rejectPending(null, new SyntaxPluginError(
      "INVALID_MESSAGE",
      "The inbound host message could not be safely inspected."
    ));
    lifecycleListeners.clear();
    reportViolation("invalid-inbound-message");
    if (typeof unsubscribe === "function") {
      const cleanup = unsubscribe;
      unsubscribe = undefined;
      try {
        cleanup();
      } catch {
        reportViolation("transport-unsubscribe-error");
      }
    }
  };
  const receive = message => {
    if (queueOverflowed) return;
    let snapshot;
    try {
      snapshot = snapshotInboundMessage(message);
    } catch (error) {
      if (error instanceof RangeError) {
        failClosedOnInboundLimit(
          "inbound-message-resource-limit",
          "The inbound host message exceeded the SDK resource limit."
        );
      } else {
        failClosedOnInvalidInbound();
      }
      return;
    }
    if (processingMessages && incomingMessages.length >= MAX_QUEUED_MESSAGES) {
      failClosedOnInboundLimit(
        "inbound-message-queue-overflow",
        "The inbound host message queue exceeded its limit."
      );
      return;
    }
    incomingMessages.push(snapshot);
    if (processingMessages) return;
    processingMessages = true;
    try {
      while (incomingMessages.length > 0) processMessage(incomingMessages.shift());
    } finally {
      processingMessages = false;
    }
  };

  try {
    unsubscribe = subscribeTransport.call(transport, receive);
    // A transport may synchronously re-enter receive() during subscription.
    // If that exhausted the bounded queue before subscribe returned, detach now.
    if (ended && typeof unsubscribe === "function") {
      const cleanup = unsubscribe;
      unsubscribe = undefined;
      try {
        cleanup();
      } catch {
        reportViolation("transport-unsubscribe-error");
      }
    }
  } catch (error) {
    throw new TypeError("transport subscription failed.");
  }

  const request = (method, params) => {
    if (disposed || ended || !active) return Promise.reject(new SyntaxPluginError("SESSION_CLOSED", "The plugin session is not active."));
    const capability = METHOD_CAPABILITY[method];
    if (!capability) return Promise.reject(new SyntaxPluginError("UNKNOWN_METHOD", "The method is not supported by protocol v1."));
    if (!grants.has(capability)) return Promise.reject(new SyntaxPluginError("PERMISSION_DENIED", "The plugin has not been granted the required capability."));
    if (pending.size >= MAX_PENDING) return Promise.reject(new SyntaxPluginError("RESOURCE_LIMIT", "The maximum number of outstanding requests has been reached."));

    let id;
    try {
      id = requestIdFactory();
    } catch {
      return Promise.reject(new SyntaxPluginError("INVALID_MESSAGE", "The request ID could not be generated."));
    }
    if (typeof id !== "string" || !ID_PATTERN.test(id) || pending.has(id)) {
      return Promise.reject(new SyntaxPluginError("INVALID_MESSAGE", "The request ID is invalid or already outstanding."));
    }
    const message = { protocol: PROTOCOL, type: "request", id, method, params };

    return new Promise((resolve, reject) => {
      pending.set(id, { resolve, reject, method, capability });
      try {
        Promise.resolve(sendTransport.call(transport, message)).catch(() => {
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
    presentPanel(input) {
      try {
        if (!isRecord(input)) {
          return Promise.reject(new SyntaxPluginError("INVALID_PARAMS", "Panel input must be an object."));
        }
        const { title, body, severity = "info" } = input;
        if (typeof title !== "string" || title.length < 1 || title.length > 80 ||
            typeof body !== "string" || body.length > 8192 ||
            !["info", "success", "warning", "error"].includes(severity)) {
          return Promise.reject(new SyntaxPluginError("INVALID_PARAMS", "Panel title, body or severity is invalid."));
        }
        return request("ui.panel.present", { title, body, severity, actions: [] });
      } catch {
        return Promise.reject(new SyntaxPluginError("INVALID_PARAMS", "Panel input is invalid."));
      }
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
      // A stopped or disposed client cannot deliver another lifecycle event. Do not retain
      // callbacks registered after that boundary.
      if (disposed || ended) return () => false;
      // Bound plugin-owned callback retention. Re-registering the same function does not
      // consume another slot because lifecycleListeners is a Set.
      if (!lifecycleListeners.has(listener) && lifecycleListeners.size >= MAX_LIFECYCLE_LISTENERS) {
        throw new SyntaxPluginError("RESOURCE_LIMIT", "The maximum number of lifecycle listeners has been reached.");
      }
      lifecycleListeners.add(listener);
      return () => lifecycleListeners.delete(listener);
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      active = false;
      ended = true;
      incomingMessages.length = 0;
      grants.clear();
      rejectPending(null, new SyntaxPluginError("SESSION_CLOSED", "The plugin client has been disposed."));
      if (typeof unsubscribe === "function") {
        const cleanup = unsubscribe;
        unsubscribe = undefined;
        try {
          cleanup();
        } catch {
          reportViolation("transport-unsubscribe-error");
        }
      }
      lifecycleListeners.clear();
    },
    get isActive() { return active && !disposed && !ended; },
    get outstandingRequestCount() { return pending.size; }
  };

  return Object.freeze(client);
}
