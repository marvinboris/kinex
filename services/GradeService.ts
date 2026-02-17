import { MovementType } from '../types/workout';

export type Grade = 'Débutant' | 'Athlète' | 'Maître' | 'Légende';

export interface GradeThreshold {
  min: number;
  max: number;
  grade: Grade;
  color: string;
  icon: string;
}

const GRADE_THRESHOLDS: GradeThreshold[] = [
  {
    min: 0,
    max: 50,
    grade: 'Débutant',
    color: '#999999',
    icon: '🌟',
  },
  {
    min: 51,
    max: 150,
    grade: 'Athlète',
    color: '#7c3aed',
    icon: '💪',
  },
  {
    min: 151,
    max: 300,
    grade: 'Maître',
    color: '#ccff00',
    icon: '🔥',
  },
  {
    min: 301,
    max: Infinity,
    grade: 'Légende',
    color: '#ffd700',
    icon: '👑',
  },
];

/**
 * Calcule le total de répétitions pour tous les mouvements
 */
export function calculateTotalReps(
  maxes: Record<MovementType, number>
): number {
  return (
    maxes.pushups +
    maxes.pullups +
    maxes.dips +
    maxes.squats
  );
}

/**
 * Détermine le grade basé sur le total de répétitions
 */
export function getGrade(totalReps: number): GradeThreshold {
  for (const threshold of GRADE_THRESHOLDS) {
    if (totalReps >= threshold.min && totalReps <= threshold.max) {
      return threshold;
    }
  }
  // Par défaut, retourner le grade le plus élevé
  return GRADE_THRESHOLDS[GRADE_THRESHOLDS.length - 1];
}

/**
 * Calcule la progression vers le prochain grade
 */
export function getNextGradeProgress(
  currentTotal: number
): {
  currentGrade: GradeThreshold;
  nextGrade: GradeThreshold | null;
  progress: number;
  remaining: number;
} {
  const currentGrade = getGrade(currentTotal);
  const currentIndex = GRADE_THRESHOLDS.findIndex(
    (g) => g.grade === currentGrade.grade
  );

  const nextGrade =
    currentIndex < GRADE_THRESHOLDS.length - 1
      ? GRADE_THRESHOLDS[currentIndex + 1]
      : null;

  if (!nextGrade) {
    return {
      currentGrade,
      nextGrade: null,
      progress: 100,
      remaining: 0,
    };
  }

  const progressInCurrentGrade = currentTotal - currentGrade.min;
  const totalNeededForNextGrade = nextGrade.min - currentGrade.min;
  const progress = Math.min(
    100,
    (progressInCurrentGrade / totalNeededForNextGrade) * 100
  );
  const remaining = Math.max(0, nextGrade.min - currentTotal);

  return {
    currentGrade,
    nextGrade,
    progress,
    remaining,
  };
}

/**
 * Génère un message de motivation basé sur le grade
 */
export function getGradeMotivationMessage(
  currentGrade: GradeThreshold,
  remaining: number
): string {
  if (remaining === 0) {
    return `🎉 Tu es ${currentGrade.icon} ${currentGrade.grade} ! Continue comme ça !`;
  }

  const messages: Record<Grade, string> = {
    Débutant: `💪 Plus que ${remaining} répétitions pour devenir Athlète !`,
    Athlète: `🔥 ${remaining} répétitions avant de devenir Maître de la Callisthénie !`,
    Maître: `👑 ${remaining} répétitions pour atteindre le rang de Légende !`,
    Légende: `🌟 Tu es une Légende ! Continue à repousser tes limites !`,
  };

  return messages[currentGrade.grade] || messages.Débutant;
}