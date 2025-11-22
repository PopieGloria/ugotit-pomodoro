import { initializeApp, type FirebaseApp } from 'firebase/app'
import { getFirestore, type Firestore } from 'firebase/firestore'
import { getDatabase, type Database } from 'firebase/database'

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
  databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL,
}

const requiredKeys: (keyof typeof firebaseConfig)[] = ['apiKey', 'projectId', 'appId']
const hasFirebaseConfig = requiredKeys.every((key) => Boolean(firebaseConfig[key]))

let app: FirebaseApp | null = null
let firestore: Firestore | null = null
let realtimeDb: Database | null = null

if (hasFirebaseConfig) {
  app = initializeApp(firebaseConfig)
  firestore = getFirestore(app)
  realtimeDb = getDatabase(app)
}

export const firebaseApp = app
export { firestore, realtimeDb, firebaseConfig }
export const isFirebaseEnabled = Boolean(app)
