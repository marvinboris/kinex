/**
 * Exemple d'utilisation du WorkoutGenerator
 * 
 * Ce fichier montre comment utiliser le service pour générer des programmes d'entraînement
 */

import { MockWorkoutGenerator } from '../MockWorkoutGenerator';
import { generateWorkoutProgram } from '../WorkoutGenerator';
import { Baseline, Goals, TimeSettings } from '../../store/onboardingStore';

// Exemple 1: Utiliser le Mock Service pour générer un programme de test
export function example1_MockService() {
  console.log('=== EXEMPLE 1: Mock Service ===');
  const program = MockWorkoutGenerator.generateMockProgram();
  MockWorkoutGenerator.logProgramSummary(program);
  
  // Exporter en JSON
  const json = MockWorkoutGenerator.exportToJSON(program);
  console.log('\n=== JSON Export ===');
  console.log(json);
}

// Exemple 2: Scénario spécifique - Débutant
export function example2_BeginnerScenario() {
  console.log('\n=== EXEMPLE 2: Scénario Débutant ===');
  const program = MockWorkoutGenerator.generateScenarioProgram('beginner');
  MockWorkoutGenerator.logProgramSummary(program);
}

// Exemple 3: Cas d'usage réel - 10 à 20 tractions en 8 semaines
export function example3_PullupsProgression() {
  console.log('\n=== EXEMPLE 3: 10 → 20 Tractions en 8 semaines ===');
  const program = MockWorkoutGenerator.generatePullupsExample();
  
  // Afficher les séances de la première semaine
  console.log('\n=== SÉANCES SEMAINE 1 ===');
  const week1Sessions = program.sessions.filter(s => s.week === 1);
  week1Sessions.forEach((session) => {
    console.log(`\n${session.type.toUpperCase()} - Jour ${session.day}:`);
    session.exercises.forEach((exercise) => {
      if (exercise.movement === 'pullups') {
        console.log(
          `  ${exercise.movement}: ${exercise.sets} séries × ${exercise.reps} reps (${exercise.variant})`
        );
        if (exercise.tempo) {
          console.log(`    Tempo: ${exercise.tempo}`);
        }
      }
    });
  });

  // Afficher les Tests Max
  console.log('\n=== TESTS MAX (toutes les 2 semaines) ===');
  const maxTestSessions = program.sessions.filter(s => s.type === 'max-test');
  maxTestSessions.forEach((session) => {
    console.log(`Semaine ${session.week}, Jour ${session.day}:`);
    session.exercises
      .filter(e => e.movement === 'pullups')
      .forEach((exercise) => {
        console.log(`  Test Max: ${exercise.reps} répétitions`);
      });
  });
}

// Exemple 4: Utilisation directe du générateur avec données personnalisées
export function example4_CustomProgram() {
  console.log('\n=== EXEMPLE 4: Programme Personnalisé ===');
  
  const baseline: Baseline = {
    pushups: 12,
    pullups: 6,
    dips: 10,
    squats: 25,
  };

  const goals: Goals = {
    pushups: 35,
    pullups: 18,
    dips: 28,
    squats: 55,
  };

  const timeSettings: TimeSettings = {
    duration: 10,
    trainingDays: [1, 3, 5], // Mardi, Jeudi, Samedi
  };

  const startDate = new Date('2026-02-17');

  const program = generateWorkoutProgram({
    baseline,
    goals,
    timeSettings,
    startDate,
  });

  console.log(`Programme généré: ${program.sessions.length} séances sur ${program.durationWeeks} semaines`);
  console.log(`Première séance: ${program.sessions[0].date}`);
  console.log(`Dernière séance: ${program.sessions[program.sessions.length - 1].date}`);
}

// Exemple 5: Analyser la progression d'un mouvement spécifique
export function example5_ProgressionAnalysis() {
  console.log('\n=== EXEMPLE 5: Analyse de Progression ===');
  const program = MockWorkoutGenerator.generateMockProgram();
  
  const pullupsProgression = program.progressionPlan.find(p => p.movement === 'pullups');
  if (pullupsProgression) {
    console.log(`\nProgression Tractions:`);
    console.log(`  Baseline: ${pullupsProgression.currentMax} reps`);
    console.log(`  Objectif: ${pullupsProgression.targetMax} reps`);
    console.log(`  Augmentation totale: +${pullupsProgression.targetMax - pullupsProgression.currentMax} reps`);
    console.log(`  Progression hebdomadaire:`);
    pullupsProgression.weeklyProgression.forEach((target, index) => {
      const increase = index === 0 
        ? target - pullupsProgression.currentMax
        : target - pullupsProgression.weeklyProgression[index - 1];
      console.log(`    Semaine ${index + 1}: ${target} reps (+${increase})`);
    });
  }
}

// Pour exécuter tous les exemples (à utiliser dans un environnement de test)
export function runAllExamples() {
  example1_MockService();
  example2_BeginnerScenario();
  example3_PullupsProgression();
  example4_CustomProgram();
  example5_ProgressionAnalysis();
}