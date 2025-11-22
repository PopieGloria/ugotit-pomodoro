import { useState, useEffect, useCallback } from 'react';
import { startSession, pauseSession, stopSession, updateParticipantProgress } from '../lib/sessions';
import type { Session } from '../types';

interface SessionControlsProps {
  session: Session;
  isLeader: boolean;
  userId: string;
}

export function SessionControls({ session, isLeader, userId }: SessionControlsProps) {
  const [currentTime, setCurrentTime] = useState(Date.now());
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(Date.now());
    }, 100);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (userId && session.id) {
      updateParticipantProgress(session.id, userId, {
        status: 'active',
      }).catch((err) => {
        console.error('Error updating participant progress:', err);
      });
    }
  }, [session.id, userId]);

  const getRemainingTime = useCallback(() => {
    if (session.status === 'running' && session.timer.startedAt) {
      const elapsed = currentTime - session.timer.startedAt;
      const remaining = session.timer.durationMs - elapsed;
      return Math.max(0, remaining);
    }
    
    if (session.timer.remainingMs !== null) {
      return session.timer.remainingMs;
    }
    
    return session.timer.durationMs;
  }, [session, currentTime]);

  const formatTime = (ms: number): string => {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  const handleStart = async () => {
    try {
      setError(null);
      await startSession(session.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to start session');
    }
  };

  const handlePause = async () => {
    try {
      setError(null);
      const remaining = getRemainingTime();
      await pauseSession(session.id, remaining);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to pause session');
    }
  };

  const handleStop = async () => {
    try {
      setError(null);
      await stopSession(session.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to stop session');
    }
  };

  const remainingMs = getRemainingTime();
  const progress = ((session.timer.durationMs - remainingMs) / session.timer.durationMs) * 100;

  return (
    <div>
      <div style={{ marginBottom: '20px' }}>
        <div style={{ fontSize: '14px', color: '#666', marginBottom: '10px' }}>
          Mode: <strong style={{ textTransform: 'capitalize' }}>{session.timer.mode}</strong>
          {' | '}
          Cycle: <strong>{session.timer.cycleCount}</strong>
          {' | '}
          Status: <strong style={{ textTransform: 'capitalize' }}>{session.status}</strong>
        </div>
        
        <div
          style={{
            fontSize: '48px',
            fontWeight: 'bold',
            textAlign: 'center',
            fontFamily: 'monospace',
            marginBottom: '20px',
            color: remainingMs === 0 ? '#dc3545' : '#000',
          }}
        >
          {formatTime(remainingMs)}
        </div>

        <div
          style={{
            width: '100%',
            height: '20px',
            backgroundColor: '#e9ecef',
            borderRadius: '10px',
            overflow: 'hidden',
            marginBottom: '20px',
          }}
        >
          <div
            style={{
              width: `${progress}%`,
              height: '100%',
              backgroundColor: session.status === 'running' ? '#28a745' : '#6c757d',
              transition: 'width 0.1s linear',
            }}
          />
        </div>
      </div>

      {error && (
        <div style={{ padding: '10px', backgroundColor: '#f8d7da', color: '#721c24', borderRadius: '4px', marginBottom: '20px' }}>
          {error}
        </div>
      )}

      {isLeader ? (
        <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
          {session.status === 'idle' && (
            <button
              onClick={handleStart}
              style={{
                padding: '12px 24px',
                backgroundColor: '#28a745',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '16px',
              }}
            >
              Start
            </button>
          )}

          {session.status === 'running' && (
            <button
              onClick={handlePause}
              style={{
                padding: '12px 24px',
                backgroundColor: '#ffc107',
                color: '#000',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '16px',
              }}
            >
              Pause
            </button>
          )}

          {session.status === 'paused' && (
            <button
              onClick={handleStart}
              style={{
                padding: '12px 24px',
                backgroundColor: '#28a745',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '16px',
              }}
            >
              Resume
            </button>
          )}

          {(session.status === 'running' || session.status === 'paused') && (
            <button
              onClick={handleStop}
              style={{
                padding: '12px 24px',
                backgroundColor: '#dc3545',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '16px',
              }}
            >
              Stop
            </button>
          )}
        </div>
      ) : (
        <div style={{ textAlign: 'center', padding: '20px', backgroundColor: '#f8f9fa', borderRadius: '4px' }}>
          <p style={{ margin: 0, color: '#666' }}>
            Session is being controlled by the leader
          </p>
        </div>
      )}

      <div style={{ marginTop: '30px', paddingTop: '20px', borderTop: '1px solid #ddd' }}>
        <h4 style={{ marginTop: 0 }}>Participants</h4>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {Object.entries(session.participantsProgress).map(([participantId, progress]) => {
            const isActive = Date.now() - progress.lastActiveAt < 5 * 60 * 1000;
            return (
              <div
                key={participantId}
                style={{
                  padding: '10px',
                  border: '1px solid #eee',
                  borderRadius: '4px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div
                    style={{
                      width: '10px',
                      height: '10px',
                      borderRadius: '50%',
                      backgroundColor: isActive ? '#28a745' : '#ccc',
                    }}
                  />
                  <span>{participantId === userId ? 'You' : participantId.slice(0, 8)}</span>
                </div>
                <div style={{ fontSize: '14px', color: '#666' }}>
                  Cycles: {progress.completedCycles}
                </div>
              </div>
            );
          })}
          {Object.keys(session.participantsProgress).length === 0 && (
            <div style={{ color: '#666', textAlign: 'center', padding: '20px' }}>
              No active participants yet
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
