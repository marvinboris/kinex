import * as Notifications from 'expo-notifications';
import { WorkoutSession } from '../types/workout';
import { Goals } from '../store/onboardingStore';
import { MovementType } from '../types/workout';

// Configuration des notifications
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

const movementNames: Record<MovementType, string> = {
  pushups: 'pompes',
  pullups: 'tractions',
  dips: 'dips',
  squats: 'squats',
  plank: 'gainage',
  lunges: 'fentes',
};

/**
 * Demande les permissions pour les notifications
 */
export async function requestNotificationPermissions(): Promise<boolean> {
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  return finalStatus === 'granted';
}

/**
 * Planifie une notification pour une séance d'entraînement
 */
export async function scheduleWorkoutNotification(
  session: WorkoutSession,
  goals: Goals
): Promise<string> {
  const permissionGranted = await requestNotificationPermissions();
  if (!permissionGranted) {
    console.warn('Permissions de notification non accordées');
    return '';
  }

  // Trouver le mouvement principal avec l'objectif le plus élevé
  const movements: MovementType[] = ['pushups', 'pullups', 'dips', 'squats'];
  let primaryMovement: MovementType = 'pushups';
  let maxGoal = 0;

  movements.forEach((movement) => {
    const goal = goals[movement as keyof Goals] as number;
    if (goal && goal > maxGoal) {
      maxGoal = goal;
      primaryMovement = movement;
    }
  });

  const movementName = movementNames[primaryMovement];
  const sessionType =
    session.type === 'max-test'
      ? 'Test Max'
      : session.type === 'volume'
      ? 'Séance Volume'
      : 'Séance Force';

  // Créer le message de notification
  const messages = [
    `C'est l'heure de tes ${movementName} ! Ta cible de ${maxGoal} reps ne va pas s'atteindre toute seule ! 💪`,
    `Séance ${sessionType} prévue aujourd'hui ! Prêt à repousser tes limites ? 🔥`,
    `Ton objectif de ${maxGoal} ${movementName} t'attend ! C'est parti ! ⚡`,
    `N'oublie pas ta séance d'aujourd'hui ! Chaque répétition compte ! 🚀`,
  ];

  const randomMessage = messages[Math.floor(Math.random() * messages.length)];

  // Planifier la notification 1 heure avant la séance
  const sessionDate = new Date(session.date);
  const notificationDate = new Date(sessionDate.getTime() - 60 * 60 * 1000); // 1h avant

  // Si la date est dans le passé, planifier pour demain à la même heure
  if (notificationDate < new Date()) {
    notificationDate.setDate(notificationDate.getDate() + 1);
  }

  const notificationId = await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Kinex - Séance d\'entraînement',
      body: randomMessage,
      sound: true,
      data: { sessionId: session.id },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: notificationDate,
    },
  });

  return notificationId;
}

/**
 * Planifie toutes les notifications pour un programme
 */
export async function scheduleAllWorkoutNotifications(
  sessions: WorkoutSession[],
  goals: Goals
): Promise<string[]> {
  const notificationIds: string[] = [];

  for (const session of sessions) {
    const id = await scheduleWorkoutNotification(session, goals);
    if (id) {
      notificationIds.push(id);
    }
  }

  return notificationIds;
}

/**
 * Annule toutes les notifications planifiées
 */
export async function cancelAllNotifications(): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
}

/**
 * Annule une notification spécifique
 */
export async function cancelNotification(
  notificationId: string
): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(notificationId);
}