import React from 'react';
import { View, Text, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { onboarding$ } from '../../store/onboardingStore';
import { OnboardingCard } from '../../components/OnboardingCard';
import { NumberInput } from '../../components/NumberInput';
import { Button } from '../../components/Button';
import { MovementIcon } from '../../components/MovementIcon';

export default function GoalsScreen() {
  const router = useRouter();
  const goals = onboarding$.goals;
  const baseline = onboarding$.baseline;
  const setGoals = onboarding$.setGoals;

  const g = goals.get();
  const b = baseline.get();

  const handleNext = () => {
    if (
      g.pushups !== null &&
      g.pullups !== null &&
      g.dips !== null &&
      g.squats !== null
    ) {
      router.push('/onboarding/time-settings');
    }
  };

  const isComplete =
    g.pushups !== null &&
    g.pullups !== null &&
    g.dips !== null &&
    g.squats !== null;

  return (
    <SafeAreaView className="flex-1 bg-black">
      <ScrollView
        contentContainerClassName="flex-grow px-4 py-8"
        showsVerticalScrollIndicator={false}
      >
        <View className="mb-8">
          <Text className="text-electric-lime text-4xl font-bold mb-2">
            Définir vos Objectifs
          </Text>
          <Text className="text-[#999] text-base">
            Choisissez vos cibles pour chaque mouvement
          </Text>
        </View>

        <OnboardingCard>
          <View className="items-center mb-6">
            <MovementIcon type="pushups" size={64} />
            <Text className="text-white text-xl font-semibold mt-2">Pompes</Text>
            {b.pushups !== null && (
              <Text className="text-[#999] text-sm mt-1">
                Actuel: {b.pushups} répétitions
              </Text>
            )}
          </View>
          <NumberInput
            label="Objectif"
            value={g.pushups}
            onChange={(value) => setGoals({ pushups: value })}
            unit="répétitions"
            placeholder="0"
            min={b.pushups || 0}
            max={200}
          />
        </OnboardingCard>

        <OnboardingCard>
          <View className="items-center mb-6">
            <MovementIcon type="pullups" size={64} />
            <Text className="text-white text-xl font-semibold mt-2">Tractions</Text>
            {b.pullups !== null && (
              <Text className="text-[#999] text-sm mt-1">
                Actuel: {b.pullups} répétitions
              </Text>
            )}
          </View>
          <NumberInput
            label="Objectif"
            value={g.pullups}
            onChange={(value) => setGoals({ pullups: value })}
            unit="répétitions"
            placeholder="0"
            min={b.pullups || 0}
            max={50}
          />
        </OnboardingCard>

        <OnboardingCard>
          <View className="items-center mb-6">
            <MovementIcon type="dips" size={64} />
            <Text className="text-white text-xl font-semibold mt-2">Dips</Text>
            {b.dips !== null && (
              <Text className="text-[#999] text-sm mt-1">
                Actuel: {b.dips} répétitions
              </Text>
            )}
          </View>
          <NumberInput
            label="Objectif"
            value={g.dips}
            onChange={(value) => setGoals({ dips: value })}
            unit="répétitions"
            placeholder="0"
            min={b.dips || 0}
            max={100}
          />
        </OnboardingCard>

        <OnboardingCard>
          <View className="items-center mb-6">
            <MovementIcon type="squats" size={64} />
            <Text className="text-white text-xl font-semibold mt-2">Squats</Text>
            {b.squats !== null && (
              <Text className="text-[#999] text-sm mt-1">
                Actuel: {b.squats} répétitions
              </Text>
            )}
          </View>
          <NumberInput
            label="Objectif"
            value={g.squats}
            onChange={(value) => setGoals({ squats: value })}
            unit="répétitions"
            placeholder="0"
            min={b.squats || 0}
            max={300}
          />
        </OnboardingCard>

        <Button
          title="Continuer"
          onPress={handleNext}
          disabled={!isComplete}
          className="mt-4"
        />
      </ScrollView>
    </SafeAreaView>
  );
}
