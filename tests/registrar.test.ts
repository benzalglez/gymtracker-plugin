import { describe, expect, it } from "vitest";
import { registerTools } from "../src/tools/registrar.js";
import type { ToolDef } from "../src/tools/types.js";
import { z } from "zod";

type Registered = { name: string; handler: (args: unknown) => Promise<unknown> };

function fakeServer() {
  const registered: Registered[] = [];
  return {
    registered,
    registerTool(name: string, _cfg: unknown, handler: (a: unknown) => Promise<unknown>) {
      registered.push({ name, handler });
    },
  };
}

const defs: ToolDef[] = [
  { name: "r", title: "r", description: "", inputSchema: {}, kind: "read", run: async () => ({ ok: 1 }) },
  { name: "w", title: "w", description: "", inputSchema: { id: z.string() }, kind: "write", run: async () => undefined },
  { name: "d", title: "d", description: "", inputSchema: {}, kind: "delete",
    run: async () => { throw Object.assign(new Error("boom"), { code: "bad", status: 400 }); } },
];

describe("registerTools", () => {
  it("filters by mode (readonly → only reads)", () => {
    const s = fakeServer();
    const n = registerTools(s as never, defs, "readonly");
    expect(n).toBe(1);
    expect(s.registered.map((r) => r.name)).toEqual(["r"]);
  });

  it("default excludes deletes", () => {
    const s = fakeServer();
    registerTools(s as never, defs, "default");
    expect(s.registered.map((r) => r.name)).toEqual(["r", "w"]);
  });

  it("allow-delete includes everything", () => {
    const s = fakeServer();
    registerTools(s as never, defs, "allow-delete");
    expect(s.registered.map((r) => r.name)).toEqual(["r", "w", "d"]);
  });

  it("wraps success as text content", async () => {
    const s = fakeServer();
    registerTools(s as never, defs, "default");
    const res = (await s.registered[0]!.handler({})) as { content: { type: string; text: string }[] };
    expect(res.content[0]!.text).toContain('"ok": 1');
  });

  it("renders undefined as OK", async () => {
    const s = fakeServer();
    registerTools(s as never, defs, "default");
    const res = (await s.registered[1]!.handler({ id: "x" })) as { content: { text: string }[] };
    expect(res.content[0]!.text).toBe("OK");
  });

  it("wraps thrown errors as isError with code+status tag", async () => {
    const s = fakeServer();
    registerTools(s as never, defs, "allow-delete");
    const res = (await s.registered[2]!.handler({})) as { isError: boolean; content: { text: string }[] };
    expect(res.isError).toBe(true);
    expect(res.content[0]!.text).toMatch(/\[400 bad\].*boom/);
  });
});
