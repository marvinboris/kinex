import { create } from 'zustand';
import { WorkoutProgram, WorkoutSession, Exercise } from '../types/workout';
import { MovementType } from '../types/workout';

interface SessionProgress {
  exerciseId: string;
  completedSets: number;
  repsCompleted: number[]; // Reps complétées pour chaque série
  failed: boolean;
}

interface ActiveSession {
  session: WorkoutSession;
  currentExerciseIndex: number;
  currentSetIndex: number;
  progress: SessionProgress[];
  startTime: Date | null;
  isCompleted: boolean;
}

interface CurrentMax {
  pushups: number;
  pullups: number;
  dips: number;
  squats: number;
  plank: number;
  lunges: number;
}

interface WorkoutState {
  activeProgram: WorkoutProgram | null;
  currentMax: CurrentMax;
  activeSession: ActiveSession | null;
  completedSessions: string[]; // IDs des séances complétées
  
  setActiveProgram: (program: WorkoutProgram) => void;
  setCurrentMax: (movement: MovementType, max: number) => void;
  startSession: (session: WorkoutSession) => void;
  completeSet: (exerciseId: string, repsCompleted: number) => void;
  markExerciseFailure: (exerciseId: string) => void;
  completeSession: () => void;
  cancelSession: () => void;
  getNextSession: () => WorkoutSession | null;
  adjustNextSession: (failedExerciseId: string) => void;
}

const initialCurrentMax: CurrentMax = {
  pushups: 0,
  pullups: 0,
  dips: 0,
  squats: 0,
  plank: 0,
  lunges: 0,
};

export const useWorkoutStore = create<WorkoutState>((set, get) => ({
  activeProgram: null,
  currentMax: initialCurrentMax,
  activeSession: null,
  completedSessions: [],

  setActiveProgram: (program) => {
    // Initialiser les max actuels avec le baseline
    set({
      activeProgram: program,
      currentMax: {
        pushups: program.baseline.pushups,
        pullups: program.baseline.pullups,
        dips: program.baseline.dips,
        squats: program.baseline.squats,
        plank: 0,
        lunges: 0,
      },
    });
  },

  setCurrentMax: (movement, max) =>
    set((state) => ({
      currentMax: { ...state.currentMax, [movement]: max },
    })),

  startSession: (session) => {
    const progress: SessionProgress[] = session.exercises.map((exercise) => ({
      exerciseId: exercise.id,
      completedSets: 0,
      repsCompleted: [],
      failed: false,
    }));

    set({
      activeSession: {
        session,
        currentExerciseIndex: 0,
        currentSetIndex: 0,
        progress,
        startTime: new Date(),
        isCompleted: false,
      },
    });
  },

  completeSet: (exerciseId, repsCompleted) => {
    const state = get();
    if (!state.activeSession) return;

    const updatedProgress = state.activeSession.progress.map((p) => {
      if (p.exerciseId === exerciseId) {
        return {
          ...p,
          completedSets: p.completedSets + 1,
          repsCompleted: [...p.repsCompleted, repsCompleted],
        };
      }
      return p;
    });

    const currentExercise = state.activeSession.session.exercises[
      state.activeSession.currentExerciseIndex
    ];
    const exerciseProgress = updatedProgress.find(
      (p) => p.exerciseId === currentExercise.id
    );

    let newSetIndex = state.activeSession.currentSetIndex + 1;
    let newExerciseIndex = state.activeSession.currentExerciseIndex;

    // Passer à l'exercice suivant si toutes les séries sont complétées
    if (exerciseProgress && exerciseProgress.completedSets >= currentExercise.sets) {
      newSetIndex = 0;
      newExerciseIndex = state.activeSession.currentExerciseIndex + 1;
    }

    set({
      activeSession: {
        ...state.activeSession,
        currentExerciseIndex: newExerciseIndex,
        currentSetIndex: newSetIndex,
        progress: updatedProgress,
      },
    });
  },

  markExerciseFailure: (exerciseId) => {
    const state = get();
    if (!state.activeSession) return;

    const updatedProgress = state.activeSession.progress.map((p) => {
      if (p.exerciseId === exerciseId) {
        return { ...p, failed: true };
      }
      return p;
    });

    set({
      activeSession: {
        ...state.activeSession,
        progress: updatedProgress,
      },
    });
  },

  completeSession: () => {
    const state = get();
    if (!state.activeSession) return;

    const sessionId = state.activeSession.session.id;
    
    // Mettre à jour les max si c'est un test max
    if (state.activeSession.session.type === 'max-test') {
      state.activeSession.session.exercises.forEach((exercise) => {
        if (exercise.reps === 'max') {
          const progress = state.activeSession!.progress.find(
            (p) => p.exerciseId === exercise.id
          );
          if (progress && progress.repsCompleted.length > 0) {
            const maxReps = Math.max(...progress.repsCompleted);
            get().setCurrentMax(exercise.movement, maxReps);
          }
        }
      });
    } else {
      // Pour les séances normales, mettre à jour les max basés sur les meilleures performances
      state.activeSession.session.exercises.forEach((exercise) => {
        if (exercise.reps !== 'max') {
          const progress = state.activeSession!.progress.find(
            (p) => p.exerciseId === exercise.id
          );
          if (progress && progress.repsCompleted.length > 0) {
            const maxRepsInSession = Math.max(...progress.repsCompleted);
            const currentMax = state.currentMax[exercise.movement];
            // Mettre à jour si on a fait mieux que le max actuel
            if (maxRepsInSession > currentMax) {
              get().setCurrentMax(exercise.movement, maxRepsInSession);
            }
          }
        }
      });
    }

    set({
      completedSessions: [...state.completedSessions, sessionId],
      activeSession: null,
    });
  },

  cancelSession: () => {
    set({ activeSession: null });
  },

  getNextSession: () => {
    const state = get();
    if (!state.activeProgram) return null;

    const nextSession = state.activeProgram.sessions.find(
      (session) => !state.completedSessions.includes(session.id)
    );

    return nextSession || null;
  },

  adjustNextSession: (failedExerciseId) => {
    const state = get();
    if (!state.activeProgram || !state.activeSession) return;

    // Trouver l'exercice qui a échoué
    const failedExercise = state.activeSession.session.exercises.find(
      (e) => e.id === failedExerciseId
    );

    if (!failedExercise) return;

    // Réduire la difficulté pour les prochaines séances de ce mouvement
    // On réduit le max actuel de 10% pour ajuster la progression
    const currentMaxForMovement = state.currentMax[failedExercise.movement];
    if (currentMaxForMovement > 0) {
      const adjustedMax = Math.max(1, Math.floor(currentMaxForMovement * 0.9));
      get().setCurrentMax(failedExercise.movement, adjustedMax);
    }

    console.log(
      `Ajustement automatique: ${failedExercise.movement} réduit à ${state.currentMax[failedExercise.movement]} reps`
    );
  },
}));