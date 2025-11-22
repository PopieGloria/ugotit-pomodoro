# Focus Groups - Collaborative Timer Application

A real-time collaborative focus timer application built with React, TypeScript, and Firebase Firestore.

## Features

- **Group Management**: Create groups, generate invite codes, and invite members
- **Group Dashboard**: View all members with presence indicators
- **Collaborative Sessions**: Leader-controlled focus sessions with real-time timer sync
- **Real-time Updates**: All clients see synchronized timer updates using Firestore `onSnapshot` listeners
- **Session State**: Track participant progress, completed cycles, and session status

## Tech Stack

- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **Firebase/Firestore** - Real-time database and sync
- **React Router** - Client-side routing

## Data Schema

### Groups Collection
```typescript
{
  id: string;
  name: string;
  inviteCode: string;
  members: string[];
  currentSessionId: string | null;
  createdAt: number;
  createdBy: string;
}
```

### Sessions Collection
```typescript
{
  id: string;
  groupId: string;
  leaderId: string;
  status: 'idle' | 'running' | 'paused' | 'completed';
  timer: {
    mode: 'focus' | 'shortBreak' | 'longBreak';
    durationMs: number;
    cycleCount: number;
    startedAt: number | null;
    remainingMs: number | null;
  };
  participantsProgress: {
    [userId: string]: {
      status: 'active' | 'inactive';
      completedCycles: number;
      lastActiveAt: number;
    };
  };
  createdAt: number;
  updatedAt: number;
}
```

### Users Collection
```typescript
{
  id: string;
  name: string;
  email: string;
  groups: string[];
  createdAt: number;
}
```

## Setup

1. Install dependencies:
```bash
npm install
```

2. Configure Firebase:
   - Copy `.env.example` to `.env.local`
   - Add your Firebase configuration
   - Or use the Firebase Emulator (default in `.env.local`)

3. Start the development server:
```bash
npm run dev
```

## Firebase Emulator Setup (Recommended for Testing)

1. Install Firebase CLI:
```bash
npm install -g firebase-tools
```

2. Initialize Firebase:
```bash
firebase init emulators
```

3. Start the emulator:
```bash
firebase emulators:start
```

4. The app will automatically connect to the emulator when `VITE_USE_FIREBASE_EMULATOR=true`

## Usage

1. **Login**: Enter your name and email to create a user profile
2. **Create/Join Group**: 
   - Create a new group and share the invite code
   - Or join an existing group using an invite code
3. **Group Dashboard**: 
   - View all members and their presence status
   - See active session details
4. **Start Session** (Group Leader):
   - Click "Start Session"
   - Set focus duration
   - Control timer (start/pause/stop)
5. **Real-time Sync**: All group members see synchronized timer updates

## Testing Multi-Client Sync

To test real-time synchronization across multiple clients:

1. Start the Firebase Emulator
2. Open the app in multiple browser windows/tabs
3. Login with different users in each window
4. Have one user create a group and share the invite code
5. Other users join using the invite code
6. Leader starts a session
7. Observe timer updates syncing across all clients in real-time

## Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
- `npm run type-check` - Run TypeScript type checking

## Architecture

### Firestore Helpers (`/src/lib`)
- `groups.ts` - Group CRUD operations and subscriptions
- `sessions.ts` - Session management and real-time sync
- `users.ts` - User profile management
- `firebase.ts` - Firebase initialization and configuration

### React Hooks (`/src/hooks`)
- `useGroup.ts` - Subscribe to group updates with loading/error states
- `useSession.ts` - Subscribe to session updates with loading/error states

### Components (`/src/components`)
- `Login.tsx` - User authentication flow
- `GroupsList.tsx` - Create/join groups, view all user groups
- `GroupDashboard.tsx` - Group view with members and session controls
- `SessionControls.tsx` - Timer display and leader controls

### Context (`/src/context`)
- `UserContext.tsx` - Global user state management with localStorage persistence

## Error Handling

- All Firestore operations include try-catch blocks
- `onSnapshot` listeners include error callbacks
- UI displays loading states and error messages
- Network errors are gracefully handled with retry logic

## Real-time Synchronization

The app uses Firestore's `onSnapshot` listeners to achieve real-time synchronization:

- Group membership changes sync instantly
- Session timer updates every 100ms on all clients
- Participant presence updates every 5 minutes
- Leader controls (start/pause/stop) propagate immediately

## Future Enhancements

- Authentication with Firebase Auth
- Push notifications for session events
- Session history and analytics
- Custom timer modes and durations
- Mobile app support
- Offline support with Firestore persistence
