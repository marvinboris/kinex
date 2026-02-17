import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';

interface NumberInputProps {
  label: string;
  value: number | null;
  onChange: (value: number | null) => void;
  unit?: string;
  placeholder?: string;
  min?: number;
  max?: number;
}

export function NumberInput({
  label,
  value,
  onChange,
  unit,
  placeholder,
  min,
  max,
}: NumberInputProps) {
  const [localValue, setLocalValue] = useState(value?.toString() || '');

  const handleChange = (text: string) => {
    setLocalValue(text);
    const numValue = text === '' ? null : parseFloat(text);
    if (numValue !== null) {
      if (min !== undefined && numValue < min) return;
      if (max !== undefined && numValue > max) return;
    }
    onChange(numValue);
  };

  const increment = () => {
    const newValue = (value || 0) + 1;
    if (max === undefined || newValue <= max) {
      onChange(newValue);
      setLocalValue(newValue.toString());
    }
  };

  const decrement = () => {
    const newValue = Math.max((value || 0) - 1, min || 0);
    onChange(newValue);
    setLocalValue(newValue.toString());
  };

  return (
    <View className="mb-6">
      <Text className="text-white text-sm mb-2 font-medium">{label}</Text>
      <View className="flex-row items-center bg-[#1a1a1a] rounded-xl border border-[#333] p-4">
        <TouchableOpacity
          onPress={decrement}
          className="w-12 h-12 items-center justify-center rounded-lg bg-[#2a2a2a]"
        >
          <Text className="text-electric-lime text-2xl font-bold">−</Text>
        </TouchableOpacity>
        <View className="flex-1 items-center mx-4">
          <TextInput
            style={styles.input}
            value={localValue}
            onChangeText={handleChange}
            placeholder={placeholder}
            placeholderTextColor="#666"
            keyboardType="numeric"
            className="text-white text-3xl font-bold text-center"
          />
          {unit && (
            <Text className="text-[#999] text-sm mt-1">{unit}</Text>
          )}
        </View>
        <TouchableOpacity
          onPress={increment}
          className="w-12 h-12 items-center justify-center rounded-lg bg-[#2a2a2a]"
        >
          <Text className="text-electric-lime text-2xl font-bold">+</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  input: {
    color: '#ffffff',
    fontSize: 32,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});