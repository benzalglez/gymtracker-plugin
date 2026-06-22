import { describe, expect, it } from "vitest";
import { allTools } from "../src/tools/index.js";

const client = {} as never;

describe("allTools", () => {
  it("exposes the full surface with unique names", () => {
    const defs = allTools(client);
    const names = defs.map((d) => d.name);
    expect(new Set(names).size).toBe(names.length); // no duplicates
    expect(names).toContain("gym_whoami");
    expect(names).toContain("gym_list_sessions");
    expect(names).toContain("gym_delete_measurement");
  });

  it("has the expected counts per kind", () => {
    const defs = allTools(client);
    const by = (k: string) => defs.filter((d) => d.kind === k).length;
    expect(by("read")).toBe(10);
    expect(by("write")).toBe(14);
    expect(by("delete")).toBe(6);
    expect(defs.length).toBe(30);
  });

  it("every tool name starts with gym_", () => {
    expect(allTools(client).every((d) => d.name.startsWith("gym_"))).toBe(true);
  });
});
