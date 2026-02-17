# WorkoutGenerator Service

Service de génération de programmes d'entraînement de callisthénie avec progression intelligente.

## 🎯 Fonctionnalités

- **Calcul de progression automatique** : Calcule une progression hebdomadaire non-linéaire pour atteindre les objectifs
- **Alternance Volume/Force** : Génère des séances variées pour optimiser la progression
- **Tests Max réguliers** : Programme des tests de maximum toutes les 2 semaines
- **Exercices de callisthénie uniquement** : Pompes, Tractions, Dips, Squats, Gainage, Fentes

## 📋 Structure du Programme

### Types de Séances

1. **Volume** : 4-5 séries à 60-70% du max cible
   - Développe l'endurance musculaire
   - Repos : 90 secondes

2. **Force** : Variantes difficiles (slow, paused) à 40% du max cible
   - Développe la force maximale
   - Repos : 120 secondes
   - Tempo contrôlé (ex: 3-1-2-0)

3. **Test Max** : 1 série à fond toutes les 2 semaines
   - Mesure la progression réelle
   - Permet d'ajuster le programme

### Progression

La progression suit une courbe logarithmique :
- **Plus rapide au début** : Adaptation rapide
- **Ralentit vers la fin** : Approche progressive des objectifs

## 🚀 Utilisation

### Génération basique

```typescript
import { generateWorkoutProgram } from './services/WorkoutGenerator';
import { useOnboardingStore } from './store/onboardingStore';

const { baseline, goals, timeSettings } = useOnboardingStore.getState();

const program = generateWorkoutProgram({
  baseline,
  goals,
  timeSettings,
  startDate: new Date(),
});
```

### Utilisation du Mock Service

```typescript
import { MockWorkoutGenerator } from './services/MockWorkoutGenerator';

// Programme de test standard
const program = MockWorkoutGenerator.generateMockProgram();

// Scénarios prédéfinis
const beginnerProgram = MockWorkoutGenerator.generateScenarioProgram('beginner');
const intermediateProgram = MockWorkoutGenerator.generateScenarioProgram('intermediate');
const advancedProgram = MockWorkoutGenerator.generateScenarioProgram('advanced');

// Exemple spécifique : 10 → 20 tractions en 8 semaines
const pullupsProgram = MockWorkoutGenerator.generatePullupsExample();

// Export JSON pour debug
const json = MockWorkoutGenerator.exportToJSON(program);

// Afficher un résumé dans la console
MockWorkoutGenerator.logProgramSummary(program);
```

## 📊 Structure des Données

### WorkoutProgram

```typescript
{
  id: string;
  userId: string;
  startDate: string;
  endDate: string;
  durationWeeks: number;
  trainingDaysPerWeek: number[];
  baseline: { pushups, pullups, dips, squats };
  goals: { pushups, pullups, dips, squats };
  sessions: WorkoutSession[];
  progressionPlan: MovementProgression[];
}
```

### WorkoutSession

```typescript
{
  id: string;
  week: number;
  day: number; // 0-6 (dimanche-samedi)
  date: string; // ISO date
  type: 'volume' | 'strength' | 'max-test';
  exercises: Exercise[];
  estimatedDuration: number; // minutes
  notes?: string;
}
```

### Exercise

```typescript
{
  id: string;
  movement: MovementType;
  variant: ExerciseVariant;
  sets: number;
  reps: number | 'max';
  restSeconds: number;
  tempo?: string; // "3-1-2-0" pour slow
  notes?: string;
}
```

## 🔄 Exemple de Progression

**Scénario** : 10 tractions → 20 tractions en 8 semaines

**Semaine 1-2** :
- Volume : 4 séries × 6 reps
- Force : 4 séries × 4 reps (slow)

**Semaine 2** (Test Max) :
- Test Max : 1 série à fond

**Semaine 3-4** :
- Volume : 5 séries × 7 reps
- Force : 4 séries × 5 reps (paused)

**Semaine 4** (Test Max) :
- Test Max : 1 série à fond

Et ainsi de suite jusqu'à l'objectif de 20 répétitions.

## 🎨 Variantes d'Exercices

- `standard` : Exécution normale
- `slow` : Tempo lent (3-1-2-0)
- `paused` : Pause en position basse
- `explosive` : Phase concentrique explosive
- `archer` : Variante arquée (unilatérale)
- `decline` : Incliné (plus difficile)
- `incline` : Incliné (plus facile)

## 📝 Notes

- Le service génère automatiquement des exercices complémentaires (gainage, fentes)
- Chaque séance inclut du gainage pour renforcer le core
- La durée estimée inclut échauffement et retour au calme (10 min)
- Les jours d'entraînement sont personnalisables (ex: [0, 2, 4] = Lun, Mer, Ven)