import { generateWorkoutProgram } from './WorkoutGenerator';
import { Baseline, Goals, TimeSettings } from '../store/onboardingStore';
import { WorkoutProgram } from '../types/workout';

/**
 * Mock Service pour générer des programmes d'entraînement de test
 */
export class MockWorkoutGenerator {
  /**
   * Génère un programme mock avec des données de test
   */
  static generateMockProgram(): WorkoutProgram {
    const mockBaseline: Baseline = {
      pushups: 10,
      pullups: 5,
      dips: 8,
      squats: 20,
    };

    const mockGoals: Goals = {
      pushups: 30,
      pullups: 15,
      dips: 25,
      squats: 50,
    };

    const mockTimeSettings: TimeSettings = {
      duration: 8,
      trainingDays: [0, 2, 4], // Lundi, Mercredi, Vendredi
    };

    const startDate = new Date();
    startDate.setDate(startDate.getDate() + 1); // Commence demain

    return generateWorkoutProgram({
      baseline: mockBaseline,
      goals: mockGoals,
      timeSettings: mockTimeSettings,
      startDate,
    });
  }

  /**
   * Génère un programme mock pour un scénario spécifique
   */
  static generateScenarioProgram(
    scenario: 'beginner' | 'intermediate' | 'advanced'
  ): WorkoutProgram {
    let baseline: Baseline;
    let goals: Goals;
    let duration: number;

    switch (scenario) {
      case 'beginner':
        baseline = {
          pushups: 5,
          pullups: 2,
          dips: 3,
          squats: 10,
        };
        goals = {
          pushups: 20,
          pullups: 10,
          dips: 15,
          squats: 30,
        };
        duration = 12;
        break;

      case 'intermediate':
        baseline = {
          pushups: 15,
          pullups: 8,
          dips: 12,
          squats: 25,
        };
        goals = {
          pushups: 40,
          pullups: 20,
          dips: 30,
          squats: 60,
        };
        duration = 8;
        break;

      case 'advanced':
        baseline = {
          pushups: 30,
          pullups: 15,
          dips: 20,
          squats: 40,
        };
        goals = {
          pushups: 60,
          pullups: 30,
          dips: 50,
          squats: 100,
        };
        duration = 6;
        break;
    }

    const timeSettings: TimeSettings = {
      duration,
      trainingDays: [0, 2, 4], // Lundi, Mercredi, Vendredi
    };

    const startDate = new Date();
    startDate.setDate(startDate.getDate() + 1);

    return generateWorkoutProgram({
      baseline,
      goals,
      timeSettings,
      startDate,
    });
  }

  /**
   * Génère un programme mock avec des paramètres personnalisés
   */
  static generateCustomProgram(
    baseline: Baseline,
    goals: Goals,
    duration: number,
    trainingDays: number[] = [0, 2, 4]
  ): WorkoutProgram {
    const timeSettings: TimeSettings = {
      duration,
      trainingDays,
    };

    const startDate = new Date();
    startDate.setDate(startDate.getDate() + 1);

    return generateWorkoutProgram({
      baseline,
      goals,
      timeSettings,
      startDate,
    });
  }

  /**
   * Exemple : Programme pour passer de 10 à 20 tractions en 8 semaines
   */
  static generatePullupsExample(): WorkoutProgram {
    const baseline: Baseline = {
      pushups: 0,
      pullups: 10,
      dips: 0,
      squats: 0,
    };

    const goals: Goals = {
      pushups: 0,
      pullups: 20,
      dips: 0,
      squats: 0,
    };

    const timeSettings: TimeSettings = {
      duration: 8,
      trainingDays: [0, 2, 4], // 3 jours par semaine
    };

    const startDate = new Date();
    startDate.setDate(startDate.getDate() + 1);

    return generateWorkoutProgram({
      baseline,
      goals,
      timeSettings,
      startDate,
    });
  }

  /**
   * Exporte le programme en JSON pour debug/test
   */
  static exportToJSON(program: WorkoutProgram): string {
    return JSON.stringify(program, null, 2);
  }

  /**
   * Affiche un résumé du programme dans la console
   */
  static logProgramSummary(program: WorkoutProgram): void {
    console.log('=== PROGRAMME D\'ENTRAÎNEMENT KINEX ===');
    console.log(`Durée: ${program.durationWeeks} semaines`);
    console.log(`Jours d'entraînement: ${program.trainingDaysPerWeek.join(', ')}`);
    console.log(`Nombre de séances: ${program.sessions.length}`);
    console.log('\n=== BASELINE vs OBJECTIFS ===');
    console.log(`Pompes: ${program.baseline.pushups} → ${program.goals.pushups}`);
    console.log(`Tractions: ${program.baseline.pullups} → ${program.goals.pullups}`);
    console.log(`Dips: ${program.baseline.dips} → ${program.goals.dips}`);
    console.log(`Squats: ${program.baseline.squats} → ${program.goals.squats}`);
    console.log('\n=== PROGRESSION HEBDOMADAIRE ===');
    program.progressionPlan.forEach((plan) => {
      console.log(`\n${plan.movement}:`);
      plan.weeklyProgression.forEach((target, index) => {
        console.log(`  Semaine ${index + 1}: ${target} répétitions`);
      });
    });
    console.log('\n=== PREMIÈRES SÉANCES ===');
    program.sessions.slice(0, 3).forEach((session) => {
      console.log(`\nSemaine ${session.week}, Jour ${session.day} (${session.type}):`);
      session.exercises.forEach((exercise) => {
        console.log(
          `  - ${exercise.movement} (${exercise.variant}): ${exercise.sets} séries × ${exercise.reps} reps`
        );
      });
    });
  }
}