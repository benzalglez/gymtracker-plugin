import { z } from "zod";
import type { GymtrackerApiClient } from "../client.js";
import type { ToolDef } from "./types.js";

export function measurementTools(client: GymtrackerApiClient): ToolDef[] {
  return [
    {
      name: "gym_list_measurements", title: "List body measurements",
      description: "List the user's body measurements.", kind: "read", inputSchema: {},
      run: () => client.listMeasurements(),
    },
    {
      name: "gym_create_measurement", title: "Create a body measurement",
      description: "Record a body measurement. measuredAt is an ISO date.", kind: "write",
      inputSchema: {
        measuredAt: z.string(),
        bodyWeightKg: z.number().optional(),
        waistCm: z.number().optional(),
        chestCm: z.number().optional(),
        armCm: z.number().optional(),
        legCm: z.number().optional(),
        notes: z.string().optional(),
      },
      run: (a) => client.createMeasurement(a as never),
    },
    {
      name: "gym_update_measurement", title: "Update a body measurement",
      description: "Update a body measurement by id.", kind: "write",
      inputSchema: {
        id: z.string(),
        measuredAt: z.string().optional(),
        bodyWeightKg: z.number().optional(),
        waistCm: z.number().optional(),
        chestCm: z.number().optional(),
        armCm: z.number().optional(),
        legCm: z.number().optional(),
        notes: z.string().optional(),
      },
      run: ({ id, ...rest }) => client.updateMeasurement(id as string, rest as never),
    },
    {
      name: "gym_delete_measurement", title: "Delete a body measurement",
      description: "Delete a body measurement by id.", kind: "delete",
      inputSchema: { id: z.string() }, run: (a) => client.deleteMeasurement(a.id as string),
    },
  ];
}
