import type {
  ApiErrorBody,
  BodyMeasurement,
  CatalogItem,
  CurrentUser,
  Exercise,
  PreviousSessionExercise,
  Routine,
  RoutineDetail,
  RoutineExercise,
  SessionDetail,
  SessionExercise,
  SessionSet,
  TrainingSession,
} from "./types.js";
import { ApiRequestError, NetworkCliError } from "./errors.js";

type ApiClientOptions = {
  apiUrl: string;
  token?: string;
};

type ApiRequestOptions = Omit<RequestInit, "body"> & {
  json?: unknown;
  body?: BodyInit | null;
};

type SessionFilters = {
  from?: string;
  to?: string;
  status?: TrainingSession["status"];
  limit?: number;
};

type CreateSessionInput = {
  plannedFor: string;
  title?: string;
  routineId?: string;
};

type UpdateSessionInput = Partial<
  Pick<
    TrainingSession,
    "plannedFor" | "title" | "status" | "notes" | "srpe" | "painLumbar" | "painAbdomen" | "painKnee" | "painElbow"
  >
> & {
  routineId?: string | null;
  startedAt?: string | null;
  completedAt?: string | null;
};

type CreateRoutineInput = {
  name: string;
  notes?: string;
};

type UpdateRoutineInput = Partial<CreateRoutineInput>;

type AddRoutineExerciseInput = {
  exerciseId?: string;
  catalogItemId?: string;
  position: number;
  targetSets?: number;
  targetReps?: string;
  targetWeightKg?: number;
  notes?: string;
};

type CreateExerciseInput = {
  name: string;
  primaryMuscle?: string;
  equipment?: string;
  movementPattern?: string;
  notes?: string;
};

type UpdateExerciseInput = Partial<CreateExerciseInput>;

type CreateMeasurementInput = {
  measuredAt: string;
  bodyWeightKg?: number;
  waistCm?: number;
  chestCm?: number;
  armCm?: number;
  legCm?: number;
  notes?: string;
};

type UpdateMeasurementInput = Partial<Omit<BodyMeasurement, "id">>;

type AddSessionExerciseInput = {
  exerciseId?: string;
  catalogItemId?: string;
  substitutedFromCatalogItemId?: string;
  substitutedFromExerciseId?: string;
  nameSnapshot: string;
  position: number;
  plannedSets?: number;
  plannedReps?: string;
  notes?: string;
};

type AddSessionSetInput = {
  sessionExerciseId: string;
  reps: number;
  weightKg: number;
  rpe?: number;
  rir?: number;
  durationSeconds?: number;
  distanceMeters?: number;
  isWarmup?: boolean;
  perSide?: boolean;
  notes?: string;
  completed?: boolean;
};

type UpdateSessionSetInput = Partial<Omit<AddSessionSetInput, "sessionExerciseId">>;

type ExportKind = "json" | "sessions-csv" | "measurements-csv" | "routines-csv";

const exportRoutes: Record<ExportKind, string> = {
  json: "/api/export/json",
  "sessions-csv": "/api/export/sessions.csv",
  "measurements-csv": "/api/export/body-measurements.csv",
  "routines-csv": "/api/export/routines.csv",
};

function buildQuery(params: Record<string, string | number | undefined>) {
  const search = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined) search.set(key, String(value));
  }

  return search.size ? `?${search.toString()}` : "";
}

async function readError(response: Response): Promise<ApiErrorBody> {
  try {
    return (await response.json()) as ApiErrorBody;
  } catch {
    return {};
  }
}

export class GymtrackerApiClient {
  private readonly apiUrl: string;
  private readonly token?: string;

  constructor(options: ApiClientOptions) {
    this.apiUrl = options.apiUrl.replace(/\/+$/, "");
    this.token = options.token;
  }

  async request<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
    const response = await this.fetchResponse(path, options);

    if (response.status === 204) {
      return undefined as T;
    }

    const contentType = response.headers.get("Content-Type") ?? "";
    if (contentType.includes("application/json")) {
      return (await response.json()) as T;
    }

    return (await response.text()) as T;
  }

  private async fetchResponse(path: string, options: ApiRequestOptions = {}): Promise<Response> {
    const url = `${this.apiUrl}${path}`;
    const headers = new Headers(options.headers);
    const init: RequestInit = {
      ...options,
      headers,
    };

    if (this.token) {
      headers.set("Authorization", `Bearer ${this.token}`);
    }

    if ("json" in options) {
      headers.set("Content-Type", "application/json");
      init.body = JSON.stringify(options.json);
    }

    let response: Response;
    try {
      response = await fetch(url, init);
    } catch (error) {
      throw new NetworkCliError(this.apiUrl, error);
    }

    if (!response.ok) {
      const body = await readError(response);
      throw new ApiRequestError(
        body.error?.message ?? `Request failed with status ${response.status}`,
        response.status,
        body.error?.code ?? "request_failed",
      );
    }

    return response;
  }

  async health() {
    return this.request<{ ok: boolean; service: string }>("/api/health");
  }

  async me() {
    const data = await this.request<{ user: CurrentUser }>("/api/me");
    return data.user;
  }

  async listSessions(filters: SessionFilters = {}) {
    const data = await this.request<{ sessions: SessionDetail[] }>(`/api/sessions/details${buildQuery(filters)}`);
    return data.sessions;
  }

  async getSession(id: string) {
    return this.request<SessionDetail>(`/api/sessions/${id}`);
  }

  async createSession(input: CreateSessionInput) {
    const data = await this.request<{ session: TrainingSession }>("/api/sessions", {
      method: "POST",
      json: input,
    });
    return data.session;
  }

  async updateSession(id: string, input: UpdateSessionInput) {
    const data = await this.request<{ session: TrainingSession }>(`/api/sessions/${id}`, {
      method: "PATCH",
      json: input,
    });
    return data.session;
  }

  async startSession(id: string) {
    const data = await this.request<{ session: TrainingSession }>(`/api/sessions/${id}/start`, {
      method: "POST",
    });
    return data.session;
  }

  async completeSession(id: string) {
    const data = await this.request<{ session: TrainingSession }>(`/api/sessions/${id}/complete`, {
      method: "POST",
    });
    return data.session;
  }

  async addSessionExercise(sessionId: string, input: AddSessionExerciseInput) {
    const data = await this.request<{ sessionExercise: SessionExercise }>(`/api/sessions/${sessionId}/exercises`, {
      method: "POST",
      json: input,
    });
    return data.sessionExercise;
  }

  async addSessionSet(sessionId: string, input: AddSessionSetInput) {
    const data = await this.request<{ set: SessionSet }>(`/api/sessions/${sessionId}/sets`, {
      method: "POST",
      json: input,
    });
    return data.set;
  }

  async updateSessionSet(setId: string, input: UpdateSessionSetInput) {
    const data = await this.request<{ set: SessionSet }>(`/api/sets/${setId}`, {
      method: "PATCH",
      json: input,
    });
    return data.set;
  }

  async deleteSession(id: string) {
    return this.request<void>(`/api/sessions/${id}`, { method: "DELETE" });
  }

  async deleteSessionExercise(sessionId: string, sessionExerciseId: string) {
    return this.request<void>(`/api/sessions/${sessionId}/exercises/${sessionExerciseId}`, { method: "DELETE" });
  }

  async deleteSessionSet(setId: string) {
    return this.request<void>(`/api/sets/${setId}`, { method: "DELETE" });
  }

  async previousExercise(target: { catalogItemId?: string; exerciseId?: string }) {
    const data = await this.request<{ previous: PreviousSessionExercise | null }>(
      `/api/sessions/previous${buildQuery({ catalogItemId: target.catalogItemId, exerciseId: target.exerciseId })}`,
    );
    return data.previous;
  }

  async listRoutines() {
    const data = await this.request<{ routines: Routine[] }>("/api/routines");
    return data.routines;
  }

  async getRoutine(id: string) {
    return this.request<RoutineDetail>(`/api/routines/${id}`);
  }

  async createRoutine(input: CreateRoutineInput) {
    const data = await this.request<{ routine: Routine }>("/api/routines", {
      method: "POST",
      json: input,
    });
    return data.routine;
  }

  async updateRoutine(id: string, input: UpdateRoutineInput) {
    const data = await this.request<{ routine: Routine }>(`/api/routines/${id}`, {
      method: "PATCH",
      json: input,
    });
    return data.routine;
  }

  async deleteRoutine(id: string) {
    return this.request<void>(`/api/routines/${id}`, {
      method: "DELETE",
    });
  }

  async addRoutineExercise(routineId: string, input: AddRoutineExerciseInput) {
    const data = await this.request<{ routineExercise: RoutineExercise }>(`/api/routines/${routineId}/exercises`, {
      method: "POST",
      json: input,
    });
    return data.routineExercise;
  }

  async listExercises() {
    const data = await this.request<{ exercises: Exercise[] }>("/api/exercises");
    return data.exercises;
  }

  async createExercise(input: CreateExerciseInput) {
    const data = await this.request<{ exercise: Exercise }>("/api/exercises", {
      method: "POST",
      json: { ...input, secondaryMuscles: [] },
    });
    return data.exercise;
  }

  async updateExercise(id: string, input: UpdateExerciseInput) {
    const data = await this.request<{ exercise: Exercise }>(`/api/exercises/${id}`, {
      method: "PATCH",
      json: input,
    });
    return data.exercise;
  }

  async deleteExercise(id: string) {
    return this.request<void>(`/api/exercises/${id}`, {
      method: "DELETE",
    });
  }

  async searchCatalog(query = "") {
    const suffix = buildQuery({ q: query.trim() || undefined });
    const data = await this.request<{ items: CatalogItem[] }>(`/api/exercises/catalog/search${suffix}`);
    return data.items;
  }

  async listMeasurements() {
    const data = await this.request<{ measurements: BodyMeasurement[] }>("/api/body-measurements");
    return data.measurements;
  }

  async createMeasurement(input: CreateMeasurementInput) {
    const data = await this.request<{ measurement: BodyMeasurement }>("/api/body-measurements", {
      method: "POST",
      json: input,
    });
    return data.measurement;
  }

  async updateMeasurement(id: string, input: UpdateMeasurementInput) {
    const data = await this.request<{ measurement: BodyMeasurement }>(`/api/body-measurements/${id}`, {
      method: "PATCH",
      json: input,
    });
    return data.measurement;
  }

  async deleteMeasurement(id: string) {
    return this.request<void>(`/api/body-measurements/${id}`, {
      method: "DELETE",
    });
  }

  async downloadExport(kind: ExportKind) {
    const response = await this.fetchResponse(exportRoutes[kind]);
    return response.text();
  }
}

export type {
  AddRoutineExerciseInput,
  AddSessionExerciseInput,
  AddSessionSetInput,
  ApiClientOptions,
  ApiRequestOptions,
  CreateExerciseInput,
  CreateMeasurementInput,
  CreateRoutineInput,
  CreateSessionInput,
  ExportKind,
  SessionFilters,
  UpdateExerciseInput,
  UpdateMeasurementInput,
  UpdateRoutineInput,
  UpdateSessionInput,
  UpdateSessionSetInput,
};
