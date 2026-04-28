import { Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Sidebar from './components/Sidebar';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Tasks from './pages/Tasks';
import UsersPage from './pages/Users';
import ActivityLogs from './pages/ActivityLogs';

import { useState } from 'react';
import { Menu } from 'lucide-react';

const AppLayout = ({ children }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="app-layout">
      {/* Mobile Topbar */}
      <div className="mobile-topbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button className="btn-icon" onClick={() => setIsSidebarOpen(true)} style={{ background: 'transparent', border: 'none', color: 'var(--text-primary)' }}>
            <Menu size={24} />
          </button>
          <div style={{ fontWeight: 800, fontSize: 20, letterSpacing: '-0.5px' }}>Taskify</div>
        </div>
      </div>

      {/* Sidebar overlay for mobile */}
      {isSidebarOpen && (
        <div className="mobile-overlay" onClick={() => setIsSidebarOpen(false)} />
      )}

      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
      <main className="main-content">
        {children}
      </main>
    </div>
  );
};

const AppRoutes = () => {
  const { user } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <Login />} />
      <Route path="/register" element={user ? <Navigate to="/dashboard" /> : <Register />} />

      <Route path="/dashboard" element={
        <ProtectedRoute>
          <AppLayout>
            <Dashboard />
          </AppLayout>
        </ProtectedRoute>
      } />

      <Route path="/tasks" element={
        <ProtectedRoute>
          <AppLayout>
            <Tasks />
          </AppLayout>
        </ProtectedRoute>
      } />

      <Route path="/users" element={
        <ProtectedRoute adminOnly>
          <AppLayout>
            <UsersPage />
          </AppLayout>
        </ProtectedRoute>
      } />

      <Route path="/logs" element={
        <ProtectedRoute adminOnly>
          <AppLayout>
            <ActivityLogs />
          </AppLayout>
        </ProtectedRoute>
      } />

      <Route path="*" element={<Navigate to={user ? '/dashboard' : '/login'} />} />
    </Routes>
  );
};

const App = () => (
  <AuthProvider>
    <AppRoutes />
    <Toaster
      position="top-right"
      toastOptions={{
        style: {
          background: '#1a1a28',
          color: '#f0f0ff',
          border: '1px solid rgba(255,255,255,0.07)',
          borderRadius: 10,
          fontSize: 14,
        },
        success: { iconTheme: { primary: '#22c55e', secondary: '#1a1a28' } },
        error: { iconTheme: { primary: '#ef4444', secondary: '#1a1a28' } },
      }}
    />
  </AuthProvider>
);

export default App;
