import React from 'react';
import { View, Text, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useOnboardingStore } from '../../store/onboardingStore';
import { OnboardingCard } from '../../components/OnboardingCard';
import { NumberInput } from '../../components/NumberInput';
import { Button } from '../../components/Button';

export default function PhysicalProfileScreen() {
  const router = useRouter();
  const { physicalProfile, setPhysicalProfile } = useOnboardingStore();

  const handleNext = () => {
    if (
      physicalProfile.weight !== null &&
      physicalProfile.height !== null &&
      physicalProfile.age !== null
    ) {
      router.push('/onboarding/baseline');
    }
  };

  const isComplete =
    physicalProfile.weight !== null &&
    physicalProfile.height !== null &&
    physicalProfile.age !== null;

  return (
    <SafeAreaView className="flex-1 bg-black">
      <ScrollView
        contentContainerClassName="flex-grow px-4 py-8"
        showsVerticalScrollIndicator={false}
      >
        <View className="mb-8">
          <Text className="text-electric-lime text-4xl font-bold mb-2">
            Profil Physique
          </Text>
          <Text className="text-[#999] text-base">
            Ces informations sont cruciales pour calculer votre progression en callisthénie
          </Text>
        </View>

        <OnboardingCard>
          <NumberInput
            label="Poids"
            value={physicalProfile.weight}
            onChange={(value) => setPhysicalProfile({ weight: value })}
            unit="kg"
            placeholder="0"
            min={30}
            max={200}
          />

          <NumberInput
            label="Taille"
            value={physicalProfile.height}
            onChange={(value) => setPhysicalProfile({ height: value })}
            unit="cm"
            placeholder="0"
            min={100}
            max={250}
          />

          <NumberInput
            label="Âge"
            value={physicalProfile.age}
            onChange={(value) => setPhysicalProfile({ age: value })}
            unit="ans"
            placeholder="0"
            min={12}
            max={100}
          />

          <Button
            title="Continuer"
            onPress={handleNext}
            disabled={!isComplete}
            className="mt-4"
          />
        </OnboardingCard>
      </ScrollView>
    </SafeAreaView>
  );
}