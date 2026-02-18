import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, SafeAreaView } from 'react-native';
import { WorkoutSession, Exercise } from '../types/workout';
import { MovementIcon } from './MovementIcon';
import { Button } from './Button';
import { useWorkoutStore } from '../store/workoutStore';

interface WorkoutPlayerProps {
  session: WorkoutSession;
  onComplete: () => void;
  onFail: (exerciseId: string) => void;
}

const movementLabels: Record<string, string> = {
  pushups: 'Pompes',
  pullups: 'Tractions',
  dips: 'Dips',
  squats: 'Squats',
  plank: 'Gainage',
  lunges: 'Fentes',
};

export function WorkoutPlayer({
  session,
  onComplete,
  onFail,
}: WorkoutPlayerProps) {
  const { currentExerciseIndex, currentSetIndex, completeSet } =
    useWorkoutStore();
  const [restTime, setRestTime] = useState<number | null>(null);
  const [completedReps, setCompletedReps] = useState<number[]>([]);

  const currentExercise = session.exercises[currentExerciseIndex];
  const currentSet = currentSetIndex + 1;
  const totalSets = currentExercise.sets;
  const isLastSet = currentSet === totalSets;
  const isLastExercise =
    currentExerciseIndex === session.exercises.length - 1;

  useEffect(() => {
    if (restTime !== null && restTime > 0) {
      const timer = setTimeout(() => {
        setRestTime(restTime - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else if (restTime === 0) {
      setRestTime(null);
    }
  }, [restTime]);

  const handleCompleteSet = (reps: number) => {
    setCompletedReps([...completedReps, reps]);
    completeSet(reps);

    // Démarrer le repos si ce n'est pas le dernier set
    if (!isLastSet) {
      setRestTime(currentExercise.restSeconds);
    } else if (isLastExercise) {
      // Dernier exercice terminé
      setTimeout(() => {
        onComplete();
      }, 1000);
    }
  };

  const handleFail = () => {
    onFail(currentExercise.id);
    // Ajuster la difficulté pour la prochaine fois
    // (sera géré par le service d'ajustement)
  };

  const getRepsDisplay = () => {
    if (currentExercise.reps === 'max') {
      return 'MAX';
    }
    return currentExercise.reps;
  };

  const formatRestTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (restTime !== null && restTime > 0) {
    return (
      <SafeAreaView className="flex-1 bg-black items-center justify-center">
        <View className="items-center">
          <Text className="text-[#999] text-lg mb-4">Repos</Text>
          <Text className="text-electric-lime text-6xl font-bold mb-8">
            {formatRestTime(restTime)}
          </Text>
          <Text className="text-white text-base">
            Prochaine série : {currentSet + 1}/{totalSets}
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-black">
      <View className="flex-1 px-6 py-8">
        {/* Header */}
        <View className="mb-8">
          <Text className="text-[#999] text-sm mb-2">
            Séance {session.type.toUpperCase()} - Semaine {session.week}
          </Text>
          <Text className="text-white text-2xl font-bold">
            Exercice {currentExerciseIndex + 1}/{session.exercises.length}
          </Text>
        </View>

        {/* Current Exercise */}
        <View className="flex-1 items-center justify-center mb-8">
          <MovementIcon
            type={currentExercise.movement}
            size={120}
            color="#ccff00"
          />
          <Text className="text-white text-3xl font-bold mt-6 mb-2">
            {movementLabels[currentExercise.movement] || currentExercise.movement}
          </Text>
          {currentExercise.variant !== 'standard' && (
            <Text className="text-[#999] text-lg mb-4">
              Variante: {currentExercise.variant}
            </Text>
          )}
          {currentExercise.tempo && (
            <Text className="text-cyber-violet text-base mb-4">
              Tempo: {currentExercise.tempo}
            </Text>
          )}

          <View className="mt-8">
            <Text className="text-[#666] text-center text-lg mb-2">
              Série {currentSet}/{totalSets}
            </Text>
            <View className="bg-[#1a1a1a] border-2 border-electric-lime rounded-3xl p-8 mb-6">
              <Text className="text-electric-lime text-7xl font-bold text-center">
                {getRepsDisplay()}
              </Text>
              <Text className="text-white text-xl text-center mt-2">
                répétitions
              </Text>
            </View>
          </View>

          {currentExercise.notes && (
            <Text className="text-[#999] text-sm text-center mt-4">
              {currentExercise.notes}
            </Text>
          )}
        </View>

        {/* Action Buttons */}
        <View className="space-y-4">
          <Button
            title="✓ Série terminée"
            onPress={() => {
              const reps =
                typeof currentExercise.reps === 'number'
                  ? currentExercise.reps
                  : 0;
              handleCompleteSet(reps);
            }}
            variant="primary"
          />

          <TouchableOpacity
            onPress={handleFail}
            className="py-4 px-8 rounded-xl border-2 border-[#666] items-center"
          >
            <Text className="text-[#999] text-lg font-semibold">
              ⚠️ Échec - Je n'ai pas pu finir
            </Text>
          </TouchableOpacity>
        </View>

        {/* Progress Indicator */}
        <View className="mt-6 flex-row justify-center">
          {session.exercises.map((_, index) => (
            <View
              key={index}
              className={`h-2 w-2 rounded-full mx-1 ${
                index < currentExerciseIndex
                  ? 'bg-electric-lime'
                  : index === currentExerciseIndex
                  ? 'bg-cyber-violet'
                  : 'bg-[#333]'
              }`}
            />
          ))}
        </View>
      </View>
    </SafeAreaView>
  );
}