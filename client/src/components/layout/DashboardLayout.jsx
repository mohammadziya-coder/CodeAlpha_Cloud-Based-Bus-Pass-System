// ============================================
// Dashboard Layout — Sidebar + Content Wrapper
// ============================================

import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import { useState } from 'react';

const DashboardLayout = () => {
  return (
    <div className="min-h-screen bg-dark-900">
      <Sidebar />

      {/* Main Content */}
      <main className="md:ml-64 min-h-screen transition-all duration-300">
        {/* Top gradient accent line */}
        <div className="h-1 bg-gradient-to-r from-accent-blue via-accent-cyan to-accent-purple" />

        {/* Page Content */}
        <div className="p-4 md:p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default DashboardLayout;
