# Firebase Auth & Firestore Application

A modern web application built with React, TypeScript, and Firebase featuring authentication and Firestore database with emulator support for local development.

## Features

- ✅ Email/password authentication using Firebase Auth
- ✅ User profile management with Firestore
- ✅ Secure Firestore security rules
- ✅ Firebase emulator support for local development
- ✅ Comprehensive security rules testing
- ✅ TypeScript support
- ✅ Modern React with hooks
- ✅ Responsive UI

## Project Structure

```
.
├── src/
│   ├── components/          # React components
│   │   ├── SignupForm.tsx   # User registration form
│   │   ├── LoginForm.tsx    # User login form
│   │   ├── Dashboard.tsx    # Authenticated user dashboard
│   │   └── Auth.css         # Authentication styles
│   ├── contexts/
│   │   └── AuthContext.tsx  # Authentication context and hooks
│   ├── lib/
│   │   └── firebase.ts      # Firebase initialization with emulator support
│   ├── App.tsx              # Main application component
│   ├── main.tsx             # Application entry point
│   └── index.css            # Global styles
├── tests/
│   └── firestore.rules.test.ts  # Firestore security rules tests
├── firestore.rules          # Firestore security rules
├── firestore.indexes.json   # Firestore indexes configuration
├── firebase.json            # Firebase configuration
├── .env                     # Environment variables (local)
├── .env.example             # Environment variables template
└── package.json
```

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Firebase project (for production) or use emulators for local development

### Installation

1. Clone the repository:

```bash
git clone <repository-url>
cd <repository-directory>
```

2. Install dependencies:

```bash
npm install
```

3. Configure environment variables:

```bash
cp .env.example .env
```

Edit `.env` with your Firebase project credentials. For local development with emulators, you can use the demo values already in `.env`.

### Environment Variables

The application uses the following environment variables:

- `VITE_FIREBASE_API_KEY`: Firebase API key
- `VITE_FIREBASE_AUTH_DOMAIN`: Firebase auth domain
- `VITE_FIREBASE_PROJECT_ID`: Firebase project ID
- `VITE_FIREBASE_STORAGE_BUCKET`: Firebase storage bucket
- `VITE_FIREBASE_MESSAGING_SENDER_ID`: Firebase messaging sender ID
- `VITE_FIREBASE_APP_ID`: Firebase app ID
- `VITE_USE_FIREBASE_EMULATOR`: Set to `true` to use local emulators

**Important:** Never commit your `.env` file with real credentials. Use `.env.example` as a template.

## Local Development

### Running with Firebase Emulators (Recommended)

The project is configured to use Firebase emulators for local development, avoiding the need for a real Firebase project during development.

1. Start the Firebase emulators:

```bash
npm run emulators
```

This will start:
- Auth Emulator on port 9099
- Firestore Emulator on port 8080
- Emulator UI on port 4000

2. In a separate terminal, start the development server:

```bash
npm run dev
```

3. Open your browser to `http://localhost:5173`

The application will automatically connect to the local emulators when `VITE_USE_FIREBASE_EMULATOR=true` is set.

### Emulator UI

When emulators are running, you can access the Emulator UI at `http://localhost:4000` to:
- View and manage auth users
- Browse Firestore data
- Monitor requests
- Export/import emulator data

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
- `npm run test` - Run all tests inside the Firebase emulator suite
- `npm run test:unit` - Run Vitest without emulators (fast feedback)
- `npm run test:watch` - Run tests in watch mode
- `npm run test:rules` - Run only the Firestore security rules tests (with emulators)
- `npm run emulators` - Start Firebase emulators
- `npm run emulators:test` - Alias for running rules tests with emulators

## Testing

### Running Tests

The project includes comprehensive tests for Firestore security rules.

**Easiest way (recommended):**

```bash
npm run test
```

This command automatically starts the Firebase emulators, runs all tests, and cleans up when done.

**Running specific tests:**

```bash
npm run test:rules  # Only Firestore security rules tests
```

**Manual approach (for development):**

1. Start the Firebase emulators (in one terminal):

```bash
npm run emulators
```

2. Run tests in watch mode (in another terminal):

```bash
npm run test:watch
```

### Security Rules Tests

The security rules tests verify:
- ✅ Unauthenticated users cannot read/write any data
- ✅ Users can only read/write their own user document
- ✅ Users cannot access other users' documents
- ✅ Group members can access group documents
- ✅ Session participants can access session documents
- ✅ Access to undefined collections is denied

## Firestore Data Structure

### Users Collection

Each authenticated user has a document in the `users` collection:

```typescript
{
  uid: string;              // User's Firebase Auth UID
  email: string;            // User's email address
  displayName?: string;     // Optional display name
  createdAt: string;        // ISO timestamp of creation
  settings: {
    theme: string;          // UI theme preference
    notifications: boolean; // Notification preferences
  };
  tree: {
    nodes: any[];          // Application-specific tree data
  };
}
```

### Groups Collection (Skeleton)

Future feature for group collaboration:

```typescript
{
  name: string;
  members: string[];       // Array of user UIDs
  // Additional fields as needed
}
```

### Sessions Collection (Skeleton)

Future feature for collaborative sessions:

```typescript
{
  ownerId: string;         // Creator's user UID
  participants: string[];  // Array of participant UIDs
  // Additional fields as needed
}
```

## Security Rules

The Firestore security rules enforce:

1. **Users Collection**: Users can only read/write their own document
2. **Groups Collection**: Only group members can read/write group documents
3. **Sessions Collection**: Only session owner/participants can access sessions
4. **Default Deny**: All other collections deny all access

Rules are defined in `firestore.rules` and tested in `tests/firestore.rules.test.ts`.

## Authentication Flow

1. **Signup**: 
   - User provides email, password, and optional display name
   - Firebase Auth creates the authentication record
   - A user profile document is created in Firestore with default settings

2. **Login**:
   - User provides email and password
   - Firebase Auth validates credentials
   - User profile is fetched from Firestore
   - User is redirected to dashboard

3. **Session Persistence**:
   - Firebase Auth maintains the session
   - AuthContext monitors auth state changes
   - User profile is automatically loaded on app startup

4. **Logout**:
   - Firebase Auth signs out the user
   - Auth state is cleared
   - User is redirected to login screen

## Deployment

### Prerequisites

1. Create a Firebase project at [Firebase Console](https://console.firebase.google.com/)
2. Enable Authentication (Email/Password provider)
3. Create a Firestore database

### Setup

1. Install Firebase CLI:

```bash
npm install -g firebase-tools
```

2. Login to Firebase:

```bash
firebase login
```

3. Initialize your project:

```bash
firebase init
```

Select:
- Firestore
- Hosting (optional)

4. Update `.firebaserc` with your project ID

5. Update `.env` with your production Firebase credentials:

```bash
# Get these from Firebase Console > Project Settings > Your apps
VITE_FIREBASE_API_KEY=your-production-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
VITE_FIREBASE_APP_ID=your-app-id
VITE_USE_FIREBASE_EMULATOR=false
```

6. Deploy Firestore rules:

```bash
firebase deploy --only firestore:rules
```

7. Build and deploy your app:

```bash
npm run build
firebase deploy --only hosting
```

## Security Best Practices

- ✅ Never commit `.env` files with real credentials
- ✅ Use environment variables for all sensitive data
- ✅ Always validate security rules with tests
- ✅ Use Firebase emulators for local development
- ✅ Implement proper authentication checks on all routes
- ✅ Follow the principle of least privilege in security rules
- ✅ Keep Firebase SDK and dependencies up to date

## Troubleshooting

### Emulator Connection Issues

If you see emulator connection warnings:

1. Ensure emulators are running: `npm run emulators`
2. Check that ports 8080, 9099, and 4000 are not in use
3. Verify `VITE_USE_FIREBASE_EMULATOR=true` in `.env`

### Authentication Errors

- Check that Firebase Auth is enabled in your project
- Verify Email/Password provider is enabled
- Check browser console for detailed error messages
- Ensure `.env` variables are correctly set

### Firestore Permission Errors

- Verify security rules are deployed: `firebase deploy --only firestore:rules`
- Check that user is authenticated before accessing Firestore
- Review rules in Firestore console

## Contributing

1. Create a feature branch
2. Make your changes
3. Add tests for new features
4. Ensure all tests pass: `npm run test`
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

For issues and questions:
- Check the [Firebase Documentation](https://firebase.google.com/docs)
- Review existing issues in the repository
- Create a new issue with detailed reproduction steps
