export type CurrentUser = {
  id: string;
  email: string;
  authMode: "session" | "token";
  role?: "admin" | "user";
};

export type ApiErrorBody = {
  error?: { code?: string; message?: string };
};

export type Exercise = {
  id: string;
  name: string;
  primaryMuscle: string | null;
  equipment: string | null;
  movementPattern: string | null;
  notes: string | null;
};

export type CatalogItem = {
  id: string;
  name: string;
  primaryMuscle: string;
  equipment: string | null;
  movementPattern: string | null;
  aliases: string[];
};

export type Routine = {
  id: string;
  name: string;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
};

export type RoutineExercise = {
  id: string;
  routineId: string;
  exerciseId: string | null;
  catalogItemId: string | null;
  position: number;
  targetSets: number | null;
  targetReps: string | null;
  targetWeightKg: number | null;
  notes: string | null;
};

export type RoutineDetail = {
  routine: Routine;
  exercises: RoutineExercise[];
};

export type TrainingSession = {
  id: string;
  routineId: string | null;
  title: string | null;
  plannedFor: string;
  status: "planned" | "in_progress" | "completed" | "cancelled";
  startedAt: string | null;
  completedAt: string | null;
  srpe: number | null;
  painLumbar: number | null;
  painAbdomen: number | null;
  painKnee: number | null;
  painElbow: number | null;
  notes: string | null;
};

export type SessionSet = {
  id: string;
  sessionExerciseId: string;
  position: number;
  reps: number;
  weightKg: number;
  rpe: number | null;
  rir: number | null;
  durationSeconds: number | null;
  distanceMeters: number | null;
  isWarmup: boolean;
  perSide: boolean;
  completed: boolean;
  notes: string | null;
  createdAt: string;
};

export type SessionExercise = {
  id: string;
  sessionId: string;
  exerciseId: string | null;
  catalogItemId: string | null;
  substitutedFromCatalogItemId: string | null;
  substitutedFromExerciseId: string | null;
  nameSnapshot: string;
  position: number;
  plannedSets: number | null;
  plannedReps: string | null;
  notes: string | null;
  sets: SessionSet[];
};

export type PreviousSessionExercise = {
  session: TrainingSession;
  exercise: SessionExercise;
  topSet: SessionSet | null;
};

export type SessionDetail = {
  session: TrainingSession;
  exercises: SessionExercise[];
};

export type BodyMeasurement = {
  id: string;
  measuredAt: string;
  bodyWeightKg: number | null;
  waistCm: number | null;
  chestCm: number | null;
  armCm: number | null;
  legCm: number | null;
  notes: string | null;
};
