import { MovementType } from '../types/workout';

export interface MotivationMessage {
  text: string;
  type: 'encouragement' | 'progress' | 'challenge' | 'achievement';
}

const movementNames: Record<MovementType, string> = {
  pushups: 'pompes',
  pullups: 'tractions',
  dips: 'dips',
  squats: 'squats',
  plank: 'gainage',
  lunges: 'fentes',
};

const warriorTitles = [
  'guerrier',
  'champion',
  'athlète',
  'guerrier',
  'machine',
  'bête',
];

/**
 * Génère un message de motivation dynamique basé sur la progression
 */
export function generateMotivationMessage(
  movement: MovementType,
  currentMax: number,
  targetMax: number
): MotivationMessage {
  const remaining = targetMax - currentMax;
  const progressPercent = (currentMax / targetMax) * 100;
  const movementName = movementNames[movement];
  const warriorTitle =
    warriorTitles[Math.floor(Math.random() * warriorTitles.length)];

  // Messages selon le niveau de progression
  if (remaining <= 0) {
    return {
      text: `🎉 Objectif atteint ! Tu es un ${warriorTitle} !`,
      type: 'achievement',
    };
  }

  if (progressPercent >= 90) {
    return {
      text: `🔥 Plus que ${remaining} ${movementName} avant ton objectif de ${warriorTitle} !`,
      type: 'achievement',
    };
  }

  if (progressPercent >= 75) {
    return {
      text: `💪 Tu es à ${Math.round(progressPercent)}% de ton objectif ! Continue comme ça !`,
      type: 'progress',
    };
  }

  if (progressPercent >= 50) {
    return {
      text: `⚡ Plus que ${remaining} ${movementName} pour devenir un ${warriorTitle} !`,
      type: 'encouragement',
    };
  }

  if (progressPercent >= 25) {
    return {
      text: `🚀 ${remaining} ${movementName} de plus et tu seras un ${warriorTitle} !`,
      type: 'encouragement',
    };
  }

  return {
    text: `💥 Chaque répétition te rapproche de ton objectif de ${targetMax} ${movementName} !`,
    type: 'challenge',
  };
}

/**
 * Génère un message de motivation pour le mouvement avec le plus de progression restante
 */
export function getPrimaryMotivationMessage(
  currentMax: Partial<Record<MovementType, number>>,
  goals: Partial<Record<MovementType, number>>
): MotivationMessage {
  const movements: MovementType[] = ['pushups', 'pullups', 'dips', 'squats'];
  
  let maxRemaining = 0;
  let primaryMovement: MovementType = 'pushups';

  movements.forEach((movement) => {
    const current = currentMax[movement] || 0;
    const goal = goals[movement] || 0;
    const remaining = goal - current;
    if (remaining > maxRemaining) {
      maxRemaining = remaining;
      primaryMovement = movement;
    }
  });

  return generateMotivationMessage(
    primaryMovement,
    currentMax[primaryMovement] || 0,
    goals[primaryMovement] || 0
  );
}