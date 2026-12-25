let runSequence = 0;

function safeStatus(error) {
  if (error && error.code === "PERMISSION_DENIED") return "denied";
  if (error && error.code === "SESSION_CLOSED") return "session_closed";
  return "failed";
}

/**
 * Generic local SDK example. The caller supplies a client from a test adapter.
 * This is not a SYNTAX host entrypoint and is not a canonical reference plugin.
 */
export async function runFoundationDemo(client) {
  const result = {
    health: "not_run",
    healthStatus: "unknown",
    storage: "not_run",
    cleanup: "not_needed",
    panel: "not_run"
  };

  try {
    const health = await client.getHealthSummary();
    result.health = "passed";
    result.healthStatus = health.overallStatus;
  } catch (error) {
    result.health = safeStatus(error);
  }

  let storageKey = "";
  let stored = false;
  try {
    let available = false;
    for (let attempt = 0; attempt < 3; attempt += 1) {
      runSequence += 1;
      storageKey = "foundation-demo.run." + Date.now().toString(36) + "." + runSequence.toString(36);
      const existing = await client.getStorage(storageKey);
      if (!existing.found) {
        available = true;
        break;
      }
    }
    if (!available) {
      result.storage = "collision";
    } else {
      const marker = { schemaVersion: 1, runId: storageKey };
      await client.putStorage(storageKey, marker);
      stored = true;
      const readBack = await client.getStorage(storageKey);
      result.storage = readBack.found && JSON.stringify(readBack.value) === JSON.stringify(marker)
        ? "passed"
        : "mismatch";
    }
  } catch (error) {
    result.storage = safeStatus(error);
  } finally {
    if (stored) {
      try {
        const deletion = await client.deleteStorage(storageKey);
        result.cleanup = deletion.deleted ? "passed" : "failed";
      } catch (error) {
        result.cleanup = safeStatus(error);
      }
    }
  }

  const body = [
    "Health summary: " + result.health + " (" + result.healthStatus + ")",
    "Private storage round trip: " + result.storage,
    "Temporary record cleanup: " + result.cleanup
  ].join("\n");

  try {
    await client.presentPanel({
      title: "SYNTAX foundation demo",
      body,
      severity: result.health === "passed" && result.storage === "passed" && result.cleanup === "passed"
        ? "success"
        : "warning"
    });
    result.panel = "accepted";
  } catch (error) {
    result.panel = safeStatus(error);
  }

  return Object.freeze(result);
}
