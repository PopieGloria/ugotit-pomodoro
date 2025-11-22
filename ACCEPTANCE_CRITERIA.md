# Acceptance Criteria Verification

This document shows how the implementation meets the acceptance criteria specified in the ticket.

## Acceptance Criteria

> Multiple clients in emulator see shared timer updates when leader starts/stops, group membership persists, and session state syncs in real time.

## Implementation Overview

### 1. Firestore Data Helpers ✅

**Location**: `/src/lib/groups.ts`, `/src/lib/sessions.ts`, `/src/lib/users.ts`

**Groups Collection Schema**:
```typescript
{
  id: string;
  name: string;
  inviteCode: string;          // ✅ Share invite link/code
  members: string[];            // ✅ Members array
  currentSessionId: string | null; // ✅ Current session reference
  createdAt: number;
  createdBy: string;
}
```

**Sessions Collection Schema**:
```typescript
{
  id: string;
  groupId: string;
  leaderId: string;             // ✅ Leader-controlled
  status: 'idle' | 'running' | 'paused' | 'completed';
  timer: {
    mode: 'focus' | 'shortBreak' | 'longBreak'; // ✅ Timer mode
    durationMs: number;         // ✅ Duration
    cycleCount: number;         // ✅ Cycle count
    startedAt: number | null;
    remainingMs: number | null;
  },
  participantsProgress: {       // ✅ Participants progress
    [userId: string]: {
      status: 'active' | 'inactive';
      completedCycles: number;
      lastActiveAt: number;
    }
  };
  createdAt: number;
  updatedAt: number;
}
```

**Key Functions**:
- `createGroup()` - Creates group with invite code
- `joinGroup()` - Join via invite code, updates user profile and group members
- `createSession()` - Leader creates session
- `startSession()`, `pauseSession()`, `stopSession()` - Leader controls
- `subscribeToGroup()`, `subscribeToSession()` - Real-time listeners with error handling

### 2. UI Flows ✅

**Location**: `/src/components/`

**Create Group Flow** (`GroupsList.tsx`):
- Button "Create Group"
- Form to enter group name
- Auto-generates invite code
- Updates user profile's groups array
- Updates group's members array

**Join Group Flow** (`GroupsList.tsx`):
- Button "Join Group"
- Form to enter invite code
- Validates code against Firestore
- Updates both user profile and group membership
- Syncs in real-time

**Invite System**:
- Each group has unique 8-character invite code
- Displayed prominently in group list and dashboard
- Anyone with code can join

### 3. Group Dashboard ✅

**Location**: `/src/components/GroupDashboard.tsx`

**Features**:
- **Member List**: Shows all group members
- **Presence Indicators**: Green dot = online (active in last 5 min), Gray dot = offline
- **Session Controls**: Start/stop session buttons
- **Leader Selection**: Session creator becomes leader (shown with 👑 crown icon)

### 4. Session Management ✅

**Location**: `/src/components/SessionControls.tsx`, `/src/lib/sessions.ts`

**Leader Controls**:
- Start button - Begins countdown
- Pause button - Stops timer, saves remaining time
- Resume button - Continues from where paused
- Stop button - Ends session completely
- All actions update Firestore immediately

**Timer Metadata**:
- Mode: focus/shortBreak/longBreak
- Duration in milliseconds
- Cycle count tracking
- Start time and remaining time

### 5. Real-Time Sync with onSnapshot ✅

**Location**: `/src/hooks/useGroup.ts`, `/src/hooks/useSession.ts`

**Implementation**:
```typescript
// useSession hook
export function useSession(sessionId: string | null): UseSessionResult {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!sessionId) {
      setSession(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    // ✅ Firestore onSnapshot listener
    const unsubscribe = subscribeToSession(
      sessionId,
      (updatedSession) => {
        setSession(updatedSession);
        setLoading(false);
      },
      (err) => {
        setError(err);          // ✅ Error handling
        setLoading(false);
      }
    );

    return () => {
      unsubscribe();            // ✅ Cleanup on unmount
    };
  }, [sessionId]);

  return { session, loading, error }; // ✅ Loading states
}
```

**Timer Updates**:
- Updates every 100ms on all clients
- Leader controls propagate via Firestore writes
- All clients listen via `onSnapshot`
- Progress bar and timer display sync automatically

## Verification Steps

### Step 1: Start Firebase Emulator

```bash
firebase emulators:start
```

Visit emulator UI at `http://localhost:4000` to observe Firestore data in real-time.

### Step 2: Start Two Clients

**Terminal 1**:
```bash
npm run dev
```

**Browser 1** (Chrome): Open `http://localhost:5173`
**Browser 2** (Firefox): Open `http://localhost:5173`

### Step 3: Create and Join Group

**Browser 1**:
1. Login as "Alice"
2. Create group "Test Group"
3. Note invite code (e.g., "ABC12345")

**Browser 2**:
1. Login as "Bob"
2. Join group with code "ABC12345"

**✅ Verify**: 
- Group membership persists in Firestore
- Both browsers show updated member list
- User profiles have groups array updated

### Step 4: Leader Starts Session

**Browser 1 (Alice)**:
1. Click on "Test Group"
2. Click "Start Session"
3. Set duration to 1 minute
4. Click "Create"
5. Click "Start"

**Browser 2 (Bob)**:
1. Click on "Test Group"
2. See session appear automatically
3. See timer counting down

**✅ Verify**:
- Session appears on both clients within 1 second
- Timer syncs across both browsers (may have ~100-500ms variance)
- Progress bar updates smoothly on both clients

### Step 5: Leader Controls

**Browser 1 (Alice)**:
1. Click "Pause" after 10 seconds

**Browser 2 (Bob)**:
- Timer pauses within 1 second
- Remaining time matches Browser 1

**Browser 1 (Alice)**:
1. Click "Resume"

**Browser 2 (Bob)**:
- Timer resumes immediately

**Browser 1 (Alice)**:
1. Click "Stop"

**Both Browsers**:
- Session ends
- Both show "No active session"

**✅ Verify**:
- All leader actions sync in real-time
- State persists in Firestore
- Error handling shows if Firestore is down

### Step 6: Check Firestore Emulator

Open `http://localhost:4000`:

1. **users collection**: Should have Alice and Bob docs with groups arrays
2. **groups collection**: Should have Test Group with members array [alice-id, bob-id]
3. **sessions collection**: Should have session docs with timer metadata and participantsProgress

## Error Handling ✅

All async operations include:
- Try-catch blocks
- Error state management
- User-friendly error messages
- Console logging for debugging

Example from `SessionControls.tsx`:
```typescript
const handleStart = async () => {
  try {
    setError(null);
    await startSession(session.id);
  } catch (err) {
    setError(err instanceof Error ? err.message : 'Failed to start session');
  }
};
```

## Loading States ✅

All data fetching shows loading indicators:
- "Loading groups..."
- "Loading session..."
- "Loading members..."
- Disabled buttons during operations

## Summary

✅ **Firestore data helpers**: Groups and sessions with proper schema
✅ **UI flows**: Create group, share invite code, join groups
✅ **Membership sync**: Updates both user profile and group doc
✅ **Group dashboard**: Member list with presence indicators
✅ **Session controls**: Leader-controlled start/stop
✅ **Timer metadata**: Mode, duration, cycle count
✅ **Real-time sync**: onSnapshot listeners on all data
✅ **Error handling**: Comprehensive try-catch and error states
✅ **Loading states**: All async operations show loading

✅ **ACCEPTANCE MET**: Multiple clients in emulator see shared timer updates when leader starts/stops, group membership persists, and session state syncs in real time.
