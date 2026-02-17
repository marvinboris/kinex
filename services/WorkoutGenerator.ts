import {
  WorkoutProgram,
  WorkoutSession,
  Exercise,
  SessionType,
  MovementType,
  ExerciseVariant,
} from '../types/workout';
import { Baseline, Goals, TimeSettings } from '../store/onboardingStore';

interface ProgressionParams {
  baseline: Baseline;
  goals: Goals;
  timeSettings: TimeSettings;
  startDate: Date;
}

interface MovementProgression {
  movement: MovementType;
  currentMax: number;
  targetMax: number;
  weeklyTargets: number[];
}

/**
 * Calcule la progression hebdomadaire pour un mouvement
 */
function calculateWeeklyProgression(
  currentMax: number,
  targetMax: number,
  weeks: number
): number[] {
  const progression: number[] = [];
  const totalIncrease = targetMax - currentMax;
  const weeklyIncrease = totalIncrease / weeks;

  // Progression non-linéaire : plus rapide au début, ralentit vers la fin
  for (let week = 1; week <= weeks; week++) {
    // Utilise une courbe logarithmique pour une progression naturelle
    const progressRatio = week / weeks;
    const weeklyTarget =
      currentMax +
      totalIncrease * (1 - Math.pow(1 - progressRatio, 1.5));
    
    progression.push(Math.round(weeklyTarget));
  }

  return progression;
}

/**
 * Détermine le type de séance selon la semaine et le jour
 */
function getSessionType(
  week: number,
  dayIndex: number,
  totalDays: number
): SessionType {
  // Test Max toutes les 2 semaines (semaine 2, 4, 6, etc.)
  if (week % 2 === 0 && dayIndex === 0) {
    return 'max-test';
  }

  // Alternance Volume / Force pour les autres séances
  const sessionIndex = (week - 1) * totalDays + dayIndex;
  return sessionIndex % 2 === 0 ? 'volume' : 'strength';
}

/**
 * Génère les exercices pour une séance de Volume
 */
function generateVolumeExercises(
  movement: MovementType,
  targetReps: number,
  week: number
): Exercise[] {
  const exercises: Exercise[] = [];
  
  // Volume : 4-5 séries à 60-70% du max cible
  const repsPerSet = Math.max(3, Math.floor(targetReps * 0.6));
  const sets = week <= 2 ? 4 : 5;
  const restSeconds = 90;

  exercises.push({
    id: `${movement}-volume-${week}`,
    movement,
    variant: 'standard',
    sets,
    reps: repsPerSet,
    restSeconds,
    notes: `Volume: ${sets} séries de ${repsPerSet} répétitions`,
  });

  // Ajouter un exercice complémentaire de callisthénie
  const complementaryMovement = getComplementaryMovement(movement);
  if (complementaryMovement) {
    exercises.push({
      id: `${complementaryMovement}-volume-${week}`,
      movement: complementaryMovement,
      variant: 'standard',
      sets: 3,
      reps: Math.floor(repsPerSet * 0.8),
      restSeconds: 60,
    });
  }

  return exercises;
}

/**
 * Génère les exercices pour une séance de Force
 */
function generateStrengthExercises(
  movement: MovementType,
  targetReps: number,
  week: number
): Exercise[] {
  const exercises: Exercise[] = [];
  
  // Force : variantes plus difficiles ou tempo lent
  const variant: ExerciseVariant = week <= 4 ? 'slow' : 'paused';
  const repsPerSet = Math.max(2, Math.floor(targetReps * 0.4));
  const sets = 4;
  const restSeconds = 120;
  const tempo = variant === 'slow' ? '3-1-2-0' : '2-2-1-0';

  exercises.push({
    id: `${movement}-strength-${week}`,
    movement,
    variant,
    sets,
    reps: repsPerSet,
    restSeconds,
    tempo,
    notes: `Force: ${sets} séries de ${repsPerSet} répétitions (${variant})`,
  });

  // Exercice complémentaire
  const complementaryMovement = getComplementaryMovement(movement);
  if (complementaryMovement) {
    exercises.push({
      id: `${complementaryMovement}-strength-${week}`,
      movement: complementaryMovement,
      variant: 'standard',
      sets: 3,
      reps: Math.floor(repsPerSet * 0.7),
      restSeconds: 90,
    });
  }

  return exercises;
}

/**
 * Génère les exercices pour une séance de Test Max
 */
function generateMaxTestExercises(
  movement: MovementType,
  targetReps: number
): Exercise[] {
  const exercises: Exercise[] = [];
  
  // Test Max : 1 série à fond
  exercises.push({
    id: `${movement}-max-test`,
    movement,
    variant: 'standard',
    sets: 1,
    reps: 'max',
    restSeconds: 0,
    notes: 'Test Max : Faites le maximum de répétitions possible',
  });

  return exercises;
}

/**
 * Retourne un mouvement complémentaire pour équilibrer le programme
 */
function getComplementaryMovement(
  movement: MovementType
): MovementType | null {
  const complementaryMap: Record<MovementType, MovementType | null> = {
    pushups: 'plank',
    pullups: 'plank',
    dips: 'plank',
    squats: 'lunges',
    plank: 'pushups',
    lunges: 'squats',
  };

  return complementaryMap[movement] || null;
}

/**
 * Génère un programme d'entraînement complet
 */
export function generateWorkoutProgram(
  params: ProgressionParams
): WorkoutProgram {
  const { baseline, goals, timeSettings, startDate } = params;
  
  // Calculer les progressions pour chaque mouvement
  const progressions: MovementProgression[] = [];
  const movements: MovementType[] = ['pushups', 'pullups', 'dips', 'squats'];

  movements.forEach((movement) => {
    const baselineValue = baseline[movement as keyof Baseline] as number;
    const goalValue = goals[movement as keyof Goals] as number;

    if (baselineValue !== null && goalValue !== null && goalValue > baselineValue) {
      progressions.push({
        movement,
        currentMax: baselineValue,
        targetMax: goalValue,
        weeklyTargets: calculateWeeklyProgression(
          baselineValue,
          goalValue,
          timeSettings.duration
        ),
      });
    }
  });

  // Générer les séances
  const sessions: WorkoutSession[] = [];
  const trainingDays = timeSettings.trainingDays.sort();
  const totalDaysPerWeek = trainingDays.length;

  for (let week = 1; week <= timeSettings.duration; week++) {
    trainingDays.forEach((dayOfWeek, dayIndex) => {
      const sessionDate = new Date(startDate);
      sessionDate.setDate(
        startDate.getDate() + (week - 1) * 7 + (dayOfWeek - startDate.getDay())
      );

      const sessionType = getSessionType(week, dayIndex, totalDaysPerWeek);
      const exercises: Exercise[] = [];

      // Pour chaque mouvement avec progression
      // En Test Max, on teste tous les mouvements
      // Sinon, on inclut tous les mouvements mais avec focus alterné
      progressions.forEach((progression) => {
        const weeklyTarget = progression.weeklyTargets[week - 1] || progression.targetMax;

        let sessionExercises: Exercise[] = [];
        switch (sessionType) {
          case 'max-test':
            // Test Max : tester tous les mouvements
            sessionExercises = generateMaxTestExercises(
              progression.movement,
              weeklyTarget
            );
            break;
          case 'volume':
            sessionExercises = generateVolumeExercises(
              progression.movement,
              weeklyTarget,
              week
            );
            break;
          case 'strength':
            sessionExercises = generateStrengthExercises(
              progression.movement,
              weeklyTarget,
              week
            );
            break;
        }

        exercises.push(...sessionExercises);
      });

      // Ajouter du gainage à chaque séance
      exercises.push({
        id: `plank-${week}-${dayIndex}`,
        movement: 'plank',
        variant: 'standard',
        sets: 3,
        reps: week <= 4 ? 30 : 45, // en secondes
        restSeconds: 60,
        notes: 'Gainage : maintenez la position',
      });

      const estimatedDuration = calculateSessionDuration(exercises);

      sessions.push({
        id: `session-${week}-${dayIndex}`,
        week,
        day: dayOfWeek,
        date: sessionDate.toISOString(),
        type: sessionType,
        exercises,
        estimatedDuration,
        notes: getSessionNotes(sessionType, week),
      });
    });
  }

  return {
    id: `program-${Date.now()}`,
    userId: 'user-1', // TODO: Récupérer depuis l'auth
    startDate: startDate.toISOString(),
    endDate: new Date(
      startDate.getTime() + timeSettings.duration * 7 * 24 * 60 * 60 * 1000
    ).toISOString(),
    durationWeeks: timeSettings.duration,
    trainingDaysPerWeek: trainingDays,
    baseline: {
      pushups: baseline.pushups || 0,
      pullups: baseline.pullups || 0,
      dips: baseline.dips || 0,
      squats: baseline.squats || 0,
    },
    goals: {
      pushups: goals.pushups || 0,
      pullups: goals.pullups || 0,
      dips: goals.dips || 0,
      squats: goals.squats || 0,
    },
    sessions,
    progressionPlan: progressions.map((p) => ({
      movement: p.movement,
      currentMax: p.currentMax,
      targetMax: p.targetMax,
      weeklyProgression: p.weeklyTargets,
    })),
  };
}

/**
 * Calcule la durée estimée d'une séance
 */
function calculateSessionDuration(exercises: Exercise[]): number {
  let totalSeconds = 0;
  
  exercises.forEach((exercise) => {
    const sets = exercise.sets;
    const restTime = exercise.restSeconds * (sets - 1);
    const exerciseTime = sets * 30; // ~30 secondes par série
    totalSeconds += exerciseTime + restTime;
  });

  // Ajouter 10 minutes d'échauffement et retour au calme
  return Math.ceil((totalSeconds + 600) / 60);
}

/**
 * Génère des notes pour la séance
 */
function getSessionNotes(type: SessionType, week: number): string {
  switch (type) {
    case 'max-test':
      return `Test Max - Semaine ${week} : Testez votre maximum actuel pour suivre votre progression.`;
    case 'volume':
      return `Séance Volume - Semaine ${week} : Travaillez l'endurance musculaire avec des séries modérées.`;
    case 'strength':
      return `Séance Force - Semaine ${week} : Développez la force avec des variantes plus difficiles.`;
    default:
      return '';
  }
}