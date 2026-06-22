#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { GymtrackerApiClient } from "./client.js";
import { loadConfig } from "./config.js";
import { allTools, registerTools } from "./tools/index.js";

async function main(): Promise<void> {
  const config = loadConfig();
  const client = new GymtrackerApiClient({ apiUrl: config.apiUrl, token: config.token });
  const server = new McpServer({ name: "gymtracker-plugin", version: "0.1.0" });

  const count = registerTools(server, allTools(client), config.mode);
  console.error(`[gymtracker-plugin] mode=${config.mode}; ${count} tools registered`);

  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("[gymtracker-plugin] connected on stdio");
}

main().catch((err: unknown) => {
  console.error(`[gymtracker-plugin] fatal: ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
});
