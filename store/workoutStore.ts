import { create } from 'zustand';
import { WorkoutProgram, WorkoutSession, Exercise } from '../types/workout';
import { MovementType } from '../types/workout';

export interface CurrentMax {
  pushups: number;
  pullups: number;
  dips: number;
  squats: number;
}

export interface ExerciseCompletion {
  exerciseId: string;
  completedSets: number[];
  failed: boolean;
}

export interface SessionCompletion {
  sessionId: string;
  completed: boolean;
  exercises: ExerciseCompletion[];
  completedAt?: string;
}

interface WorkoutState {
  currentProgram: WorkoutProgram | null;
  currentMax: CurrentMax;
  activeSession: WorkoutSession | null;
  currentExerciseIndex: number;
  currentSetIndex: number;
  sessionCompletions: SessionCompletion[];
  setCurrentProgram: (program: WorkoutProgram) => void;
  setCurrentMax: (max: Partial<CurrentMax>) => void;
  startSession: (session: WorkoutSession) => void;
  completeSet: (repsCompleted: number) => void;
  failExercise: (exerciseId: string) => void;
  completeSession: () => void;
  getNextSession: () => WorkoutSession | null;
  getProgressForMovement: (movement: MovementType) => {
    current: number;
    target: number;
    percentage: number;
    remaining: number;
  };
}

const initialCurrentMax: CurrentMax = {
  pushups: 0,
  pullups: 0,
  dips: 0,
  squats: 0,
};

export const useWorkoutStore = create<WorkoutState>((set, get) => ({
  currentProgram: null,
  currentMax: initialCurrentMax,
  activeSession: null,
  currentExerciseIndex: 0,
  currentSetIndex: 0,
  sessionCompletions: [],

  setCurrentProgram: (program) => {
    // Initialiser currentMax avec le baseline du programme
    set({
      currentProgram: program,
      currentMax: {
        pushups: program.baseline.pushups,
        pullups: program.baseline.pullups,
        dips: program.baseline.dips,
        squats: program.baseline.squats,
      },
    });
  },

  setCurrentMax: (max) =>
    set((state) => ({
      currentMax: { ...state.currentMax, ...max },
    })),

  startSession: (session) =>
    set({
      activeSession: session,
      currentExerciseIndex: 0,
      currentSetIndex: 0,
    }),

  completeSet: (repsCompleted) => {
    const state = get();
    if (!state.activeSession) return;

    const currentExercise = state.activeSession.exercises[state.currentExerciseIndex];
    const nextSetIndex = state.currentSetIndex + 1;

    if (nextSetIndex >= currentExercise.sets) {
      // Passer à l'exercice suivant
      const nextExerciseIndex = state.currentExerciseIndex + 1;
      if (nextExerciseIndex >= state.activeSession.exercises.length) {
        // Session terminée
        get().completeSession();
      } else {
        set({
          currentExerciseIndex: nextExerciseIndex,
          currentSetIndex: 0,
        });
      }
    } else {
      set({ currentSetIndex: nextSetIndex });
    }
  },

  failExercise: (exerciseId) => {
    // Marquer l'exercice comme échoué pour ajustement futur
    const state = get();
    const completion = state.sessionCompletions.find(
      (c) => c.sessionId === state.activeSession?.id
    );

    if (completion) {
      const exerciseCompletion = completion.exercises.find(
        (e) => e.exerciseId === exerciseId
      );
      if (exerciseCompletion) {
        exerciseCompletion.failed = true;
      }
    }
  },

  completeSession: () => {
    const state = get();
    if (!state.activeSession) return;

    const completion: SessionCompletion = {
      sessionId: state.activeSession.id,
      completed: true,
      exercises: [],
      completedAt: new Date().toISOString(),
    };

    set((prev) => ({
      sessionCompletions: [...prev.sessionCompletions, completion],
      activeSession: null,
      currentExerciseIndex: 0,
      currentSetIndex: 0,
    }));
  },

  getNextSession: () => {
    const state = get();
    if (!state.currentProgram) return null;

    const completedSessionIds = new Set(
      state.sessionCompletions.map((c) => c.sessionId)
    );

    return (
      state.currentProgram.sessions.find(
        (s) => !completedSessionIds.has(s.id)
      ) || null
    );
  },

  getProgressForMovement: (movement) => {
    const state = get();
    if (!state.currentProgram) {
      return { current: 0, target: 0, percentage: 0, remaining: 0 };
    }

    const current = state.currentMax[movement];
    const target = state.currentProgram.goals[movement];
    const percentage = target > 0 ? Math.min(100, (current / target) * 100) : 0;
    const remaining = Math.max(0, target - current);

    return { current, target, percentage, remaining };
  },
}));