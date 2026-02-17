import React, { useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useOnboardingStore } from '../store/onboardingStore';
import { useWorkoutStore } from '../store/workoutStore';
import { generateWorkoutProgram } from '../services/WorkoutGenerator';
import { getPrimaryMotivationMessage } from '../services/MotivationService';
import { ProgressBar } from '../components/ProgressBar';
import { MotivationCard } from '../components/MotivationCard';
import { Button } from '../components/Button';
import { MovementIcon } from '../components/MovementIcon';
import { GradeCard } from '../components/GradeCard';
import { ProgressChart } from '../components/ProgressChart';
import { scheduleAllWorkoutNotifications } from '../services/NotificationService';
import { MovementType } from '../types/workout';

export default function DashboardScreen() {
  const router = useRouter();
  const { baseline, goals, timeSettings } = useOnboardingStore();
  const {
    activeProgram,
    currentMax,
    activeSession,
    getNextSession,
    setActiveProgram,
    startSession,
    completedSessions,
  } = useWorkoutStore();

  // Générer le programme si nécessaire
  useEffect(() => {
    if (!activeProgram) {
      const startDate = new Date();
      startDate.setDate(startDate.getDate() + 1);

      const program = generateWorkoutProgram({
        baseline,
        goals,
        timeSettings,
        startDate,
      });

      setActiveProgram(program);

      // Planifier les notifications
      scheduleAllWorkoutNotifications(program.sessions, goals).catch(
        (error) => {
          console.error('Erreur lors de la planification des notifications:', error);
        }
      );
    }
  }, [activeProgram, baseline, goals, timeSettings]);

  const nextSession = getNextSession();
  const motivationMessage = getPrimaryMotivationMessage(
    {
      ...currentMax,
      plank: 0,
      lunges: 0,
    },
    {
      pushups: goals.pushups || 0,
      pullups: goals.pullups || 0,
      dips: goals.dips || 0,
      squats: goals.squats || 0,
      plank: 0,
      lunges: 0,
    }
  );

  const handleStartWorkout = () => {
    if (nextSession) {
      startSession(nextSession);
      router.push('/workout-player');
    }
  };

  const movements: Array<{
    type: 'pushups' | 'pullups' | 'dips' | 'squats';
    label: string;
  }> = [
    { type: 'pushups', label: 'Pompes' },
    { type: 'pullups', label: 'Tractions' },
    { type: 'dips', label: 'Dips' },
    { type: 'squats', label: 'Squats' },
  ];

  return (
    <SafeAreaView className="flex-1 bg-black">
      <ScrollView
        contentContainerClassName="px-4 py-6"
        showsVerticalScrollIndicator={false}
      >
        <View className="mb-6">
          <Text className="text-electric-lime text-4xl font-bold mb-2">
            Dashboard
          </Text>
          <Text className="text-[#999] text-base">
            Suivez votre progression vers vos objectifs
          </Text>
        </View>

        {/* Grade Card */}
        <GradeCard currentMax={{
          ...currentMax,
          plank: 0,
          lunges: 0,
        }} />

        {/* Message de motivation */}
        <MotivationCard message={motivationMessage} />

        {/* Focus Objectif - Barres de progression */}
        <View className="bg-[#1a1a1a] rounded-2xl p-6 mb-6 border border-[#333]">
          <Text className="text-white text-xl font-bold mb-4">
            Focus Objectif
          </Text>
          {movements.map((movement) => {
            const current = currentMax[movement.type];
            const target = goals[movement.type] || 0;
            
            if (target === 0) return null;

            return (
              <View key={movement.type} className="mb-4">
                <View className="flex-row items-center mb-2">
                  <MovementIcon type={movement.type} size={32} />
                  <Text className="text-white text-lg font-semibold ml-2">
                    {movement.label}
                  </Text>
                </View>
                <ProgressBar
                  current={current}
                  target={target}
                  label=""
                  color="#ccff00"
                />
              </View>
            );
          })}
        </View>

        {/* Prochaine séance */}
        {nextSession && (
          <View className="bg-[#1a1a1a] rounded-2xl p-6 mb-6 border border-[#333]">
            <Text className="text-white text-xl font-bold mb-4">
              Prochaine Séance
            </Text>
            <View className="mb-4">
              <Text className="text-[#999] text-sm mb-1">Semaine {nextSession.week}</Text>
              <Text className="text-white text-lg font-semibold capitalize">
                {nextSession.type === 'max-test'
                  ? 'Test Max'
                  : nextSession.type === 'volume'
                  ? 'Séance Volume'
                  : 'Séance Force'}
              </Text>
              <Text className="text-[#999] text-sm mt-1">
                {nextSession.exercises.length} exercices • ~{nextSession.estimatedDuration} min
              </Text>
            </View>
            <Button
              title="Commencer l'entraînement"
              onPress={handleStartWorkout}
              className="mt-2"
            />
          </View>
        )}

        {/* Graphiques de progression */}
        {activeProgram && (
          <>
            {movements.map((movement) => {
              const target = goals[movement.type] || 0;
              if (target === 0) return null;

              // Générer des données de progression basées sur les tests max complétés
              const completedSessionObjects = completedSessions
                .map((id) => activeProgram.sessions.find((s) => s.id === id))
                .filter(Boolean) as typeof activeProgram.sessions;

              const maxTestSessions = completedSessionObjects.filter(
                (s) => s.type === 'max-test'
              );

              const progressionData: Array<{ week: number; value: number }> = [];

              // Ajouter le baseline initial
              const baselineValue = baseline[movement.type] || 0;
              progressionData.push({
                week: 0,
                value: baselineValue,
              });

              // Ajouter les points de progression basés sur les tests max
              maxTestSessions.forEach((session) => {
                const exercise = session.exercises.find(
                  (e) => e.movement === movement.type && e.reps === 'max'
                );
                if (exercise) {
                  // Utiliser le max actuel comme approximation (en production, on aurait l'historique exact)
                  progressionData.push({
                    week: session.week,
                    value: currentMax[movement.type],
                  });
                }
              });

              // Ajouter le point actuel si on a des données
              const currentValue = currentMax[movement.type];
              if (progressionData.length === 0 || progressionData[progressionData.length - 1].value !== currentValue) {
                const lastWeek = progressionData.length > 0 
                  ? progressionData[progressionData.length - 1].week + 1
                  : 1;
                progressionData.push({
                  week: Math.min(lastWeek, activeProgram.durationWeeks),
                  value: currentValue,
                });
              }

              // Si pas assez de données, créer une progression simulée
              if (progressionData.length < 2) {
                const weeksToShow = Math.min(activeProgram.durationWeeks, 8);
                for (let week = 1; week <= weeksToShow; week++) {
                  const progressRatio = week / weeksToShow;
                  const estimatedValue = Math.round(
                    baselineValue + (currentValue - baselineValue) * progressRatio
                  );
                  progressionData.push({
                    week,
                    value: estimatedValue,
                  });
                }
              }

              return (
                <ProgressChart
                  data={progressionData}
                  movement={movement.type}
                  color="#ccff00"
                  key={movement.type}
                />
              );
            })}
          </>
        )}

        {/* Statistiques */}
        {activeProgram && (
          <View className="bg-[#1a1a1a] rounded-2xl p-6 border border-[#333]">
            <Text className="text-white text-xl font-bold mb-4">
              Statistiques
            </Text>
            <View className="flex-row justify-between">
              <View>
                <Text className="text-electric-lime text-2xl font-bold">
                  {completedSessions.length}
                </Text>
                <Text className="text-[#999] text-sm">Séances complétées</Text>
              </View>
              <View>
                <Text className="text-cyber-violet text-2xl font-bold">
                  {activeProgram.durationWeeks}
                </Text>
                <Text className="text-[#999] text-sm">Semaines</Text>
              </View>
              <View>
                <Text className="text-electric-lime text-2xl font-bold">
                  {activeProgram.sessions.length}
                </Text>
                <Text className="text-[#999] text-sm">Séances totales</Text>
              </View>
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}