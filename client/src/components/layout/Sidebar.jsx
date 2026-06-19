// ============================================
// Sidebar — Dashboard Navigation
// ============================================

import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  HiOutlineHome,
  HiOutlineTicket,
  HiOutlinePlusCircle,
  HiOutlineUser,
  HiOutlineUsers,
  HiOutlineMap,
  HiOutlineCurrencyDollar,
  HiOutlineClipboardDocumentCheck,
  HiOutlineChartBar,
  HiOutlineArrowRightOnRectangle,
  HiOutlineBars3,
  HiOutlineXMark
} from 'react-icons/hi2';
import { useState } from 'react';

const Sidebar = () => {
  const { user, isAdmin, logout } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  const userLinks = [
    { to: '/dashboard', icon: HiOutlineHome, label: 'Dashboard' },
    { to: '/apply-pass', icon: HiOutlinePlusCircle, label: 'Apply for Pass' },
    { to: '/my-passes', icon: HiOutlineTicket, label: 'My Passes' },
    { to: '/profile', icon: HiOutlineUser, label: 'Profile' },
  ];

  const adminLinks = [
    { to: '/admin', icon: HiOutlineChartBar, label: 'Dashboard' },
    { to: '/admin/passes', icon: HiOutlineClipboardDocumentCheck, label: 'Manage Passes' },
    { to: '/admin/users', icon: HiOutlineUsers, label: 'Manage Users' },
    { to: '/admin/routes', icon: HiOutlineMap, label: 'Manage Routes' },
    { to: '/admin/pricing', icon: HiOutlineCurrencyDollar, label: 'Manage Pricing' },
  ];

  const links = isAdmin ? adminLinks : userLinks;

  const navLinkClass = (isActive) =>
    `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group ${
      isActive
        ? 'bg-accent-blue/15 text-accent-blue border border-accent-blue/20'
        : 'text-dark-100 hover:bg-glass-hover hover:text-white border border-transparent'
    }`;

  return (
    <>
      {/* Mobile Toggle Button */}
      <button
        id="sidebar-toggle"
        onClick={() => setMobileOpen(!mobileOpen)}
        className="fixed top-4 left-4 z-50 p-2 rounded-xl bg-dark-700 border border-glass-border text-white md:hidden"
      >
        {mobileOpen ? <HiOutlineXMark className="w-6 h-6" /> : <HiOutlineBars3 className="w-6 h-6" />}
      </button>

      {/* Mobile Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 h-full z-40 flex flex-col bg-dark-800 border-r border-glass-border
          transition-all duration-300 ease-in-out
          ${collapsed ? 'w-20' : 'w-64'}
          ${mobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        `}
      >
        {/* Logo Section */}
        <div className="flex items-center gap-3 px-5 py-6 border-b border-glass-border">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-accent-blue to-accent-cyan flex items-center justify-center flex-shrink-0">
            <span className="text-white font-bold text-lg">C</span>
          </div>
          {!collapsed && (
            <div className="animate-fade-in">
              <h1 className="text-white font-bold text-lg leading-tight">CloudPass</h1>
              <p className="text-dark-100 text-xs">Bus Pass System</p>
            </div>
          )}
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          <p className={`text-xs font-semibold text-dark-200 uppercase tracking-wider px-4 mb-3 ${collapsed ? 'text-center' : ''}`}>
            {collapsed ? '•••' : (isAdmin ? 'Admin Panel' : 'Navigation')}
          </p>

          {links.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/dashboard' || to === '/admin'}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) => navLinkClass(isActive)}
            >
              <Icon className="w-5 h-5 flex-shrink-0" />
              {!collapsed && <span className="text-sm font-medium">{label}</span>}
            </NavLink>
          ))}
        </nav>

        {/* Collapse Toggle (desktop only) */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="hidden md:flex items-center justify-center py-3 border-t border-glass-border text-dark-100 hover:text-white transition-colors"
        >
          <HiOutlineBars3 className="w-5 h-5" />
        </button>

        {/* User Section */}
        <div className="px-3 py-4 border-t border-glass-border">
          <div className={`flex items-center gap-3 px-3 py-2 ${collapsed ? 'justify-center' : ''}`}>
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-accent-purple to-accent-pink flex items-center justify-center flex-shrink-0">
              <span className="text-white font-semibold text-sm">
                {user?.name?.charAt(0)?.toUpperCase() || 'U'}
              </span>
            </div>
            {!collapsed && (
              <div className="flex-1 min-w-0 animate-fade-in">
                <p className="text-sm font-medium text-white truncate">{user?.name}</p>
                <p className="text-xs text-dark-100 truncate">{user?.email}</p>
              </div>
            )}
          </div>

          <button
            id="logout-btn"
            onClick={logout}
            className={`mt-2 w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-dark-100 hover:bg-accent-red/10 hover:text-accent-red transition-all duration-300 ${collapsed ? 'justify-center' : ''}`}
          >
            <HiOutlineArrowRightOnRectangle className="w-5 h-5" />
            {!collapsed && <span className="text-sm font-medium">Logout</span>}
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
