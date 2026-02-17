import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator } from 'react-native';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline';
  disabled?: boolean;
  loading?: boolean;
  className?: string;
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  className = '',
}: ButtonProps) {
  const getButtonStyle = () => {
    switch (variant) {
      case 'primary':
        return 'bg-electric-lime';
      case 'secondary':
        return 'bg-cyber-violet';
      case 'outline':
        return 'bg-transparent border-2 border-electric-lime';
      default:
        return 'bg-electric-lime';
    }
  };

  const getTextStyle = () => {
    switch (variant) {
      case 'primary':
        return 'text-black';
      case 'secondary':
        return 'text-white';
      case 'outline':
        return 'text-electric-lime';
      default:
        return 'text-black';
    }
  };

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      className={`${getButtonStyle()} py-4 px-8 rounded-xl items-center justify-center ${
        disabled ? 'opacity-50' : ''
      } ${className}`}
    >
      {loading ? (
        <ActivityIndicator
          color={variant === 'primary' ? '#000000' : '#ccff00'}
        />
      ) : (
        <Text className={`${getTextStyle()} text-lg font-bold`}>{title}</Text>
      )}
    </TouchableOpacity>
  );
}