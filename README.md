# Kinex - Calisthenics Training App

A React Native (Expo) app for calisthenics training with progressive workout programs.

## Features

- **Onboarding**: Physical profile, baseline assessment, goal setting, schedule configuration
- **Workout Programs**: Auto-generated progressive calisthenics programs
- **Training Sessions**: Exercise tracking with rest timers, failure handling, and progress visualization
- **Progress Tracking**: Real-time progress toward goals for each movement

## Tech Stack

- **Framework**: Expo SDK 54 with React Native
- **State Management**: Legend App State (@legendapp/state)
- **Navigation**: Expo Router (file-based routing)
- **Styling**: Tailwind CSS with NativeWind
- **Testing**: Jest with ts-jest

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Expo CLI

### Installation

```bash
npm install
```

### Development

```bash
# Start web
npm run web

# Start iOS
npm run ios

# Start Android
npm run android
```

### Testing

```bash
# Run tests
npm test

# Run tests with coverage
npm run test:coverage
```

### Build

```bash
# Build Android release APK
npm run android:build
```

The APK will be at: `android/app/build/outputs/apk/release/app-release.apk`

## Project Structure

```
app/                    # Expo Router pages
  onboarding/          # Onboarding flow screens
  dashboard.tsx        # Main dashboard
  workout-player.tsx   # Workout session screen
components/            # Reusable UI components
store/                 # State management (Legend State)
services/              # Business logic (WorkoutGenerator)
types/                 # TypeScript types
```

## Scripts

| Script | Description |
|--------|-------------|
| `npm run web` | Start web development |
| `npm run android:build` | Build Android release APK |
| `npm test` | Run tests |
| `npm run test:coverage` | Run tests with coverage |
| `npm run release:minor` | Bump minor version |

## License

MIT
