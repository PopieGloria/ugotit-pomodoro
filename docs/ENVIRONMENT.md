# Environment configuration

The UI relies on Firebase for presence, chat, and progress tracking. Copy `.env.example` to `.env` and provide the following values before running the app locally or deploying:

| Variable | Purpose |
| --- | --- |
| `VITE_FIREBASE_API_KEY` | Firebase Web API key |
| `VITE_FIREBASE_AUTH_DOMAIN` | Auth domain from the Firebase console |
| `VITE_FIREBASE_PROJECT_ID` | Project identifier |
| `VITE_FIREBASE_STORAGE_BUCKET` | Storage bucket (needed for Firebase app init) |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Messaging sender ID |
| `VITE_FIREBASE_APP_ID` | Firebase Web App ID |
| `VITE_FIREBASE_MEASUREMENT_ID` | (Optional) Analytics measurement ID |
| `VITE_FIREBASE_DATABASE_URL` | Realtime Database URL used as a mirror for presence |

## Presence TTL & reliability

1. Enable [Firestore TTL policies](https://firebase.google.com/docs/firestore/ttl) for the `expiresAt` field on the `presence` collection. Documents will automatically clear after 2 minutes if a client disconnects abruptly.
2. The client also mirrors presence updates to Realtime Database under `presence/{userId}` and registers an `onDisconnect` handler for instant state changes. Ensure the Realtime Database rules allow authenticated writes to that path.

## Local development with emulators

You can use the Firebase emulator suite by pointing the environment variables above to the emulator project and running `firebase emulators:start`. No additional code changes are required; the SDK uses whichever project ID is provided through the env vars.
