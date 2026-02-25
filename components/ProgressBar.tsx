import React, { useEffect } from 'react';
import { View, Text } from 'react-native';
import Animated, {
  useAnimatedStyle,
  withSpring,
  useSharedValue,
} from 'react-native-reanimated';
import { MovementIcon } from './MovementIcon';
import { MovementType } from '../types/workout';

interface ProgressBarProps {
  movement: MovementType;
  current: number;
  target: number;
  showIcon?: boolean;
}

const movementLabels: Record<MovementType, string> = {
  pushups: 'Pompes',
  pullups: 'Tractions',
  dips: 'Dips',
  squats: 'Squats',
  plank: 'Gainage',
  lunges: 'Fentes',
};

export function ProgressBar({
  movement,
  current,
  target,
  showIcon = true,
}: ProgressBarProps) {
  const progress = useSharedValue(0);

  useEffect(() => {
    const percentage = target > 0 ? Math.min(1, current / target) : 0;
    progress.value = withSpring(percentage, {
      damping: 15,
      stiffness: 100,
    });
  }, [current, target]);

  const animatedStyle = useAnimatedStyle(() => ({
    width: `${progress.value * 100}%`,
  }));

  const percentage = target > 0 ? Math.min(100, Math.round((current / target) * 100)) : 0;
  const remaining = Math.max(0, target - current);

  return (
    <View className="mb-4">
      <View className="flex-row items-center justify-between mb-2">
        <View className="flex-row items-center">
          {showIcon && (
            <View className="mr-3">
              <MovementIcon type={movement} size={32} />
            </View>
          )}
          <Text className="text-white text-lg font-semibold">
            {movementLabels[movement]}
          </Text>
        </View>
        <View className="flex-row items-center">
          <Text className="text-electric-lime text-xl font-bold mr-2">
            {current}
          </Text>
          <Text className="text-[#666] text-lg">/</Text>
          <Text className="text-white text-lg font-medium ml-2">
            {target}
          </Text>
        </View>
      </View>

      <View className="h-3 bg-[#1a1a1a] rounded-full overflow-hidden border border-[#333]">
        <Animated.View
          style={[
            animatedStyle,
            {
              height: '100%',
              backgroundColor: '#ccff00',
              borderRadius: 999,
            },
          ]}
        />
      </View>

      {remaining > 0 && (
        <Text className="text-[#999] text-sm mt-1">
          Plus que {remaining} répétitions avant ton objectif
        </Text>
      )}
      {remaining === 0 && (
        <Text className="text-electric-lime text-sm mt-1 font-semibold">
          🎯 Objectif atteint !
        </Text>
      )}
    </View>
  );
}