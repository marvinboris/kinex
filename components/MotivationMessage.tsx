import React from 'react';
import { View, Text } from 'react-native';
import { MovementType } from '../types/workout';

interface MotivationMessageProps {
  movement: MovementType;
  remaining: number;
  percentage: number;
}

const movementLabels: Record<MovementType, string> = {
  pushups: 'pompes',
  pullups: 'tractions',
  dips: 'dips',
  squats: 'squats',
  plank: 'gainage',
  lunges: 'fentes',
};

const motivationMessages = [
  (movement: string, remaining: number) =>
    `Plus que ${remaining} ${movement} avant ton objectif de guerrier 💪`,
  (movement: string, remaining: number) =>
    `Tu es à ${remaining} ${movement} de devenir une machine 🔥`,
  (movement: string, remaining: number) =>
    `Encore ${remaining} ${movement} et tu auras tout donné ! ⚡`,
  (movement: string, remaining: number) =>
    `Il ne reste que ${remaining} ${movement} pour atteindre ton objectif 🎯`,
  (movement: string, remaining: number) =>
    `${remaining} ${movement} de plus et tu seras invincible 🦾`,
];

const completionMessages = [
  'Tu es une légende ! 🏆',
  'Objectif atteint, champion ! 💎',
  'Mission accomplie, guerrier ! ⚔️',
  'Tu as tout donné, respect ! 🔥',
];

export function MotivationMessage({
  movement,
  remaining,
  percentage,
}: MotivationMessageProps) {
  const movementLabel = movementLabels[movement];

  if (remaining === 0) {
    const message =
      completionMessages[Math.floor(Math.random() * completionMessages.length)];
    return (
      <View className="bg-electric-lime/20 border border-electric-lime rounded-2xl p-4 mb-4">
        <Text className="text-electric-lime text-center text-lg font-bold">
          {message}
        </Text>
      </View>
    );
  }

  const messageIndex = Math.floor(Math.random() * motivationMessages.length);
  const message = motivationMessages[messageIndex](movementLabel, remaining);

  // Couleur selon le pourcentage de progression
  const getColor = () => {
    if (percentage >= 80) return 'text-electric-lime';
    if (percentage >= 50) return 'text-cyber-violet';
    return 'text-white';
  };

  return (
    <View className="bg-[#1a1a1a] border border-[#333] rounded-2xl p-4 mb-4">
      <Text className={`${getColor()} text-center text-base font-medium`}>
        {message}
      </Text>
    </View>
  );
}