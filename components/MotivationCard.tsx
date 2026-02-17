import React from 'react';
import { View, Text } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { MotivationMessage } from '../services/MotivationService';

interface MotivationCardProps {
  message: MotivationMessage;
}

const iconMap: Record<MotivationMessage['type'], keyof typeof MaterialCommunityIcons.glyphMap> = {
  encouragement: 'fire',
  progress: 'trending-up',
  challenge: 'sword-cross',
  achievement: 'trophy',
};

const colorMap: Record<MotivationMessage['type'], string> = {
  encouragement: '#ccff00',
  progress: '#7c3aed',
  challenge: '#ff6b6b',
  achievement: '#ffd700',
};

export function MotivationCard({ message }: MotivationCardProps) {
  const iconColor = colorMap[message.type];

  return (
    <View className="bg-[#1a1a1a] rounded-2xl p-4 border border-[#333] mb-4">
      <View className="flex-row items-center">
        <MaterialCommunityIcons
          name={iconMap[message.type]}
          size={24}
          color={iconColor}
        />
        <Text className="text-white text-base ml-3 flex-1">{message.text}</Text>
      </View>
    </View>
  );
}