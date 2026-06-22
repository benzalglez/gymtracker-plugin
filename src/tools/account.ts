import { z } from "zod";
import type { GymtrackerApiClient } from "../client.js";
import type { ToolDef } from "./types.js";

export function accountTools(client: GymtrackerApiClient): ToolDef[] {
  return [
    {
      name: "gym_whoami", title: "Current user",
      description: "Return the authenticated user (id, email, role).", kind: "read",
      inputSchema: {}, run: () => client.me(),
    },
    {
      name: "gym_export", title: "Export data",
      description: "Export all data as JSON or a CSV (sessions, body measurements, or routines).",
      kind: "read",
      inputSchema: { kind: z.enum(["json", "sessions-csv", "measurements-csv", "routines-csv"]) },
      run: (a) => client.downloadExport(a.kind as never),
    },
  ];
}
