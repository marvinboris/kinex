import { create } from 'zustand';

export interface PhysicalProfile {
  weight: number | null; // en kg
  height: number | null; // en cm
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
  duration: number; // en semaines
  trainingDays: number[]; // [0, 2, 4] = lundi, mercredi, vendredi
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
  trainingDays: [0, 2, 4], // lundi, mercredi, vendredi par défaut
};

export const useOnboardingStore = create<OnboardingState>((set) => ({
  physicalProfile: initialPhysicalProfile,
  baseline: initialBaseline,
  goals: initialGoals,
  timeSettings: initialTimeSettings,
  currentStep: 0,
  setPhysicalProfile: (profile) =>
    set((state) => ({
      physicalProfile: { ...state.physicalProfile, ...profile },
    })),
  setBaseline: (baseline) =>
    set((state) => ({
      baseline: { ...state.baseline, ...baseline },
    })),
  setGoals: (goals) =>
    set((state) => ({
      goals: { ...state.goals, ...goals },
    })),
  setTimeSettings: (settings) =>
    set((state) => ({
      timeSettings: { ...state.timeSettings, ...settings },
    })),
  setCurrentStep: (step) => set({ currentStep: step }),
  reset: () =>
    set({
      physicalProfile: initialPhysicalProfile,
      baseline: initialBaseline,
      goals: initialGoals,
      timeSettings: initialTimeSettings,
      currentStep: 0,
    }),
}));