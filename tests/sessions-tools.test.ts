import { describe, expect, it, vi } from "vitest";
import { sessionTools } from "../src/tools/sessions.js";

function findTool(name: string) {
  const client = {
    listSessions: vi.fn().mockResolvedValue([]),
    getSession: vi.fn().mockResolvedValue({ session: {} }),
    createSession: vi.fn().mockResolvedValue({ id: "s1" }),
    updateSession: vi.fn().mockResolvedValue({ id: "s1" }),
    addSessionSet: vi.fn().mockResolvedValue({ id: "set1" }),
    deleteSession: vi.fn().mockResolvedValue(undefined),
  };
  const tool = sessionTools(client as never).find((t) => t.name === name)!;
  return { tool, client };
}

describe("sessionTools", () => {
  it("gym_list_sessions is a read tool and forwards filters", async () => {
    const { tool, client } = findTool("gym_list_sessions");
    expect(tool.kind).toBe("read");
    await tool.run({ status: "completed", limit: 3 });
    expect(client.listSessions).toHaveBeenCalledWith({ status: "completed", limit: 3 });
  });

  it("gym_update_session splits id from the patch body", async () => {
    const { tool, client } = findTool("gym_update_session");
    expect(tool.kind).toBe("write");
    await tool.run({ id: "s1", notes: "hi", srpe: 7 });
    expect(client.updateSession).toHaveBeenCalledWith("s1", { notes: "hi", srpe: 7 });
  });

  it("gym_add_set splits sessionId from the set body", async () => {
    const { tool, client } = findTool("gym_add_set");
    await tool.run({ sessionId: "s1", sessionExerciseId: "se1", reps: 5, weightKg: 100 });
    expect(client.addSessionSet).toHaveBeenCalledWith("s1", {
      sessionExerciseId: "se1", reps: 5, weightKg: 100,
    });
  });

  it("gym_delete_session is a delete tool", () => {
    const { tool } = findTool("gym_delete_session");
    expect(tool.kind).toBe("delete");
  });
});
