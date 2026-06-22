import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { type Mode, modeAllows } from "../config.js";
import type { ToolDef } from "./types.js";

export function registerTools(server: McpServer, defs: ToolDef[], mode: Mode): number {
  let count = 0;
  for (const def of defs) {
    if (!modeAllows(def.kind, mode)) continue;
    server.registerTool(
      def.name,
      { title: def.title, description: def.description, inputSchema: def.inputSchema },
      async (args: Record<string, unknown>) => {
        try {
          const data = await def.run(args ?? {});
          return {
            content: [{
              type: "text" as const,
              text: data === undefined ? "OK" : JSON.stringify(data, null, 2),
            }],
          };
        } catch (err) {
          const e = err as { code?: string; status?: number; message?: string };
          const tag = [e.status, e.code].filter((v) => v !== undefined && v !== "").join(" ");
          return {
            content: [{
              type: "text" as const,
              text: `Error${tag ? ` [${tag}]` : ""}: ${e.message ?? String(err)}`,
            }],
            isError: true,
          };
        }
      },
    );
    count++;
  }
  return count;
}
