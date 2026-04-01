import React from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login    from './components/Auth/Login';
import Signup   from './components/Auth/Signup';
import TaskList from './components/Tasks/TaskList';
import Navbar   from './components/Layout/Navbar';
import './styles/index.css';

// ─── Inner app — renders after auth check ─────────────────────
function AppContent() {
  const { user, loading } = useAuth();
  const [authView, setAuthView] = React.useState('login'); // 'login' | 'signup'

  if (loading) {
    return (
      <div className="loading-screen">
        <p>Loading…</p>
      </div>
    );
  }

  if (!user) {
    return authView === 'login'
      ? <Login onSwitch={() => setAuthView('signup')} />
      : <Signup onSwitch={() => setAuthView('login')} />;
  }

  return (
    <>
      <Navbar />
      <main className="main-container">
        <TaskList />
      </main>
    </>
  );
}

// ─── Root — wraps everything in AuthProvider ──────────────────
export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
