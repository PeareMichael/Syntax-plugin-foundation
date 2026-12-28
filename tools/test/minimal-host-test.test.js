import test from "node:test";
import assert from "node:assert/strict";
import { runMinimalHostTest } from "../../plugins/minimal-host-test/plugin/main.js";

test("SIMULATED / LOCAL ONLY: minimal host-test plugin makes exactly one bounded panel request", async () => {
  const expected = Object.freeze({ status: "accepted" });
  const calls = [];
  const client = {
    async presentPanel(panel) {
      calls.push({ method: "presentPanel", panel });
      return expected;
    },
    async presentDiagnosticsReport() {
      calls.push({ method: "presentDiagnosticsReport" });
      throw new Error("unexpected capability");
    },
    async getStorage() {
      calls.push({ method: "getStorage" });
      throw new Error("unexpected capability");
    },
    async requestNetwork() {
      calls.push({ method: "requestNetwork" });
      throw new Error("unexpected capability");
    }
  };

  const result = await runMinimalHostTest(client);

  assert.equal(result, expected);
  assert.deepEqual(calls, [{
    method: "presentPanel",
    panel: {
      title: "SYNTAX plugin test",
      body: "The minimal test plugin reached its host-provided SDK client.",
      severity: "success"
    }
  }]);
  assert.equal(calls.length, 1);
  assert.deepEqual(calls.map(call => call.method), ["presentPanel"]);
});
