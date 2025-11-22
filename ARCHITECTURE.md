# Architecture Overview

## Technology Stack

- **Frontend**: React 18 + TypeScript
- **Build Tool**: Vite 5
- **Database**: Firebase Firestore
- **Routing**: React Router v6
- **State Management**: React Context + Hooks
- **Styling**: Inline styles

## Project Structure

```
/src
├── /components          # React UI components
│   ├── Login.tsx           # User login/registration
│   ├── GroupsList.tsx      # List, create, join groups
│   ├── GroupDashboard.tsx  # Group view with members
│   └── SessionControls.tsx # Timer display and controls
├── /context             # React Context providers
│   └── UserContext.tsx     # Global user state
├── /hooks               # Custom React hooks
│   ├── useGroup.ts         # Real-time group subscription
│   ├── useSession.ts       # Real-time session subscription
│   └── useUser.ts          # User context hook
├── /lib                 # Business logic and Firestore helpers
│   ├── firebase.ts         # Firebase initialization
│   ├── groups.ts           # Group CRUD operations
│   ├── sessions.ts         # Session management
│   └── users.ts            # User profile management
├── /types               # TypeScript type definitions
│   └── index.ts            # All interfaces and types
├── App.tsx              # Main app component with routing
├── main.tsx             # App entry point
└── index.css            # Global styles
```

## Data Flow

### 1. User Authentication Flow
```
User → Login.tsx → getOrCreateUser() → Firestore users collection
                → UserContext → localStorage (persistence)
```

### 2. Group Creation Flow
```
User → GroupsList → createGroup() → {
  1. Create group doc in Firestore
  2. Generate unique invite code (nanoid)
  3. Update user's groups array
  4. Return group object
}
```

### 3. Join Group Flow
```
User → GroupsList → joinGroup(inviteCode) → {
  1. Query Firestore for group by inviteCode
  2. Add user to group.members array
  3. Add group to user.groups array
  4. Return updated group
}
```

### 4. Real-Time Session Sync Flow
```
Leader Actions                    Firestore                   All Clients
─────────────────                ──────────                  ────────────
startSession()    ──────────────> session.status = 'running' ────────────> useSession hook
                                  session.timer.startedAt      (onSnapshot)
                                                               ↓
pauseSession()    ──────────────> session.status = 'paused'  ────────────> Update UI
                                  session.timer.remainingMs    ↓
                                                               SessionControls.tsx
stopSession()     ──────────────> session.status = 'completed'────────────> Render timer
                                  group.currentSessionId = null
```

## Real-Time Synchronization

### onSnapshot Listeners

All real-time updates use Firestore's `onSnapshot` API:

**Group Subscription** (`useGroup.ts`):
```typescript
const unsubscribe = onSnapshot(
  doc(db, 'groups', groupId),
  (snapshot) => {
    if (snapshot.exists()) {
      callback(snapshot.data() as Group);
    }
  },
  (error) => onError(error)
);
```

**Session Subscription** (`useSession.ts`):
```typescript
const unsubscribe = onSnapshot(
  doc(db, 'sessions', sessionId),
  (snapshot) => {
    if (snapshot.exists()) {
      callback(snapshot.data() as Session);
    }
  },
  (error) => onError(error)
);
```

### Timer Synchronization

**Leader Side**:
1. User clicks "Start"
2. `startSession()` writes to Firestore:
   - `status: 'running'`
   - `timer.startedAt: Date.now()`
3. Firestore update propagates to all listeners

**Participant Side**:
1. `onSnapshot` receives update
2. `useSession` hook updates local state
3. `SessionControls` component re-renders
4. Timer calculated as: `durationMs - (Date.now() - startedAt)`
5. Updates every 100ms via `setInterval`

**Result**: All clients show synchronized countdown within ~100-500ms latency

## State Management

### Global State (UserContext)
- Current user object
- Persisted to localStorage
- Loaded on app mount
- Used for authentication and authorization

### Component State
- Groups list (local cache)
- Form inputs (create/join group)
- Loading and error states

### Real-Time State (Firestore)
- Group membership
- Session state
- Timer progress
- Participant activity

## Component Hierarchy

```
App (BrowserRouter)
├── UserProvider (Context)
│   ├── AppRoutes
│   │   ├── Route: /login → Login
│   │   ├── Route: /groups → GroupsList
│   │   │   └── GroupsList
│   │   │       ├── Create Group Form
│   │   │       ├── Join Group Form
│   │   │       └── Group Cards (clickable)
│   │   └── Route: /groups/:id → GroupDashboard
│   │       └── GroupDashboard
│   │           ├── useGroup (real-time)
│   │           ├── useSession (real-time)
│   │           ├── Members Sidebar
│   │           │   ├── Presence Indicators
│   │           │   └── Member List
│   │           └── Session Panel
│   │               ├── Create Session Form
│   │               └── SessionControls (if active)
│   │                   ├── Timer Display
│   │                   ├── Progress Bar
│   │                   ├── Leader Buttons (conditional)
│   │                   └── Participants List
```

## Key Design Decisions

### 1. Firestore Document Structure
- **Denormalized**: Members array in groups, groups array in users
- **Trade-off**: Fast reads, slower writes, potential inconsistency
- **Justification**: Read-heavy workload, acceptable for small-medium groups

### 2. Timer Implementation
- **Client-side calculation**: Each client calculates remaining time
- **Server time reference**: Uses `startedAt` timestamp from Firestore
- **Trade-off**: Relies on client clocks being reasonably accurate
- **Justification**: Avoids constant Firestore writes, smooth UI updates

### 3. Presence System
- **Simple heartbeat**: Update `lastActiveAt` on session join
- **5-minute threshold**: Users inactive >5 min shown as offline
- **Trade-off**: Not real-time, doesn't detect browser close immediately
- **Justification**: Sufficient for use case, avoids Firebase Realtime DB dependency

### 4. Leader Model
- **Single leader**: Session creator is the only controller
- **No handoff**: Leader cannot transfer control
- **Trade-off**: Inflexible, leader leaving breaks session
- **Justification**: Simpler implementation, clear responsibility

### 5. No Backend
- **Pure client-side**: All logic in React + Firestore
- **Security rules**: Relies on Firestore rules (currently open for demo)
- **Trade-off**: Limited validation, potential security risks
- **Justification**: Faster development, suitable for prototype/MVP

## Scalability Considerations

### Current Limitations
- No pagination for groups or members
- All members loaded into memory
- No indexes on Firestore queries
- No caching beyond React state

### Scaling Solutions (Future)
1. **Add Firestore indexes** for inviteCode queries
2. **Paginate member lists** for large groups (>100 members)
3. **Implement Firebase Auth** for proper security
4. **Add Firestore security rules** to restrict access
5. **Use Cloud Functions** for server-side validation
6. **Add Redis/caching layer** for frequently accessed data
7. **Implement optimistic updates** to reduce perceived latency

## Security Notes (IMPORTANT)

⚠️ **Current implementation is for DEMO purposes only**

**Security Issues**:
- No authentication (users create IDs locally)
- Firestore rules allow all read/write
- No input validation on server
- No rate limiting
- Invite codes are not encrypted

**Production Checklist**:
- [ ] Implement Firebase Authentication
- [ ] Write strict Firestore security rules
- [ ] Validate all inputs server-side (Cloud Functions)
- [ ] Add rate limiting
- [ ] Encrypt sensitive data
- [ ] Add user permissions (admin, member, viewer)
- [ ] Implement audit logging

## Testing Strategy

### Manual Testing (Current)
- Multiple browser windows
- Firebase Emulator
- Real-time observation

### Automated Testing (Future)
- Unit tests for helpers (Jest + Firebase test utils)
- Integration tests for components (React Testing Library)
- E2E tests for flows (Playwright or Cypress)
- Load testing for Firestore (Artillery or k6)

## Performance Optimizations

### Implemented
- Memoized timer calculations
- Efficient re-renders with React hooks
- onSnapshot listeners only when needed
- Unsubscribe on component unmount

### Future Optimizations
- Virtual scrolling for large lists
- Debounce Firestore writes
- Bundle splitting with dynamic imports
- CDN for static assets
- Service worker for offline support

## Deployment

### Development
```bash
npm run dev              # Vite dev server
firebase emulators:start # Firestore emulator
```

### Production Build
```bash
npm run build           # TypeScript + Vite build
firebase deploy         # Deploy to Firebase Hosting
```

### Environment Variables
- `.env.local` - Local development (emulator)
- `.env.production` - Production Firebase config

## Error Handling Strategy

### Levels
1. **Network errors**: Try-catch on all Firestore calls
2. **Validation errors**: Check inputs before operations
3. **Not found errors**: Handle missing docs gracefully
4. **Permission errors**: Display user-friendly messages

### User Experience
- Loading spinners during async operations
- Error messages in red with clear text
- Retry buttons where appropriate
- Fallback to cached data when possible

## Future Enhancements

1. **Authentication**: Firebase Auth with email/Google login
2. **Notifications**: Push notifications for session events
3. **History**: View past sessions and statistics
4. **Analytics**: Track focus time, completion rates
5. **Custom timers**: Multiple timer presets
6. **Breaks**: Auto-transition to break after focus period
7. **Sounds**: Audio alerts for timer completion
8. **Themes**: Dark mode and custom colors
9. **Mobile**: React Native app
10. **Integrations**: Calendar, Slack, Discord webhooks
