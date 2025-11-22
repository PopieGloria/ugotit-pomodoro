import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useUser } from '../hooks/useUser';
import { useGroup } from '../hooks/useGroup';
import { useSession } from '../hooks/useSession';
import { getUsersByIds } from '../lib/users';
import { createSession } from '../lib/sessions';
import { SessionControls } from './SessionControls';
import type { User } from '../types';

export function GroupDashboard() {
  const { groupId } = useParams<{ groupId: string }>();
  const navigate = useNavigate();
  const { user } = useUser();
  const { group, loading: groupLoading, error: groupError } = useGroup(groupId || null);
  const { session, loading: sessionLoading, error: sessionError } = useSession(
    group?.currentSessionId || null
  );
  const [members, setMembers] = useState<User[]>([]);
  const [loadingMembers, setLoadingMembers] = useState(false);
  const [showCreateSession, setShowCreateSession] = useState(false);
  const [sessionDuration, setSessionDuration] = useState(25);

  const loadMembers = async () => {
    if (!group) return;

    try {
      setLoadingMembers(true);
      const groupMembers = await getUsersByIds(group.members);
      setMembers(groupMembers);
    } catch (err) {
      console.error('Error loading members:', err);
    } finally {
      setLoadingMembers(false);
    }
  };

  useEffect(() => {
    if (group) {
      loadMembers();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [group]);

  const handleCreateSession = async () => {
    if (!user || !groupId) return;

    try {
      await createSession({
        groupId,
        leaderId: user.id,
        mode: 'focus',
        durationMs: sessionDuration * 60 * 1000,
      });
      setShowCreateSession(false);
    } catch (err) {
      console.error('Error creating session:', err);
    }
  };

  const getPresenceStatus = (member: User): 'online' | 'offline' => {
    if (!session) return 'offline';
    
    const progress = session.participantsProgress[member.id];
    if (!progress) return 'offline';

    const fiveMinutesAgo = Date.now() - 5 * 60 * 1000;
    return progress.lastActiveAt > fiveMinutesAgo ? 'online' : 'offline';
  };

  if (groupLoading) {
    return <div style={{ padding: '20px' }}>Loading group...</div>;
  }

  if (groupError) {
    return (
      <div style={{ padding: '20px', color: 'red' }}>
        Error: {groupError.message}
      </div>
    );
  }

  if (!group) {
    return <div style={{ padding: '20px' }}>Group not found</div>;
  }

  const isLeader = session?.leaderId === user?.id;

  return (
    <div style={{ maxWidth: '1200px', margin: '20px auto', padding: '20px' }}>
      <div style={{ marginBottom: '20px' }}>
        <button
          onClick={() => navigate('/groups')}
          style={{
            padding: '8px 16px',
            backgroundColor: '#6c757d',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            marginBottom: '20px',
          }}
        >
          ← Back to Groups
        </button>
        
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 style={{ margin: '0 0 10px 0' }}>{group.name}</h1>
            <div style={{ fontSize: '14px', color: '#666' }}>
              Invite Code: <strong>{group.inviteCode}</strong>
            </div>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: '20px' }}>
        <div style={{ padding: '20px', border: '1px solid #ddd', borderRadius: '4px', backgroundColor: 'white' }}>
          <h3 style={{ marginTop: 0 }}>Members ({members.length})</h3>
          {loadingMembers ? (
            <div>Loading members...</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {members.map((member) => {
                const status = getPresenceStatus(member);
                return (
                  <div
                    key={member.id}
                    style={{
                      padding: '10px',
                      border: '1px solid #eee',
                      borderRadius: '4px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                    }}
                  >
                    <div
                      style={{
                        width: '10px',
                        height: '10px',
                        borderRadius: '50%',
                        backgroundColor: status === 'online' ? '#28a745' : '#ccc',
                      }}
                      title={status}
                    />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 'bold', fontSize: '14px' }}>
                        {member.name}
                        {member.id === user?.id && ' (You)'}
                        {session && member.id === session.leaderId && ' 👑'}
                      </div>
                      <div style={{ fontSize: '12px', color: '#666' }}>
                        {member.email}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div style={{ padding: '20px', border: '1px solid #ddd', borderRadius: '4px', backgroundColor: 'white' }}>
          <h3 style={{ marginTop: 0 }}>Focus Session</h3>
          
          {sessionLoading && <div>Loading session...</div>}
          
          {sessionError && (
            <div style={{ color: 'red', marginBottom: '20px' }}>
              Error: {sessionError.message}
            </div>
          )}

          {!session && !sessionLoading && (
            <div>
              {showCreateSession ? (
                <div style={{ padding: '20px', border: '1px solid #ddd', borderRadius: '4px', backgroundColor: '#f8f9fa' }}>
                  <h4 style={{ marginTop: 0 }}>Create New Session</h4>
                  <div style={{ marginBottom: '15px' }}>
                    <label style={{ display: 'block', marginBottom: '5px' }}>
                      Duration (minutes):
                    </label>
                    <input
                      type="number"
                      value={sessionDuration}
                      onChange={(e) => setSessionDuration(Number(e.target.value))}
                      min="1"
                      max="120"
                      style={{ width: '100%', padding: '8px', fontSize: '14px' }}
                    />
                  </div>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button
                      onClick={handleCreateSession}
                      style={{
                        padding: '10px 20px',
                        backgroundColor: '#28a745',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer',
                      }}
                    >
                      Create
                    </button>
                    <button
                      onClick={() => setShowCreateSession(false)}
                      style={{
                        padding: '10px 20px',
                        backgroundColor: '#6c757d',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer',
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '40px' }}>
                  <p style={{ color: '#666', marginBottom: '20px' }}>
                    No active session. Start a focus session to work together!
                  </p>
                  <button
                    onClick={() => setShowCreateSession(true)}
                    style={{
                      padding: '12px 24px',
                      backgroundColor: '#007bff',
                      color: 'white',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontSize: '16px',
                    }}
                  >
                    Start Session
                  </button>
                </div>
              )}
            </div>
          )}

          {session && !sessionLoading && (
            <SessionControls
              session={session}
              isLeader={isLeader}
              userId={user?.id || ''}
            />
          )}
        </div>
      </div>
    </div>
  );
}
