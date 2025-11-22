# Testing Guide - Focus Groups Application

## Setup for Testing

### 1. Install Dependencies
```bash
npm install
```

### 2. Start Firebase Emulator

Install Firebase tools globally (if not already installed):
```bash
npm install -g firebase-tools
```

Start the Firestore emulator:
```bash
firebase emulators:start
```

The emulator will start on:
- Firestore: `http://localhost:8080`
- Emulator UI: `http://localhost:4000`

### 3. Start Development Server

In a new terminal:
```bash
npm run dev
```

The app will be available at `http://localhost:5173`

## Testing Multi-Client Real-Time Sync

To verify that the acceptance criteria are met, follow these steps:

### Test 1: Group Creation and Membership

1. **First Client (Browser 1)**:
   - Open `http://localhost:5173` in Chrome
   - Login with name "Alice" and email "alice@example.com"
   - Click "Create Group"
   - Enter group name "Focus Team"
   - Click "Create"
   - Note the invite code displayed (e.g., "ABC12345")

2. **Second Client (Browser 2)**:
   - Open `http://localhost:5173` in Firefox (or Chrome Incognito)
   - Login with name "Bob" and email "bob@example.com"
   - Click "Join Group"
   - Enter the invite code from Browser 1
   - Click "Join"
   - Verify you see the group appear in the list

3. **Verify in Browser 1**:
   - Click on the "Focus Team" group
   - Verify you see both Alice and Bob in the members list
   - Green dot indicates "online" status

✅ **Expected Result**: Group membership persists and syncs across clients

### Test 2: Session Creation and Timer Sync

1. **Leader (Browser 1 - Alice)**:
   - In the group dashboard, click "Start Session"
   - Set duration to 1 minute (for quick testing)
   - Click "Create"
   - Verify session appears with timer showing 01:00

2. **Participant (Browser 2 - Bob)**:
   - The session should automatically appear in the group dashboard
   - Verify the timer shows 01:00
   - Verify you see "Session is being controlled by the leader" message

✅ **Expected Result**: Session state syncs in real-time, both clients see the same session

### Test 3: Leader Controls - Start/Stop

1. **Leader (Browser 1 - Alice)**:
   - Click "Start" button
   - Observe timer counting down

2. **Participant (Browser 2 - Bob)**:
   - Verify timer is also counting down in sync
   - Verify progress bar is filling
   - The countdown should be within ~1 second of Browser 1

3. **Leader (Browser 1 - Alice)**:
   - Click "Pause" after 10 seconds
   - Verify timer pauses

4. **Participant (Browser 2 - Bob)**:
   - Verify timer also pauses
   - Verify remaining time matches Browser 1

5. **Leader (Browser 1 - Alice)**:
   - Click "Resume"
   - Wait for timer to count down

6. **Both Clients**:
   - Observe timer counting down in sync
   - Verify progress bar updates

7. **Leader (Browser 1 - Alice)**:
   - Click "Stop"

8. **Both Clients**:
   - Verify session ends
   - Verify "No active session" message appears

✅ **Expected Result**: Leader controls (start/stop/pause) sync instantly across all clients

### Test 4: Multiple Groups and Sessions

1. **Third Client (Browser 3)**:
   - Open `http://localhost:5173` in Safari
   - Login with name "Charlie" and email "charlie@example.com"
   - Create a new group "Study Group"

2. **Browser 2 (Bob)**:
   - Navigate back to groups list
   - Join "Study Group" using the invite code
   - Verify you see both groups

3. **Browser 3 (Charlie)**:
   - Go to "Study Group" dashboard
   - Start a new session (2 minutes)
   - Start the timer

4. **Browser 2 (Bob)**:
   - Navigate to "Study Group"
   - Verify timer is running
   - Navigate back to "Focus Team"
   - Verify previous session is completed (or start a new one)

✅ **Expected Result**: Multiple groups can have independent sessions

### Test 5: Participant Progress Tracking

1. **Leader starts a session**:
   - Start any session with any duration

2. **Verify Participants Section**:
   - Both clients should see "Participants" section at the bottom
   - Each participant listed with green dot (active)
   - Cycles count shown (starts at 0)

3. **Participant goes offline**:
   - Close Browser 2
   - Wait 5+ minutes (or temporarily modify the 5-minute threshold in code)
   - Browser 1 should show Bob's dot as gray (offline)

✅ **Expected Result**: Participant progress updates and presence indicators work

## Firestore Emulator UI Verification

While testing, you can also verify data in the Firestore Emulator UI:

1. Open `http://localhost:4000`
2. Click on "Firestore" tab
3. Verify collections:
   - `users`: Should see Alice, Bob, Charlie with their groups array
   - `groups`: Should see "Focus Team" and "Study Group" with members arrays
   - `sessions`: Should see session documents with timer state, participantsProgress

## Testing Checklist

- [ ] Multiple clients can create and join groups
- [ ] Invite codes work correctly
- [ ] Group membership persists in Firestore
- [ ] User profile (groups array) updates when joining
- [ ] Group dashboard shows all members
- [ ] Presence indicators show online/offline status
- [ ] Leader can create sessions
- [ ] Session appears on all clients in real-time
- [ ] Leader can start timer
- [ ] Timer syncs across all clients (within ~1 second)
- [ ] Leader can pause timer
- [ ] Pause syncs across all clients
- [ ] Leader can resume timer
- [ ] Resume syncs across all clients
- [ ] Leader can stop session
- [ ] Stop syncs and ends session for all clients
- [ ] Progress bar updates in real-time
- [ ] Participant progress tracks active users
- [ ] Loading states display correctly
- [ ] Error states display correctly
- [ ] Multiple groups can coexist independently

## Known Limitations

1. **Authentication**: Uses simple localStorage-based user IDs. In production, implement Firebase Authentication.
2. **Presence**: Uses 5-minute activity threshold. Consider using Firebase Realtime Database presence system for more accurate presence.
3. **Permissions**: Current Firestore rules allow all read/write. Implement proper security rules in production.
4. **Timer Precision**: ~100ms update interval. May drift slightly over long durations.

## Production Deployment

Before deploying to production:

1. Set up Firebase project
2. Update `.env.local` with production Firebase config
3. Set `VITE_USE_FIREBASE_EMULATOR=false`
4. Implement proper Firestore security rules
5. Add Firebase Authentication
6. Set up hosting (Firebase Hosting, Vercel, Netlify, etc.)

## Troubleshooting

**Timer not syncing**:
- Check Firestore emulator is running
- Check browser console for errors
- Verify `VITE_USE_FIREBASE_EMULATOR=true` in `.env.local`

**Cannot join group**:
- Verify invite code is correct (case-sensitive)
- Check Firestore emulator UI to see if group exists

**Member list not updating**:
- Refresh the page
- Check browser console for onSnapshot errors
- Verify Firestore connection

**Build errors**:
- Run `npm run type-check` to see TypeScript errors
- Run `npm run lint` to see ESLint errors
- Clear node_modules and reinstall: `rm -rf node_modules && npm install`
