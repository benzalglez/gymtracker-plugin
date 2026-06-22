import { describe, expect, it, vi } from "vitest";
import { routineTools } from "../src/tools/routines.js";
import { exerciseTools } from "../src/tools/exercises.js";
import { measurementTools } from "../src/tools/measurements.js";
import { accountTools } from "../src/tools/account.js";

function client() {
  return {
    listRoutines: vi.fn().mockResolvedValue([]),
    addRoutineExercise: vi.fn().mockResolvedValue({ id: "re1" }),
    updateRoutine: vi.fn().mockResolvedValue({ id: "r1" }),
    searchCatalog: vi.fn().mockResolvedValue([]),
    updateExercise: vi.fn().mockResolvedValue({ id: "e1" }),
    updateMeasurement: vi.fn().mockResolvedValue({ id: "m1" }),
    me: vi.fn().mockResolvedValue({ id: "u1" }),
    downloadExport: vi.fn().mockResolvedValue("{}"),
  };
}
const get = (defs: ReturnType<typeof routineTools>, name: string) => defs.find((t) => t.name === name)!;

describe("other tool groups", () => {
  it("gym_add_routine_exercise splits routineId from the body", async () => {
    const c = client();
    await get(routineTools(c as never), "gym_add_routine_exercise").run({ routineId: "r1", position: 1, targetSets: 3 });
    expect(c.addRoutineExercise).toHaveBeenCalledWith("r1", { position: 1, targetSets: 3 });
  });
  it("gym_update_exercise splits id from the patch", async () => {
    const c = client();
    await get(exerciseTools(c as never), "gym_update_exercise").run({ id: "e1", name: "Squat" });
    expect(c.updateExercise).toHaveBeenCalledWith("e1", { name: "Squat" });
  });
  it("gym_search_catalog forwards the query", async () => {
    const c = client();
    await get(exerciseTools(c as never), "gym_search_catalog").run({ q: "bench" });
    expect(c.searchCatalog).toHaveBeenCalledWith("bench");
  });
  it("gym_update_measurement splits id from the patch", async () => {
    const c = client();
    await get(measurementTools(c as never), "gym_update_measurement").run({ id: "m1", bodyWeightKg: 80 });
    expect(c.updateMeasurement).toHaveBeenCalledWith("m1", { bodyWeightKg: 80 });
  });
  it("gym_export forwards the kind", async () => {
    const c = client();
    await get(accountTools(c as never), "gym_export").run({ kind: "json" });
    expect(c.downloadExport).toHaveBeenCalledWith("json");
  });
  it("gym_whoami is a read tool", () => {
    expect(get(accountTools(client() as never), "gym_whoami").kind).toBe("read");
  });
});
