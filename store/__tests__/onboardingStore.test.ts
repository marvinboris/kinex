import { onboarding$ } from '../onboardingStore';

describe('onboardingStore', () => {
  beforeEach(() => {
    onboarding$.reset();
  });

  describe('physicalProfile', () => {
    it('should have initial null values', () => {
      const profile = onboarding$.physicalProfile.get();
      expect(profile.weight).toBeNull();
      expect(profile.height).toBeNull();
      expect(profile.age).toBeNull();
    });

    it('should update physical profile', () => {
      onboarding$.setPhysicalProfile({ weight: 75, height: 180, age: 30 });
      const profile = onboarding$.physicalProfile.get();
      expect(profile.weight).toBe(75);
      expect(profile.height).toBe(180);
      expect(profile.age).toBe(30);
    });
  });

  describe('baseline', () => {
    it('should have initial null values', () => {
      const baseline = onboarding$.baseline.get();
      expect(baseline.pushups).toBeNull();
      expect(baseline.pullups).toBeNull();
      expect(baseline.dips).toBeNull();
      expect(baseline.squats).toBeNull();
    });

    it('should update baseline', () => {
      onboarding$.setBaseline({ pushups: 20, pullups: 10, dips: 15, squats: 30 });
      const baseline = onboarding$.baseline.get();
      expect(baseline.pushups).toBe(20);
      expect(baseline.pullups).toBe(10);
      expect(baseline.dips).toBe(15);
      expect(baseline.squats).toBe(30);
    });
  });

  describe('goals', () => {
    it('should have initial null values', () => {
      const goals = onboarding$.goals.get();
      expect(goals.pushups).toBeNull();
      expect(goals.pullups).toBeNull();
      expect(goals.dips).toBeNull();
      expect(goals.squats).toBeNull();
    });

    it('should update goals', () => {
      onboarding$.setGoals({ pushups: 50, pullups: 20, dips: 30, squats: 50 });
      const goals = onboarding$.goals.get();
      expect(goals.pushups).toBe(50);
      expect(goals.pullups).toBe(20);
      expect(goals.dips).toBe(30);
      expect(goals.squats).toBe(50);
    });
  });

  describe('timeSettings', () => {
    it('should have default values', () => {
      const settings = onboarding$.timeSettings.get();
      expect(settings.duration).toBe(6);
      expect(settings.trainingDays).toEqual([0, 2, 4]);
    });

    it('should update time settings', () => {
      onboarding$.setTimeSettings({ duration: 12, trainingDays: [1, 3, 5] });
      const settings = onboarding$.timeSettings.get();
      expect(settings.duration).toBe(12);
      expect(settings.trainingDays).toEqual([1, 3, 5]);
    });
  });

  describe('reset', () => {
    it('should reset all values to initial state', () => {
      onboarding$.setPhysicalProfile({ weight: 75 });
      onboarding$.setBaseline({ pushups: 20 });
      onboarding$.setGoals({ pushups: 50 });
      onboarding$.setTimeSettings({ duration: 12 });
      
      onboarding$.reset();
      
      expect(onboarding$.physicalProfile.get().weight).toBeNull();
      expect(onboarding$.baseline.get().pushups).toBeNull();
      expect(onboarding$.goals.get().pushups).toBeNull();
      expect(onboarding$.timeSettings.get().duration).toBe(6);
    });
  });
});
