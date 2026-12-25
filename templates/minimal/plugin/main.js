import { createPluginClient } from "@syntax/plugin-sdk";

/**
 * Example plugin behaviour. The host-owned entrypoint/transport adapter is not
 * defined by this draft contract; a host adapter must supply the client.
 */
export async function showWelcome(client) {
  return client.presentPanel({
    title: "Hello from SYNTAX",
    body: "This sample uses the shared plugin SDK.",
    severity: "success"
  });
}
