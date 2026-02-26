import { useEffect, useState } from 'react';
import { View, Text } from 'react-native';
import { useRouter, useRootNavigation } from 'expo-router';
import { onboarding$ } from '../store/onboardingStore';

export default function Index() {
  const router = useRouter();
  const rootNavigation = useRootNavigation();
  const [isReady, setIsReady] = useState(false);
  const physicalProfile = onboarding$.physicalProfile;

  useEffect(() => {
    if (!rootNavigation?.isReady) return;
    
    setIsReady(true);
    const profile = physicalProfile.get();
    const isProfileComplete =
      profile.weight !== null &&
      profile.height !== null &&
      profile.age !== null;

    if (!isProfileComplete) {
      router.replace('/onboarding');
    } else {
      router.replace('/dashboard');
    }
  }, [rootNavigation?.isReady]);

  if (!isReady) {
    return (
      <View className="flex-1 items-center justify-center bg-black">
        <Text className="text-electric-lime text-2xl font-bold">Kinex</Text>
      </View>
    );
  }

  return null;
}