import { z } from "zod";
import type { GymtrackerApiClient } from "../client.js";
import type { ToolDef } from "./types.js";

export function exerciseTools(client: GymtrackerApiClient): ToolDef[] {
  return [
    {
      name: "gym_list_exercises", title: "List custom exercises",
      description: "List the user's custom exercises.", kind: "read", inputSchema: {},
      run: () => client.listExercises(),
    },
    {
      name: "gym_search_catalog", title: "Search the exercise catalog",
      description: "Search the shared exercise catalog by name. Empty query lists all.",
      kind: "read", inputSchema: { q: z.string().optional() },
      run: (a) => client.searchCatalog((a.q as string | undefined) ?? ""),
    },
    {
      name: "gym_create_exercise", title: "Create a custom exercise",
      description: "Create a custom exercise.", kind: "write",
      inputSchema: {
        name: z.string(),
        primaryMuscle: z.string().optional(),
        equipment: z.string().optional(),
        movementPattern: z.string().optional(),
        notes: z.string().optional(),
      },
      run: (a) => client.createExercise(a as never),
    },
    {
      name: "gym_update_exercise", title: "Update a custom exercise",
      description: "Update a custom exercise by id.", kind: "write",
      inputSchema: {
        id: z.string(),
        name: z.string().optional(),
        primaryMuscle: z.string().optional(),
        equipment: z.string().optional(),
        movementPattern: z.string().optional(),
        notes: z.string().optional(),
      },
      run: ({ id, ...rest }) => client.updateExercise(id as string, rest as never),
    },
    {
      name: "gym_delete_exercise", title: "Delete a custom exercise",
      description: "Delete a custom exercise by id.", kind: "delete",
      inputSchema: { id: z.string() }, run: (a) => client.deleteExercise(a.id as string),
    },
  ];
}
