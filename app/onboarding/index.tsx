import { useEffect } from 'react';
import { useRouter } from 'expo-router';

export default function OnboardingIndex() {
  const router = useRouter();

  useEffect(() => {
    // Rediriger vers le premier écran d'onboarding
    router.replace('/onboarding/physical-profile');
  }, []);

  return null;
}