# Quick Start Guide

Get up and running with the Focus Groups application in 5 minutes.

## Prerequisites

- Node.js 16+ installed
- npm or yarn package manager

## Installation

```bash
# Install dependencies
npm install

# Install Firebase CLI globally (for emulator)
npm install -g firebase-tools
```

## Running Locally with Emulator

### Step 1: Start Firebase Emulator

In terminal 1:
```bash
firebase emulators:start
```

Expected output:
```
✔  firestore: Firestore Emulator running on http://localhost:8080
✔  Emulator UI running on http://localhost:4000
```

### Step 2: Start Development Server

In terminal 2:
```bash
npm run dev
```

Expected output:
```
  VITE v5.x.x  ready in X ms

  ➜  Local:   http://localhost:5173/
```

### Step 3: Open in Browser

1. Open `http://localhost:5173` in Chrome
2. Open `http://localhost:5173` in Firefox (or Chrome Incognito)

## Quick Test (2 minutes)

### Browser 1 (Alice - Leader)
1. Login: "Alice" / "alice@example.com"
2. Click "Create Group"
3. Enter "Test Group" and click "Create"
4. **Copy the invite code** shown (e.g., "ABC12345")
5. Click on "Test Group" to open dashboard
6. Click "Start Session"
7. Set 1 minute, click "Create"
8. Click "Start" button
9. **Watch timer count down**

### Browser 2 (Bob - Participant)
1. Login: "Bob" / "bob@example.com"
2. Click "Join Group"
3. Enter the invite code from Browser 1
4. Click "Join"
5. Click on "Test Group" to open dashboard
6. **Watch timer sync with Browser 1**

### Success Indicators ✅
- Both browsers show the same countdown timer
- Timer updates in real-time (within ~1 second)
- Progress bar fills on both screens
- Member list shows Alice (👑 leader) and Bob
- Green dots indicate both are online

### Test Leader Controls
In Browser 1:
- Click "Pause" → Both timers pause
- Click "Resume" → Both timers resume
- Click "Stop" → Session ends on both

## Viewing Data in Firestore

Open `http://localhost:4000` in another browser tab:

1. Click "Firestore" tab on the left
2. Expand collections to see:
   - `users` → Alice and Bob with groups arrays
   - `groups` → Test Group with members array
   - `sessions` → Active session with timer state

## Common Commands

```bash
# Development
npm run dev              # Start dev server (port 5173)
npm run build            # Build for production
npm run preview          # Preview production build

# Code Quality
npm run type-check       # TypeScript type checking
npm run lint             # ESLint linting

# Firebase
firebase emulators:start # Start Firestore emulator
```

## Troubleshooting

### Port Already in Use
```bash
# Kill process on port 5173
lsof -ti:5173 | xargs kill -9

# Or change port in vite.config.ts
```

### Emulator Not Starting
```bash
# Initialize Firebase (first time only)
firebase init emulators

# Select: Firestore
# Use default ports: 8080
```

### Timer Not Syncing
1. Check emulator is running (`http://localhost:4000` should load)
2. Check browser console for errors (F12)
3. Verify `.env.local` has `VITE_USE_FIREBASE_EMULATOR=true`
4. Refresh both browsers

### Cannot Join Group
- Invite codes are case-sensitive
- Check the code was copied correctly
- Verify group exists in Firestore emulator UI

## Next Steps

- Read [TESTING.md](TESTING.md) for comprehensive test scenarios
- Read [ARCHITECTURE.md](ARCHITECTURE.md) to understand the codebase
- Read [ACCEPTANCE_CRITERIA.md](ACCEPTANCE_CRITERIA.md) for detailed verification
- Read [README.md](README.md) for full documentation

## Production Deployment

**⚠️ WARNING**: Current setup is for DEVELOPMENT ONLY

Before deploying to production:

1. Create Firebase project at https://console.firebase.google.com
2. Get your Firebase config
3. Update `.env.production` with real credentials
4. Set `VITE_USE_FIREBASE_EMULATOR=false`
5. Implement Firebase Authentication
6. Add proper Firestore security rules
7. Run `npm run build` and deploy

See [README.md](README.md) for detailed production deployment instructions.

## Support

For issues or questions:
- Check browser console for errors
- Check Firebase Emulator UI for data
- Review error messages in the app
- Clear localStorage and refresh
- Restart emulator and dev server
