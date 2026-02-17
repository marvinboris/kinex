export type MovementType = 'pushups' | 'pullups' | 'dips' | 'squats' | 'plank' | 'lunges';

export type SessionType = 'volume' | 'strength' | 'max-test';

export type ExerciseVariant =
  | 'standard'
  | 'slow'
  | 'paused'
  | 'explosive'
  | 'archer'
  | 'one-arm'
  | 'weighted'
  | 'decline'
  | 'incline'
  | 'pistol'
  | 'jumping';

export interface Exercise {
  id: string;
  movement: MovementType;
  variant: ExerciseVariant;
  sets: number;
  reps: number | string; // Peut être un nombre ou "max" pour Test Max
  restSeconds: number;
  tempo?: string; // Ex: "2-0-1-0" pour tempo contrôlé
  notes?: string;
}

export interface WorkoutSession {
  id: string;
  week: number;
  day: number; // Jour de la semaine (0-6)
  date: string; // Date ISO
  type: SessionType;
  exercises: Exercise[];
  estimatedDuration: number; // en minutes
  notes?: string;
}

export interface WorkoutProgram {
  id: string;
  userId: string;
  startDate: string;
  endDate: string;
  durationWeeks: number;
  trainingDaysPerWeek: number[];
  baseline: {
    pushups: number;
    pullups: number;
    dips: number;
    squats: number;
  };
  goals: {
    pushups: number;
    pullups: number;
    dips: number;
    squats: number;
  };
  sessions: WorkoutSession[];
  progressionPlan: {
    movement: MovementType;
    currentMax: number;
    targetMax: number;
    weeklyProgression: number[];
  }[];
}