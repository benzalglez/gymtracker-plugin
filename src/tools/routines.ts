import { z } from "zod";
import type { GymtrackerApiClient } from "../client.js";
import type { ToolDef } from "./types.js";

export function routineTools(client: GymtrackerApiClient): ToolDef[] {
  return [
    {
      name: "gym_list_routines", title: "List routines",
      description: "List the user's routines.", kind: "read", inputSchema: {},
      run: () => client.listRoutines(),
    },
    {
      name: "gym_get_routine", title: "Get a routine",
      description: "Get a routine with its exercises, by id.", kind: "read",
      inputSchema: { id: z.string() }, run: (a) => client.getRoutine(a.id as string),
    },
    {
      name: "gym_create_routine", title: "Create a routine",
      description: "Create a routine.", kind: "write",
      inputSchema: { name: z.string(), notes: z.string().optional() },
      run: (a) => client.createRoutine(a as never),
    },
    {
      name: "gym_update_routine", title: "Update a routine",
      description: "Update a routine's name or notes.", kind: "write",
      inputSchema: { id: z.string(), name: z.string().optional(), notes: z.string().optional() },
      run: ({ id, ...rest }) => client.updateRoutine(id as string, rest as never),
    },
    {
      name: "gym_add_routine_exercise", title: "Add an exercise to a routine",
      description: "Append an exercise to a routine. Provide position and a catalogItemId or exerciseId.",
      kind: "write",
      inputSchema: {
        routineId: z.string(),
        position: z.number().int(),
        exerciseId: z.string().optional(),
        catalogItemId: z.string().optional(),
        targetSets: z.number().int().optional(),
        targetReps: z.string().optional(),
        targetWeightKg: z.number().optional(),
        notes: z.string().optional(),
      },
      run: ({ routineId, ...rest }) => client.addRoutineExercise(routineId as string, rest as never),
    },
    {
      name: "gym_delete_routine", title: "Delete a routine",
      description: "Delete a routine.", kind: "delete",
      inputSchema: { id: z.string() }, run: (a) => client.deleteRoutine(a.id as string),
    },
  ];
}
