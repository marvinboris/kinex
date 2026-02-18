import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, SafeAreaView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { useOnboardingStore } from '../store/onboardingStore';
import { useWorkoutStore } from '../store/workoutStore';
import { generateWorkoutProgram } from '../services/WorkoutGenerator';
import { ProgressBar } from '../components/ProgressBar';
import { MotivationMessage } from '../components/MotivationMessage';
import { WorkoutPlayer } from '../components/WorkoutPlayer';
import { Button } from '../components/Button';
import { MovementType } from '../types/workout';

const DAYS_OF_WEEK = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];

export default function DashboardScreen() {
  const router = useRouter();
  const { baseline, goals, timeSettings } = useOnboardingStore();
  const {
    currentProgram,
    currentMax,
    activeSession,
    setCurrentProgram,
    startSession,
    getNextSession,
    getProgressForMovement,
    completeSession,
    failExercise,
  } = useWorkoutStore();

  const [showWorkoutPlayer, setShowWorkoutPlayer] = useState(false);

  useEffect(() => {
    // Générer le programme si pas encore créé
    if (!currentProgram) {
      const program = generateWorkoutProgram({
        baseline,
        goals,
        timeSettings,
        startDate: new Date(),
      });
      setCurrentProgram(program);
    }
  }, [baseline, goals, timeSettings]);

  const handleStartWorkout = () => {
    const nextSession = getNextSession();
    if (nextSession) {
      startSession(nextSession);
      setShowWorkoutPlayer(true);
    }
  };

  const handleCompleteWorkout = () => {
    completeSession();
    setShowWorkoutPlayer(false);
  };

  const handleFailWorkout = (exerciseId: string) => {
    failExercise(exerciseId);
    // Ajuster la difficulté pour la prochaine fois
    // (sera géré automatiquement par WorkoutAdjuster)
  };

  // Trouver le mouvement avec le plus de progression restante
  const getPrimaryFocus = (): MovementType | null => {
    if (!currentProgram) return null;

    const movements: MovementType[] = ['pushups', 'pullups', 'dips', 'squats'];
    let maxRemaining = 0;
    let focusMovement: MovementType | null = null;

    movements.forEach((movement) => {
      const progress = getProgressForMovement(movement);
      if (progress.remaining > maxRemaining) {
        maxRemaining = progress.remaining;
        focusMovement = movement;
      }
    });

    return focusMovement;
  };

  const primaryFocus = getPrimaryFocus();
  const focusProgress = primaryFocus
    ? getProgressForMovement(primaryFocus)
    : null;

  const nextSession = getNextSession();

  if (showWorkoutPlayer && activeSession) {
    return (
      <WorkoutPlayer
        session={activeSession}
        onComplete={handleCompleteWorkout}
        onFail={handleFailWorkout}
      />
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-black">
      <ScrollView
        contentContainerClassName="px-6 py-8"
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View className="mb-8">
          <Text className="text-electric-lime text-4xl font-bold mb-2">
            Dashboard
          </Text>
          <Text className="text-[#999] text-base">
            Suivez votre progression vers vos objectifs
          </Text>
        </View>

        {/* Focus Objectif */}
        {focusProgress && primaryFocus && (
          <View className="mb-6">
            <Text className="text-white text-xl font-semibold mb-4">
              🎯 Focus Objectif
            </Text>
            <View className="bg-[#1a1a1a] border border-[#333] rounded-2xl p-6">
              <ProgressBar
                movement={primaryFocus}
                current={focusProgress.current}
                target={focusProgress.target}
              />
              <MotivationMessage
                movement={primaryFocus}
                remaining={focusProgress.remaining}
                percentage={focusProgress.percentage}
              />
            </View>
          </View>
        )}

        {/* Tous les Objectifs */}
        <View className="mb-6">
          <Text className="text-white text-xl font-semibold mb-4">
            📊 Tous les Objectifs
          </Text>
          <View className="bg-[#1a1a1a] border border-[#333] rounded-2xl p-6">
            {(['pushups', 'pullups', 'dips', 'squats'] as MovementType[]).map(
              (movement) => {
                const progress = getProgressForMovement(movement);
                if (progress.target === 0) return null;
                return (
                  <ProgressBar
                    key={movement}
                    movement={movement}
                    current={progress.current}
                    target={progress.target}
                    showIcon={true}
                  />
                );
              }
            )}
          </View>
        </View>

        {/* Prochaine Séance */}
        {nextSession && (
          <View className="mb-6">
            <Text className="text-white text-xl font-semibold mb-4">
              🏋️ Prochaine Séance
            </Text>
            <View className="bg-[#1a1a1a] border border-[#333] rounded-2xl p-6">
              <View className="flex-row items-center justify-between mb-4">
                <View>
                  <Text className="text-white text-lg font-semibold">
                    Semaine {nextSession.week} - {nextSession.type.toUpperCase()}
                  </Text>
                  <Text className="text-[#999] text-sm mt-1">
                    {new Date(nextSession.date).toLocaleDateString('fr-FR', {
                      weekday: 'long',
                      day: 'numeric',
                      month: 'long',
                    })}
                  </Text>
                </View>
                <View className="bg-cyber-violet/20 px-4 py-2 rounded-lg">
                  <Text className="text-cyber-violet font-semibold">
                    {nextSession.exercises.length} exercices
                  </Text>
                </View>
              </View>

              <View className="mb-4">
                <Text className="text-[#999] text-sm mb-2">Exercices prévus:</Text>
                {nextSession.exercises.slice(0, 3).map((exercise, index) => (
                  <View key={index} className="flex-row items-center mb-2">
                    <Text className="text-white text-sm">
                      • {exercise.movement} ({exercise.sets} séries × {exercise.reps} reps)
                    </Text>
                  </View>
                ))}
                {nextSession.exercises.length > 3 && (
                  <Text className="text-[#666] text-sm">
                    + {nextSession.exercises.length - 3} autres exercices
                  </Text>
                )}
              </View>

              <Button
                title="Commencer l'entraînement"
                onPress={handleStartWorkout}
                variant="primary"
              />
            </View>
          </View>
        )}

        {/* Statistiques */}
        {currentProgram && (
          <View className="mb-6">
            <Text className="text-white text-xl font-semibold mb-4">
              📈 Statistiques
            </Text>
            <View className="bg-[#1a1a1a] border border-[#333] rounded-2xl p-6">
              <View className="flex-row justify-between mb-4">
                <View>
                  <Text className="text-[#999] text-sm">Semaine actuelle</Text>
                  <Text className="text-white text-2xl font-bold">
                    {nextSession?.week || 1}/{currentProgram.durationWeeks}
                  </Text>
                </View>
                <View>
                  <Text className="text-[#999] text-sm">Progression globale</Text>
                  <Text className="text-electric-lime text-2xl font-bold">
                    {Math.round(
                      (['pushups', 'pullups', 'dips', 'squats'] as MovementType[])
                        .map((m) => getProgressForMovement(m).percentage)
                        .reduce((a, b) => a + b, 0) / 4
                    )}%
                  </Text>
                </View>
              </View>
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}