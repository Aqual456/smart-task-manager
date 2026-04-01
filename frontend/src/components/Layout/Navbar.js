import React from 'react';
import { useAuth } from '../../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <span className="navbar-logo">✓</span>
        <span className="navbar-title">TaskFlow</span>
      </div>
      <div className="navbar-right">
        <span className="navbar-user">Hello, {user?.name}</span>
        <button className="btn btn-sm" onClick={logout}>Sign out</button>
      </div>
    </nav>
  );
}
