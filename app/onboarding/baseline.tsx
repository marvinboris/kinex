import React from 'react';
import { View, Text, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { onboarding$ } from '../../store/onboardingStore';
import { OnboardingCard } from '../../components/OnboardingCard';
import { NumberInput } from '../../components/NumberInput';
import { Button } from '../../components/Button';
import { MovementIcon } from '../../components/MovementIcon';

export default function BaselineScreen() {
  const router = useRouter();
  const baseline = onboarding$.baseline;
  const setBaseline = onboarding$.setBaseline;

  const b = baseline.get();

  const handleNext = () => {
    if (
      b.pushups !== null &&
      b.pullups !== null &&
      b.dips !== null &&
      b.squats !== null
    ) {
      router.push('/onboarding/goals');
    }
  };

  const isComplete =
    b.pushups !== null &&
    b.pullups !== null &&
    b.dips !== null &&
    b.squats !== null;

  return (
    <SafeAreaView className="flex-1 bg-black">
      <ScrollView
        contentContainerClassName="flex-grow px-4 py-8"
        showsVerticalScrollIndicator={false}
      >
        <View className="mb-8">
          <Text className="text-electric-lime text-4xl font-bold mb-2">
            Évaluation Initiale
          </Text>
          <Text className="text-[#999] text-base">
            Indiquez votre maximum actuel pour chaque mouvement
          </Text>
        </View>

        <OnboardingCard>
          <View className="items-center mb-6">
            <MovementIcon type="pushups" size={64} />
            <Text className="text-white text-xl font-semibold mt-2">Pompes</Text>
          </View>
          <NumberInput
            label="Maximum actuel"
            value={b.pushups}
            onChange={(value) => setBaseline({ pushups: value })}
            unit="répétitions"
            placeholder="0"
            min={0}
            max={200}
          />
        </OnboardingCard>

        <OnboardingCard>
          <View className="items-center mb-6">
            <MovementIcon type="pullups" size={64} />
            <Text className="text-white text-xl font-semibold mt-2">Tractions</Text>
          </View>
          <NumberInput
            label="Maximum actuel"
            value={b.pullups}
            onChange={(value) => setBaseline({ pullups: value })}
            unit="répétitions"
            placeholder="0"
            min={0}
            max={50}
          />
        </OnboardingCard>

        <OnboardingCard>
          <View className="items-center mb-6">
            <MovementIcon type="dips" size={64} />
            <Text className="text-white text-xl font-semibold mt-2">Dips</Text>
          </View>
          <NumberInput
            label="Maximum actuel"
            value={b.dips}
            onChange={(value) => setBaseline({ dips: value })}
            unit="répétitions"
            placeholder="0"
            min={0}
            max={100}
          />
        </OnboardingCard>

        <OnboardingCard>
          <View className="items-center mb-6">
            <MovementIcon type="squats" size={64} />
            <Text className="text-white text-xl font-semibold mt-2">Squats</Text>
          </View>
          <NumberInput
            label="Maximum actuel"
            value={b.squats}
            onChange={(value) => setBaseline({ squats: value })}
            unit="répétitions"
            placeholder="0"
            min={0}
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
