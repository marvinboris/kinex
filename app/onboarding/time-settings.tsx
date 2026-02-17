import React from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useOnboardingStore } from '../../store/onboardingStore';
import { OnboardingCard } from '../../components/OnboardingCard';
import { Button } from '../../components/Button';

const DURATION_OPTIONS = [4, 6, 8, 12, 16, 20, 24];
const DAYS_OF_WEEK = [
  'Lundi',
  'Mardi',
  'Mercredi',
  'Jeudi',
  'Vendredi',
  'Samedi',
  'Dimanche',
];

export default function TimeSettingsScreen() {
  const router = useRouter();
  const { timeSettings, setTimeSettings } = useOnboardingStore();

  const toggleDay = (dayIndex: number) => {
    const currentDays = timeSettings.trainingDays;
    if (currentDays.includes(dayIndex)) {
      setTimeSettings({
        trainingDays: currentDays.filter((d) => d !== dayIndex),
      });
    } else {
      setTimeSettings({
        trainingDays: [...currentDays, dayIndex].sort(),
      });
    }
  };

  const handleComplete = () => {
    if (timeSettings.trainingDays.length > 0) {
      // TODO: Sauvegarder les données et rediriger vers l'écran principal
      console.log('Onboarding complété!', {
        timeSettings,
      });
      router.replace('/');
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-black">
      <ScrollView
        contentContainerClassName="flex-grow px-4 py-8"
        showsVerticalScrollIndicator={false}
      >
        <View className="mb-8">
          <Text className="text-electric-lime text-4xl font-bold mb-2">
            Paramètres Temporels
          </Text>
          <Text className="text-[#999] text-base">
            Définissez la durée de votre challenge et vos jours d'entraînement
          </Text>
        </View>

        <OnboardingCard>
          <Text className="text-white text-xl font-semibold mb-4">
            Durée du Challenge
          </Text>
          <View className="flex-row flex-wrap gap-3 mb-6">
            {DURATION_OPTIONS.map((weeks) => (
              <TouchableOpacity
                key={weeks}
                onPress={() => setTimeSettings({ duration: weeks })}
                className={`px-6 py-3 rounded-xl border-2 ${
                  timeSettings.duration === weeks
                    ? 'bg-electric-lime border-electric-lime'
                    : 'bg-transparent border-[#333]'
                }`}
              >
                <Text
                  className={`text-lg font-semibold ${
                    timeSettings.duration === weeks
                      ? 'text-black'
                      : 'text-white'
                  }`}
                >
                  {weeks} semaines
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </OnboardingCard>

        <OnboardingCard>
          <Text className="text-white text-xl font-semibold mb-4">
            Jours d'Entraînement
          </Text>
          <View className="flex-row flex-wrap gap-3">
            {DAYS_OF_WEEK.map((day, index) => {
              const isSelected = timeSettings.trainingDays.includes(index);
              return (
                <TouchableOpacity
                  key={index}
                  onPress={() => toggleDay(index)}
                  className={`flex-1 min-w-[30%] py-4 rounded-xl border-2 ${
                    isSelected
                      ? 'bg-cyber-violet border-cyber-violet'
                      : 'bg-transparent border-[#333]'
                  }`}
                >
                  <Text
                    className={`text-center font-semibold ${
                      isSelected ? 'text-white' : 'text-[#999]'
                    }`}
                  >
                    {day}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </OnboardingCard>

        <Button
          title="Commencer le Challenge"
          onPress={handleComplete}
          disabled={timeSettings.trainingDays.length === 0}
          className="mt-6"
        />
      </ScrollView>
    </SafeAreaView>
  );
}