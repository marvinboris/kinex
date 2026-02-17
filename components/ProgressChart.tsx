import React from 'react';
import { View, Text, Dimensions } from 'react-native';
import { LineChart } from 'react-native-gifted-charts';
import { MovementType } from '../types/workout';

interface ProgressDataPoint {
  week: number;
  value: number;
}

interface ProgressChartProps {
  data: ProgressDataPoint[];
  movement: MovementType;
  color?: string;
}

const movementLabels: Record<MovementType, string> = {
  pushups: 'Pompes',
  pullups: 'Tractions',
  dips: 'Dips',
  squats: 'Squats',
  plank: 'Gainage',
  lunges: 'Fentes',
};

export function ProgressChart({
  data,
  movement,
  color = '#ccff00',
}: ProgressChartProps) {
  if (data.length === 0) {
    return (
      <View className="bg-[#1a1a1a] rounded-2xl p-6 border border-[#333] mb-6">
        <Text className="text-white text-lg font-semibold mb-4">
          {movementLabels[movement]} - Progression
        </Text>
        <Text className="text-[#999] text-center">
          Pas encore de données de progression
        </Text>
      </View>
    );
  }

  const chartData = data.map((point, index) => ({
    value: point.value,
    label: `S${point.week}`,
    labelTextStyle: { color: '#999', fontSize: 10 },
  }));

  const screenWidth = Dimensions.get('window').width;
  const chartWidth = screenWidth - 64; // Padding

  return (
    <View className="bg-[#1a1a1a] rounded-2xl p-6 border border-[#333] mb-6">
      <Text className="text-white text-lg font-semibold mb-4">
        {movementLabels[movement]} - Progression
      </Text>
      <View className="items-center">
        <LineChart
          data={chartData}
          width={chartWidth}
          height={200}
          color={color}
          thickness={3}
          hideRules={false}
          rulesColor="#333"
          rulesType="solid"
          yAxisColor="#333"
          xAxisColor="#333"
          textColor1="#999"
          textShiftY={-2}
          textShiftX={-5}
          textFontSize={12}
          areaChart
          startFillColor={color}
          endFillColor={color}
          startOpacity={0.3}
          endOpacity={0.1}
          curved
          spacing={chartData.length > 1 ? chartWidth / (chartData.length - 1) : chartWidth}
          initialSpacing={20}
          noOfSections={4}
          maxValue={Math.max(...data.map((d) => d.value), 1) * 1.2}
          yAxisTextStyle={{ color: '#999', fontSize: 10 }}
          hideYAxisText={false}
          yAxisLabelWidth={40}
        />
      </View>
      <View className="flex-row justify-between mt-4">
        <View>
          <Text className="text-[#999] text-xs">Début</Text>
          <Text className="text-white text-sm font-semibold">
            {data[0]?.value || 0} reps
          </Text>
        </View>
        <View className="items-end">
          <Text className="text-[#999] text-xs">Actuel</Text>
          <Text className="text-electric-lime text-sm font-semibold">
            {data[data.length - 1]?.value || 0} reps
          </Text>
        </View>
      </View>
    </View>
  );
}