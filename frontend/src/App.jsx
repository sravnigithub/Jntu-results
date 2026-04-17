import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, NavLink, Navigate } from 'react-router-dom';
import { LayoutDashboard, Users } from 'lucide-react';
import Dashboard from './components/Dashboard';
import Individual from './components/Individual';

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col">
        {/* Top Navigation */}
        <nav className="glass-nav flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-background font-bold text-xl">
              J
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
              JNTU Dashboard
            </h1>
          </div>
          <div className="flex bg-surface/50 p-1 rounded-xl border border-white/5">
            <NavLink
              to="/dashboard"
              className={({ isActive }) =>
                `flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-primary/20 to-secondary/20 text-white shadow-lg border border-white/10'
                    : 'text-textMuted hover:text-white hover:bg-white/5'
                }`
              }
            >
              <LayoutDashboard size={18} />
              Dashboard
            </NavLink>
            <NavLink
              to="/individual"
              className={({ isActive }) =>
                `flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-primary/20 to-secondary/20 text-white shadow-lg border border-white/10'
                    : 'text-textMuted hover:text-white hover:bg-white/5'
                }`
              }
            >
              <Users size={18} />
              Individual
            </NavLink>
          </div>
        </nav>

        {/* Main Content Area */}
        <main className="flex-1 p-6 relative">
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard/*" element={<Dashboard />} />
            <Route path="/individual" element={<Individual />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;
