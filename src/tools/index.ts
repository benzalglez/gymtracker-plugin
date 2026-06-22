import type { GymtrackerApiClient } from "../client.js";
import type { ToolDef } from "./types.js";
import { accountTools } from "./account.js";
import { sessionTools } from "./sessions.js";
import { routineTools } from "./routines.js";
import { exerciseTools } from "./exercises.js";
import { measurementTools } from "./measurements.js";

export { registerTools } from "./registrar.js";
export type { ToolDef } from "./types.js";

export function allTools(client: GymtrackerApiClient): ToolDef[] {
  return [
    ...accountTools(client),
    ...sessionTools(client),
    ...routineTools(client),
    ...exerciseTools(client),
    ...measurementTools(client),
  ];
}
