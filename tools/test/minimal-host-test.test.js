import test from "node:test";
import assert from "node:assert/strict";
import { runMinimalHostTest } from "../../plugins/minimal-host-test/plugin/main.js";

test("minimal host-test plugin presents one bounded success panel through the injected SDK client", async () => {
  const expected = Object.freeze({ status: "accepted" });
  const calls = [];
  const client = {
    async presentPanel(panel) {
      calls.push(panel);
      return expected;
    }
  };

  const result = await runMinimalHostTest(client);

  assert.equal(result, expected);
  assert.deepEqual(calls, [{
    title: "SYNTAX plugin test",
    body: "The minimal test plugin reached its host-provided SDK client.",
    severity: "success"
  }]);
  assert.equal(calls.length, 1);
});
