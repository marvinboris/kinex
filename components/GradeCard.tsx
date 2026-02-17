import React from 'react';
import { View, Text } from 'react-native';
import { GradeThreshold, getNextGradeProgress } from '../services/GradeService';
import { MovementType } from '../types/workout';
import { ProgressBar } from './ProgressBar';

interface GradeCardProps {
  currentMax: Record<MovementType, number>;
}

export function GradeCard({ currentMax }: GradeCardProps) {
  const totalReps =
    currentMax.pushups +
    currentMax.pullups +
    currentMax.dips +
    currentMax.squats;

  const { currentGrade, nextGrade, progress, remaining } =
    getNextGradeProgress(totalReps);

  return (
    <View className="bg-[#1a1a1a] rounded-2xl p-6 mb-6 border border-[#333]">
      <View className="flex-row items-center justify-between mb-4">
        <View>
          <Text className="text-[#999] text-sm mb-1">Grade Actuel</Text>
          <View className="flex-row items-center">
            <Text className="text-2xl mr-2">{currentGrade.icon}</Text>
            <Text
              className="text-2xl font-bold"
              style={{ color: currentGrade.color }}
            >
              {currentGrade.grade}
            </Text>
          </View>
        </View>
        <View className="items-end">
          <Text className="text-[#999] text-sm mb-1">Total Répétitions</Text>
          <Text className="text-electric-lime text-2xl font-bold">
            {totalReps}
          </Text>
        </View>
      </View>

      {nextGrade && (
        <View>
          <View className="flex-row justify-between items-center mb-2">
            <Text className="text-white text-sm font-semibold">
              Prochain Grade: {nextGrade.icon} {nextGrade.grade}
            </Text>
            <Text className="text-[#999] text-sm">
              {remaining} répétitions restantes
            </Text>
          </View>
          <View className="h-2 bg-[#1a1a1a] rounded-full overflow-hidden border border-[#333]">
            <View
              className="h-full rounded-full"
              style={{
                width: `${progress}%`,
                backgroundColor: currentGrade.color,
              }}
            />
          </View>
        </View>
      )}

      {!nextGrade && (
        <View className="bg-[#2a2a2a] rounded-xl p-3 mt-2">
          <Text className="text-electric-lime text-sm text-center">
            👑 Tu as atteint le rang de Légende ! Continue à repousser tes limites !
          </Text>
        </View>
      )}
    </View>
  );
}