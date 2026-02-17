import { useEffect } from "react";
import { View, Text } from "react-native";
import { useRouter } from "expo-router";
import { useOnboardingStore } from "../store/onboardingStore";

export default function Index() {
  const router = useRouter();
  const { physicalProfile } = useOnboardingStore();

  useEffect(() => {
    const prepare = async () => {
      // Rediriger vers l'onboarding si le profil n'est pas complété
      const isProfileComplete =
        physicalProfile.weight !== null &&
        physicalProfile.height !== null &&
        physicalProfile.age !== null;

      if (!isProfileComplete) {
        router.replace("/onboarding");
      } else {
        // Rediriger vers le dashboard
        router.replace("/dashboard");
      }
    };

    setTimeout(() => {
      prepare();
    }, 2000);
  }, []);

  return (
    <View className="flex-1 items-center justify-center bg-black">
      <Text className="text-electric-lime text-2xl font-bold">Kinex</Text>
    </View>
  );
}
