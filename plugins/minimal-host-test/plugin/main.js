/**
 * Minimal ordinary SYNTAX host-test plugin.
 *
 * The host supplies the SDK client to this exported entry function. This
 * plugin requests only ui.panel.present and performs no storage, networking,
 * diagnostics, background work or privileged host operations.
 */
export async function runMinimalHostTest(client) {
  return client.presentPanel({
    title: "SYNTAX plugin test",
    body: "The minimal test plugin reached its host-provided SDK client.",
    severity: "success"
  });
}
