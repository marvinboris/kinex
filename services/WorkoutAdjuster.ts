import { WorkoutProgram, WorkoutSession, Exercise } from '../types/workout';
import { SessionCompletion } from '../store/workoutStore';

/**
 * Service pour ajuster la difficulté du programme en cas d'échec
 */
export class WorkoutAdjuster {
  /**
   * Ajuste la prochaine séance en fonction des échecs
   */
  static adjustNextSession(
    program: WorkoutProgram,
    nextSession: WorkoutSession,
    failures: SessionCompletion[]
  ): WorkoutSession {
    const adjustedSession = { ...nextSession };
    const adjustedExercises = [...adjustedSession.exercises];

    // Analyser les échecs récents
    const recentFailures = this.analyzeFailures(failures);

    adjustedExercises.forEach((exercise, index) => {
      const failureCount = recentFailures[exercise.movement] || 0;

      if (failureCount > 0) {
        // Réduire la difficulté
        adjustedExercises[index] = this.reduceDifficulty(exercise);
      } else {
        // Maintenir ou légèrement augmenter si tout va bien
        adjustedExercises[index] = this.maintainOrIncrease(exercise);
      }
    });

    adjustedSession.exercises = adjustedExercises;
    return adjustedSession;
  }

  /**
   * Analyse les échecs par mouvement
   */
  private static analyzeFailures(
    failures: SessionCompletion[]
  ): Record<string, number> {
    const failureCount: Record<string, number> = {};

    failures.forEach((completion) => {
      completion.exercises.forEach((exerciseCompletion) => {
        if (exerciseCompletion.failed) {
          // Trouver le mouvement de l'exercice
          // Note: On devrait avoir l'exerciseId dans les failures
          // Pour simplifier, on compte les échecs globaux
        }
      });
    });

    return failureCount;
  }

  /**
   * Réduit la difficulté d'un exercice
   */
  private static reduceDifficulty(exercise: Exercise): Exercise {
    const adjusted = { ...exercise };

    // Réduire les répétitions de 20%
    if (typeof adjusted.reps === 'number') {
      adjusted.reps = Math.max(1, Math.floor(adjusted.reps * 0.8));
    }

    // Réduire le nombre de séries si trop difficile
    if (adjusted.sets > 3) {
      adjusted.sets = adjusted.sets - 1;
    }

    // Augmenter le temps de repos
    adjusted.restSeconds = Math.floor(adjusted.restSeconds * 1.2);

    // Simplifier la variante si nécessaire
    if (adjusted.variant !== 'standard' && adjusted.variant !== 'incline') {
      adjusted.variant = 'standard';
      adjusted.tempo = undefined;
    }

    return adjusted;
  }

  /**
   * Maintient ou augmente légèrement la difficulté
   */
  private static maintainOrIncrease(exercise: Exercise): Exercise {
    const adjusted = { ...exercise };

    // Légère augmentation si tout va bien (5%)
    if (typeof adjusted.reps === 'number' && adjusted.reps < 50) {
      adjusted.reps = Math.floor(adjusted.reps * 1.05);
    }

    return adjusted;
  }

  /**
   * Ajuste un exercice spécifique après un échec
   */
  static adjustExerciseAfterFailure(
    exercise: Exercise,
    completedReps: number
  ): Exercise {
    const adjusted = { ...exercise };
    const targetReps =
      typeof exercise.reps === 'number' ? exercise.reps : 0;

    // Si l'utilisateur a fait moins de 80% des reps, réduire la difficulté
    if (completedReps < targetReps * 0.8) {
      adjusted.reps = Math.max(1, Math.floor(targetReps * 0.7));
      adjusted.restSeconds = Math.floor(adjusted.restSeconds * 1.3);
    } else if (completedReps < targetReps) {
      // Si entre 80-100%, réduire légèrement
      adjusted.reps = completedReps;
      adjusted.restSeconds = Math.floor(adjusted.restSeconds * 1.1);
    }

    return adjusted;
  }
}