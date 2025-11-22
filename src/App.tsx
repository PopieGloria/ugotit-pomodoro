import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { UserProvider } from './context/UserContext';
import { useUser } from './hooks/useUser';
import { Login } from './components/Login';
import { GroupsList } from './components/GroupsList';
import { GroupDashboard } from './components/GroupDashboard';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useUser();

  if (loading) {
    return <div style={{ padding: '20px' }}>Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/login" />;
  }

  return <>{children}</>;
}

function AppRoutes() {
  const { user, loading } = useUser();

  if (loading) {
    return <div style={{ padding: '20px' }}>Loading...</div>;
  }

  return (
    <Routes>
      <Route
        path="/login"
        element={user ? <Navigate to="/groups" /> : <Login />}
      />
      <Route
        path="/groups"
        element={
          <ProtectedRoute>
            <GroupsList />
          </ProtectedRoute>
        }
      />
      <Route
        path="/groups/:groupId"
        element={
          <ProtectedRoute>
            <GroupDashboard />
          </ProtectedRoute>
        }
      />
      <Route path="/" element={<Navigate to="/groups" />} />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <UserProvider>
        <div style={{ minHeight: '100vh', backgroundColor: '#f5f5f5' }}>
          <AppRoutes />
        </div>
      </UserProvider>
    </BrowserRouter>
  );
}

export default App;
