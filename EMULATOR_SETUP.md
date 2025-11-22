# Firebase Emulator Setup Guide

This document provides instructions for running and testing the Firebase emulators for local development.

## Prerequisites

- Node.js v18+ installed
- Firebase CLI installed (`npm install -g firebase-tools`)
- Dependencies installed (`npm install`)

## Running Emulators

### Option 1: Start Emulators Only

To start just the emulators without running the app:

```bash
npm run emulators
```

This will start:
- Firebase Auth Emulator on `http://127.0.0.1:9099`
- Firestore Emulator on `http://127.0.0.1:8080`
- Emulator UI on `http://localhost:4000`

Keep this terminal running while developing.

### Option 2: Start App with Emulators

1. In one terminal, start the emulators:
```bash
npm run emulators
```

2. In another terminal, start the dev server:
```bash
npm run dev
```

3. Open `http://localhost:5173` in your browser

The app will automatically connect to the emulators when `VITE_USE_FIREBASE_EMULATOR=true` is set in `.env`.

## Running Tests

### Option 1: Easiest (auto-manages emulators)

```bash
npm run test
```

This command automatically starts the Auth + Firestore emulators, runs the entire test suite, and stops the emulators when finished.

### Option 2: Rules-only suite

```bash
npm run test:rules
```

This is equivalent to `npm run emulators:test` and focuses on the Firestore security rules.

### Option 3: Manual workflow

If you already have emulators running (e.g., while building features), you can run tests directly:

```bash
npm run emulators    # Terminal 1
npm run test:watch   # Terminal 2 (hot reload)
```

This approach avoids restarting emulators between test runs.

## Emulator UI

When emulators are running, access the Emulator UI at:

**http://localhost:4000**

From the UI you can:
- View and manage test users in Auth
- Browse Firestore collections and documents
- View request logs
- Export/import emulator data
- Clear all data

## Emulator Data Persistence

By default, emulator data is not persisted between runs. To persist data:

1. Export data:
```bash
firebase emulators:export ./emulator-data
```

2. Import data on next run:
```bash
firebase emulators:start --import=./emulator-data
```

## Troubleshooting

### Port Already in Use

If you see "Port already in use" errors:

```bash
# Find process using port 8080 (Firestore)
lsof -ti:8080 | xargs kill -9

# Find process using port 9099 (Auth)
lsof -ti:9099 | xargs kill -9

# Find process using port 4000 (UI)
lsof -ti:4000 | xargs kill -9
```

Or use different ports in `firebase.json`.

### Tests Failing to Connect

1. Ensure emulators are running: `npm run emulators`
2. Check that tests can reach `http://127.0.0.1:8080`
3. Verify firestore.rules file exists in project root

### App Not Connecting to Emulators

1. Check `.env` has `VITE_USE_FIREBASE_EMULATOR=true`
2. Restart the dev server after changing `.env`
3. Check browser console for connection errors
4. Verify emulators are running on correct ports

## Testing Security Rules

The project includes comprehensive security rules tests in `tests/firestore.rules.test.ts`.

These tests verify:
- ✅ Unauthenticated access is denied
- ✅ Users can only access their own data
- ✅ Group members can access group data
- ✅ Session participants can access session data

To run security rules tests:

```bash
# Option 1: With emulators running
npm run emulators  # Terminal 1
npm run test:rules # Terminal 2

# Option 2: All-in-one command
npm run emulators:test
```

## Development Workflow

Recommended workflow for local development:

1. **Terminal 1**: Start emulators
   ```bash
   npm run emulators
   ```

2. **Terminal 2**: Start dev server
   ```bash
   npm run dev
   ```

3. **Browser**: Open `http://localhost:5173`

4. **Emulator UI**: Monitor at `http://localhost:4000`

5. Make code changes - the dev server will hot reload

6. Test security rules as needed:
   ```bash
   npm run test:rules
   ```

## Production Deployment

Before deploying to production:

1. Update `.env` with production Firebase credentials
2. Set `VITE_USE_FIREBASE_EMULATOR=false`
3. Test with production Firebase project
4. Deploy security rules:
   ```bash
   firebase deploy --only firestore:rules
   ```
5. Build and deploy app:
   ```bash
   npm run build
   ```

## Additional Resources

- [Firebase Emulator Suite Documentation](https://firebase.google.com/docs/emulator-suite)
- [Firestore Security Rules Documentation](https://firebase.google.com/docs/firestore/security/get-started)
- [Firebase Local Emulator Suite Guide](https://firebase.google.com/docs/emulator-suite/connect_and_prototype)
