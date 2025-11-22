import { useState } from 'react';
import { SignupForm } from './components/SignupForm';
import { LoginForm } from './components/LoginForm';
import { Dashboard } from './components/Dashboard';
import { useAuth } from './hooks/useAuth';
import './App.css';

function App() {
  const [showSignup, setShowSignup] = useState(true);
  const { user, loading, userProfile } = useAuth();

  const handleToggle = () => setShowSignup((prev) => !prev);

  if (loading) {
    return (
      <div className="app-shell">
        <p>Checking authentication...</p>
      </div>
    );
  }

  if (user && userProfile) {
    return <Dashboard />;
  }

  return (
    <div className="auth-wrapper">
      {showSignup ? (
        <SignupForm onToggleForm={handleToggle} />
      ) : (
        <LoginForm onToggleForm={handleToggle} />
      )}
    </div>
  );
}

export default App;
