import { useAuth } from '../hooks/useAuth';
import './Auth.css';

export const Dashboard = () => {
  const { user, userProfile, logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  if (!user || !userProfile) {
    return <div>Loading...</div>;
  }

  return (
    <div className="dashboard">
      <h2>Dashboard</h2>
      <div className="user-info">
        <h3>User Profile</h3>
        <p><strong>UID:</strong> {userProfile.uid}</p>
        <p><strong>Email:</strong> {userProfile.email}</p>
        {userProfile.displayName && (
          <p><strong>Display Name:</strong> {userProfile.displayName}</p>
        )}
        <p><strong>Created At:</strong> {new Date(userProfile.createdAt).toLocaleString()}</p>
        
        <h4>Settings</h4>
        <p><strong>Theme:</strong> {userProfile.settings.theme}</p>
        <p><strong>Notifications:</strong> {userProfile.settings.notifications ? 'Enabled' : 'Disabled'}</p>
        
        <h4>Tree</h4>
        <p><strong>Nodes:</strong> {userProfile.tree.nodes.length}</p>
      </div>

      <button className="logout-button" onClick={handleLogout}>
        Logout
      </button>
    </div>
  );
};
