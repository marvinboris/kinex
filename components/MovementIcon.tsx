import React from 'react';
import { View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { MovementType } from '../types/workout';

interface MovementIconProps {
  type: MovementType;
  size?: number;
  color?: string;
}

const iconMap: Record<MovementType, keyof typeof MaterialCommunityIcons.glyphMap> = {
  pushups: 'arm-flex-outline',
  pullups: 'human-handsup',
  dips: 'human-handsup',
  squats: 'run-fast',
  plank: 'human-handsup',
  lunges: 'run-fast',
};

export function MovementIcon({ type, size = 48, color = '#ccff00' }: MovementIconProps) {
  const iconName = iconMap[type] || 'human-handsup';
  
  return (
    <View className="items-center justify-center">
      <MaterialCommunityIcons name={iconName} size={size} color={color} />
    </View>
  );
}