import React from 'react';
import { View, Text } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useEffect } from 'react';

interface ProgressBarProps {
  current: number;
  target: number;
  label: string;
  color?: string;
  showPercentage?: boolean;
}

export function ProgressBar({
  current,
  target,
  label,
  color = '#ccff00',
  showPercentage = true,
}: ProgressBarProps) {
  const progress = useSharedValue(0);
  const percentage = Math.min(100, (current / target) * 100);

  useEffect(() => {
    progress.value = withSpring(percentage / 100, {
      damping: 15,
      stiffness: 100,
    });
  }, [percentage]);

  const animatedStyle = useAnimatedStyle(() => ({
    width: `${progress.value * 100}%`,
  }));

  return (
    <View className="mb-6">
      <View className="flex-row justify-between items-center mb-2">
        <Text className="text-white text-base font-semibold">{label}</Text>
        <View className="flex-row items-center">
          <Text className="text-electric-lime text-lg font-bold mr-2">
            {current}/{target}
          </Text>
          {showPercentage && (
            <Text className="text-[#999] text-sm">{Math.round(percentage)}%</Text>
          )}
        </View>
      </View>
      <View className="h-3 bg-[#1a1a1a] rounded-full overflow-hidden border border-[#333]">
        <Animated.View
          style={[
            animatedStyle,
            {
              height: '100%',
              backgroundColor: color,
              borderRadius: 999,
            },
          ]}
        />
      </View>
    </View>
  );
}