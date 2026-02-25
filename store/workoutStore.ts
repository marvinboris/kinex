import { observable, Observable } from '@legendapp/state';
import { WorkoutProgram, WorkoutSession, MovementType } from '../types/workout';

export interface CurrentMax {
  pushups: number;
  pullups: number;
  dips: number;
  squats: number;
  plank: number;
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
}

type WorkoutActions = {
  setCurrentProgram: (program: WorkoutProgram) => void;
  setCurrentMax: (max: Partial<CurrentMax>) => void;
  startSession: (session: WorkoutSession) => void;
  completeSet: (repsCompleted: number) => void;
  markExerciseFailure: (exerciseId: string) => void;
  cancelSession: () => void;
  completeSession: () => void;
  getNextSession: () => WorkoutSession | null;
  adjustNextSession: (exerciseId: string) => void;
  getProgressForMovement: (movement: MovementType) => {
    current: number;
    target: number;
    percentage: number;
    remaining: number;
  };
  resetState: () => void;
};

const initialCurrentMax: CurrentMax = {
  pushups: 0,
  pullups: 0,
  dips: 0,
  squats: 0,
  plank: 0,
};

function createState(): WorkoutState {
  return {
    currentProgram: null,
    currentMax: { ...initialCurrentMax },
    activeSession: null,
    currentExerciseIndex: 0,
    currentSetIndex: 0,
    sessionCompletions: [],
  };
}

const state = createState();

const actions: WorkoutActions = {
  setCurrentProgram: (program: WorkoutProgram) => {
    state.currentProgram = program;
    state.currentMax = {
      pushups: program.baseline.pushups,
      pullups: program.baseline.pullups,
      dips: program.baseline.dips,
      squats: program.baseline.squats,
      plank: 0,
    };
  },

  setCurrentMax: (max: Partial<CurrentMax>) => {
    state.currentMax = { ...state.currentMax, ...max };
  },

  startSession: (session: WorkoutSession) => {
    state.activeSession = session;
    state.currentExerciseIndex = 0;
    state.currentSetIndex = 0;
  },

  completeSet: (repsCompleted: number) => {
    const activeSession = state.activeSession;
    if (!activeSession) return;

    const currentExerciseIndex = state.currentExerciseIndex;
    const currentSetIndex = state.currentSetIndex;
    const currentExercise = activeSession.exercises[currentExerciseIndex];
    const nextSetIndex = currentSetIndex + 1;

    if (nextSetIndex >= currentExercise.sets) {
      const nextExerciseIndex = currentExerciseIndex + 1;
      if (nextExerciseIndex >= activeSession.exercises.length) {
        actions.completeSession();
      } else {
        state.currentExerciseIndex = nextExerciseIndex;
        state.currentSetIndex = 0;
      }
    } else {
      state.currentSetIndex = nextSetIndex;
    }
  },

  markExerciseFailure: (exerciseId: string) => {
    const activeSession = state.activeSession;
    if (!activeSession) return;

    const completion = state.sessionCompletions.find(
      (c: SessionCompletion) => c.sessionId === activeSession.id
    );

    if (completion) {
      const exerciseCompletion = completion.exercises.find(
        (e: ExerciseCompletion) => e.exerciseId === exerciseId
      );
      if (exerciseCompletion) {
        exerciseCompletion.failed = true;
      }
    }
  },

  cancelSession: () => {
    state.activeSession = null;
    state.currentExerciseIndex = 0;
    state.currentSetIndex = 0;
  },

  completeSession: () => {
    const activeSession = state.activeSession;
    if (!activeSession) return;

    const completion: SessionCompletion = {
      sessionId: activeSession.id,
      completed: true,
      exercises: [],
      completedAt: new Date().toISOString(),
    };

    state.sessionCompletions = [...state.sessionCompletions, completion];
    state.activeSession = null;
    state.currentExerciseIndex = 0;
    state.currentSetIndex = 0;
  },

  getNextSession: (): WorkoutSession | null => {
    const currentProgram = state.currentProgram;
    if (!currentProgram) return null;

    const completedSessionIds = new Set(
      state.sessionCompletions.map((c: SessionCompletion) => c.sessionId)
    );

    return (
      currentProgram.sessions.find(
        (s: WorkoutSession) => !completedSessionIds.has(s.id)
      ) || null
    );
  },

  adjustNextSession: (exerciseId: string) => {
    const activeSession = state.activeSession;
    if (!activeSession) return;

    const exercise = activeSession.exercises.find((e) => e.id === exerciseId);
    if (!exercise) return;

    const movement = exercise.movement as keyof CurrentMax;
    if (movement in state.currentMax) {
      state.currentMax[movement] = Math.max(0, state.currentMax[movement] - 1);
    }
  },

  getProgressForMovement: (movement: MovementType) => {
    const currentProgram = state.currentProgram;

    if (!currentProgram) {
      return { current: 0, target: 0, percentage: 0, remaining: 0 };
    }

    const maxKey = movement as keyof typeof state.currentMax;
    const current = state.currentMax[maxKey] ?? 0;
    const goals = currentProgram.goals as Record<string, number>;
    const target = goals[movement] ?? 0;
    const percentage = target > 0 ? Math.min(100, (current / target) * 100) : 0;
    const remaining = Math.max(0, target - current);

    return { current, target, percentage, remaining };
  },

  resetState: () => {
    state.currentProgram = null;
    state.currentMax = { ...initialCurrentMax };
    state.activeSession = null;
    state.currentExerciseIndex = 0;
    state.currentSetIndex = 0;
    state.sessionCompletions = [];
  },
};

export const workout$ = observable({ ...state, ...actions }) as Observable<WorkoutState & WorkoutActions>;

export function useWorkoutStore() {
  return {
    get currentProgram() { return workout$.currentProgram; },
    get currentMax() { return workout$.currentMax; },
    get activeSession() { return workout$.activeSession; },
    get currentExerciseIndex() { return workout$.currentExerciseIndex; },
    get currentSetIndex() { return workout$.currentSetIndex; },
    get sessionCompletions() { return workout$.sessionCompletions; },
    setCurrentProgram: workout$.setCurrentProgram,
    setCurrentMax: workout$.setCurrentMax,
    startSession: workout$.startSession,
    completeSet: workout$.completeSet,
    markExerciseFailure: workout$.markExerciseFailure,
    cancelSession: workout$.cancelSession,
    completeSession: workout$.completeSession,
    getNextSession: workout$.getNextSession,
    adjustNextSession: workout$.adjustNextSession,
    getProgressForMovement: workout$.getProgressForMovement,
    resetState: workout$.resetState,
  };
}
