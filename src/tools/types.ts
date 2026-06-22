import type { ZodRawShape } from "zod";

export type ToolKind = "read" | "write" | "delete";

export interface ToolDef {
  name: string;
  title: string;
  description: string;
  inputSchema: ZodRawShape;
  kind: ToolKind;
  run: (args: Record<string, unknown>) => Promise<unknown>;
}
