import { observable } from '@legendapp/state';
import { useObservable } from '@legendapp/state/react';

export interface PhysicalProfile {
  weight: number | null;
  height: number | null;
  age: number | null;
}

export interface Baseline {
  pushups: number | null;
  pullups: number | null;
  dips: number | null;
  squats: number | null;
}

export interface Goals {
  pushups: number | null;
  pullups: number | null;
  dips: number | null;
  squats: number | null;
}

export interface TimeSettings {
  duration: number;
  trainingDays: number[];
}

interface OnboardingState {
  physicalProfile: PhysicalProfile;
  baseline: Baseline;
  goals: Goals;
  timeSettings: TimeSettings;
  currentStep: number;
  setPhysicalProfile: (profile: Partial<PhysicalProfile>) => void;
  setBaseline: (baseline: Partial<Baseline>) => void;
  setGoals: (goals: Partial<Goals>) => void;
  setTimeSettings: (settings: Partial<TimeSettings>) => void;
  setCurrentStep: (step: number) => void;
  reset: () => void;
}

const initialPhysicalProfile: PhysicalProfile = {
  weight: null,
  height: null,
  age: null,
};

const initialBaseline: Baseline = {
  pushups: null,
  pullups: null,
  dips: null,
  squats: null,
};

const initialGoals: Goals = {
  pushups: null,
  pullups: null,
  dips: null,
  squats: null,
};

const initialTimeSettings: TimeSettings = {
  duration: 6,
  trainingDays: [0, 2, 4],
};

export const onboarding$ = observable<OnboardingState>({
  physicalProfile: initialPhysicalProfile,
  baseline: initialBaseline,
  goals: initialGoals,
  timeSettings: initialTimeSettings,
  currentStep: 0,
  setPhysicalProfile: (profile) => {
    const current = onboarding$.physicalProfile.get();
    onboarding$.physicalProfile.set({ ...current, ...profile });
  },
  setBaseline: (baseline) => {
    const current = onboarding$.baseline.get();
    onboarding$.baseline.set({ ...current, ...baseline });
  },
  setGoals: (goals) => {
    const current = onboarding$.goals.get();
    onboarding$.goals.set({ ...current, ...goals });
  },
  setTimeSettings: (settings) => {
    const current = onboarding$.timeSettings.get();
    onboarding$.timeSettings.set({ ...current, ...settings });
  },
  setCurrentStep: (step) => onboarding$.currentStep.set(step),
  reset: () => {
    onboarding$.physicalProfile.set(initialPhysicalProfile);
    onboarding$.baseline.set(initialBaseline);
    onboarding$.goals.set(initialGoals);
    onboarding$.timeSettings.set(initialTimeSettings);
    onboarding$.currentStep.set(0);
  },
});

export function useOnboardingStore() {
  const store = useObservable(onboarding$);
  return store;
}
