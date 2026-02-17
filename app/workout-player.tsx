import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useWorkoutStore } from '../store/workoutStore';
import { Button } from '../components/Button';
import { MovementIcon } from '../components/MovementIcon';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { MovementType } from '../types/workout';

export default function WorkoutPlayerScreen() {
  const router = useRouter();
  const {
    activeSession,
    completeSet,
    markExerciseFailure,
    completeSession,
    cancelSession,
  } = useWorkoutStore();

  const [restTimer, setRestTimer] = useState<number | null>(null);
  const [restSeconds, setRestSeconds] = useState(0);

  useEffect(() => {
    if (!activeSession) {
      router.replace('/dashboard');
      return;
    }

    // Timer de repos
    let interval: NodeJS.Timeout | null = null;
    if (restTimer !== null && restSeconds > 0) {
      interval = setInterval(() => {
        setRestSeconds((prev) => {
          if (prev <= 1) {
            setRestTimer(null);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [restTimer, restSeconds, activeSession]);

  if (!activeSession) {
    return null;
  }

  const currentExercise =
    activeSession.session.exercises[activeSession.currentExerciseIndex];
  const exerciseProgress = activeSession.progress.find(
    (p) => p.exerciseId === currentExercise?.id
  );

  const currentSet = exerciseProgress?.completedSets || 0;
  const totalSets = currentExercise?.sets || 0;
  const repsTarget =
    currentExercise?.reps === 'max' ? 'MAX' : currentExercise?.reps;

  const isResting = restTimer !== null;
  const isCompleted = activeSession.isCompleted;
  const isLastSet = currentSet >= totalSets;
  const isLastExercise =
    activeSession.currentExerciseIndex >=
    activeSession.session.exercises.length - 1;

  const handleCompleteSet = (repsCompleted: number) => {
    if (!currentExercise) return;

    completeSet(currentExercise.id, repsCompleted);

    // Démarrer le timer de repos si ce n'est pas la dernière série
    if (currentSet + 1 < totalSets) {
      setRestSeconds(currentExercise.restSeconds);
      setRestTimer(Date.now());
    }
  };

  const handleFailure = () => {
    if (!currentExercise) return;
    markExerciseFailure(currentExercise.id);
    
    // Ajuster automatiquement la difficulté pour les prochaines séances
    const { adjustNextSession } = useWorkoutStore.getState();
    adjustNextSession(currentExercise.id);
    
    // Continuer quand même à la série suivante ou exercice suivant
    if (currentSet < totalSets) {
      completeSet(currentExercise.id, 0);
    } else {
      // Si c'est la dernière série, passer à l'exercice suivant
      const nextExerciseIndex = activeSession.currentExerciseIndex + 1;
      if (nextExerciseIndex < activeSession.session.exercises.length) {
        // Simuler le passage à l'exercice suivant
        completeSet(currentExercise.id, 0);
      }
    }
  };

  const handleFinishWorkout = () => {
    completeSession();
    router.replace('/dashboard');
  };

  const handleCancel = () => {
    cancelSession();
    router.replace('/dashboard');
  };

  if (isResting) {
    return (
      <SafeAreaView className="flex-1 bg-black">
        <View className="flex-1 items-center justify-center px-6">
          <Text className="text-white text-2xl font-bold mb-4">Repos</Text>
          <View className="w-48 h-48 rounded-full border-4 border-electric-lime items-center justify-center mb-8">
            <Text className="text-electric-lime text-6xl font-bold">
              {restSeconds}
            </Text>
            <Text className="text-[#999] text-lg mt-2">secondes</Text>
          </View>
          <Button
            title="Passer le repos"
            onPress={() => {
              setRestTimer(null);
              setRestSeconds(0);
            }}
            variant="outline"
          />
        </View>
      </SafeAreaView>
    );
  }

  if (!currentExercise) {
    return (
      <SafeAreaView className="flex-1 bg-black">
        <View className="flex-1 items-center justify-center px-6">
          <Text className="text-electric-lime text-3xl font-bold mb-4">
            Séance terminée !
          </Text>
          <Button title="Retour au Dashboard" onPress={handleFinishWorkout} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-black">
      <View className="flex-1 px-4 py-6">
        {/* Header */}
        <View className="flex-row justify-between items-center mb-6">
          <TouchableOpacity onPress={handleCancel}>
            <MaterialCommunityIcons name="close" size={28} color="#999" />
          </TouchableOpacity>
          <Text className="text-white text-lg font-semibold">
            Série {currentSet + 1}/{totalSets}
          </Text>
          <View style={{ width: 28 }} />
        </View>

        {/* Exercice actuel */}
        <View className="flex-1 items-center justify-center mb-8">
          <MovementIcon type={currentExercise.movement as MovementType} size={120} />
          <Text className="text-white text-3xl font-bold mt-6 mb-2 capitalize">
            {currentExercise.movement === 'pushups'
              ? 'Pompes'
              : currentExercise.movement === 'pullups'
              ? 'Tractions'
              : currentExercise.movement === 'dips'
              ? 'Dips'
              : currentExercise.movement === 'squats'
              ? 'Squats'
              : currentExercise.movement === 'plank'
              ? 'Gainage'
              : 'Fentes'}
          </Text>
          {currentExercise.variant !== 'standard' && (
            <Text className="text-[#999] text-base capitalize mb-4">
              {currentExercise.variant}
            </Text>
          )}

          {/* Répétitions cible */}
          <View className="bg-[#1a1a1a] rounded-2xl p-8 border-2 border-electric-lime mb-6">
            <Text className="text-[#999] text-sm mb-2 text-center">
              Répétitions à faire
            </Text>
            <Text className="text-electric-lime text-7xl font-bold text-center">
              {repsTarget}
            </Text>
          </View>

          {/* Tempo si présent */}
          {currentExercise.tempo && (
            <View className="bg-[#1a1a1a] rounded-xl p-4 mb-6 border border-[#333]">
              <Text className="text-[#999] text-sm mb-1">Tempo</Text>
              <Text className="text-white text-lg font-semibold">
                {currentExercise.tempo}
              </Text>
            </View>
          )}

          {/* Notes */}
          {currentExercise.notes && (
            <Text className="text-[#999] text-sm text-center mb-6">
              {currentExercise.notes}
            </Text>
          )}
        </View>

        {/* Actions */}
        <View>
          <Button
            title={`J'ai fait ${repsTarget} répétitions`}
            onPress={() => handleCompleteSet(Number(repsTarget))}
            className="mb-3"
          />

          <TouchableOpacity
            onPress={handleFailure}
            className="bg-transparent border-2 border-[#ff6b6b] py-4 px-8 rounded-xl items-center mb-3"
          >
            <Text className="text-[#ff6b6b] text-lg font-bold">
              Échec - Je n'ai pas réussi
            </Text>
          </TouchableOpacity>

          {isLastSet && isLastExercise && (
            <Button
              title="Terminer la séance"
              onPress={handleFinishWorkout}
              variant="secondary"
              className="mt-2"
            />
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}