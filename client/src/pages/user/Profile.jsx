// ============================================
// Profile Page — User Profile Management
// ============================================

import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import toast from 'react-hot-toast';
import {
  HiOutlineUser,
  HiOutlineEnvelope,
  HiOutlinePhone,
  HiOutlineLockClosed,
  HiOutlineShieldCheck,
  HiOutlinePencilSquare
} from 'react-icons/hi2';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    phone: user?.phone || ''
  });
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [saving, setSaving] = useState(false);

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.put('/users/profile', profileData);
      updateUser(res.data.data.user);
      toast.success('Profile updated successfully');
      setEditing(false);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    if (passwordData.newPassword.length < 6) {
      toast.error('New password must be at least 6 characters');
      return;
    }

    setSaving(true);
    try {
      await api.put('/users/change-password', {
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword
      });
      toast.success('Password changed successfully');
      setChangingPassword(false);
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to change password');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <h1 className="text-2xl md:text-3xl font-bold text-white">Profile</h1>

      {/* Profile Card */}
      <div className="glass-card p-8">
        {/* Avatar & Name */}
        <div className="flex items-center gap-5 mb-8 pb-6 border-b border-glass-border">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-accent-purple to-accent-pink flex items-center justify-center">
            <span className="text-white font-bold text-3xl">
              {user?.name?.charAt(0)?.toUpperCase()}
            </span>
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">{user?.name}</h2>
            <p className="text-dark-100">{user?.email}</p>
            <span className={`inline-flex items-center gap-1 mt-1 text-xs font-semibold px-2 py-0.5 rounded-lg ${
              user?.role === 'admin'
                ? 'bg-accent-orange/15 text-accent-orange'
                : 'bg-accent-blue/15 text-accent-blue'
            }`}>
              <HiOutlineShieldCheck className="w-3.5 h-3.5" />
              {user?.role?.charAt(0).toUpperCase() + user?.role?.slice(1)}
            </span>
          </div>
        </div>

        {/* Profile Form */}
        {editing ? (
          <form onSubmit={handleProfileUpdate} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-dark-100 mb-2">Full Name</label>
              <input
                type="text"
                value={profileData.name}
                onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                className="input-field"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-dark-100 mb-2">Phone Number</label>
              <input
                type="tel"
                value={profileData.phone}
                onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                className="input-field"
                placeholder="+91 9876543210"
              />
            </div>
            <div className="flex gap-3 pt-2">
              <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2">
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
              <button type="button" onClick={() => setEditing(false)} className="btn-ghost">Cancel</button>
            </div>
          </form>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center gap-3 p-4 rounded-xl bg-dark-700/50">
              <HiOutlineUser className="w-5 h-5 text-accent-blue" />
              <div>
                <p className="text-xs text-dark-200">Full Name</p>
                <p className="text-white font-medium">{user?.name}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-4 rounded-xl bg-dark-700/50">
              <HiOutlineEnvelope className="w-5 h-5 text-accent-cyan" />
              <div>
                <p className="text-xs text-dark-200">Email</p>
                <p className="text-white font-medium">{user?.email}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-4 rounded-xl bg-dark-700/50">
              <HiOutlinePhone className="w-5 h-5 text-accent-green" />
              <div>
                <p className="text-xs text-dark-200">Phone</p>
                <p className="text-white font-medium">{user?.phone || 'Not set'}</p>
              </div>
            </div>
            <button
              onClick={() => setEditing(true)}
              className="btn-ghost flex items-center gap-2 mt-4"
            >
              <HiOutlinePencilSquare className="w-4 h-4" /> Edit Profile
            </button>
          </div>
        )}
      </div>

      {/* Change Password */}
      <div className="glass-card p-8">
        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <HiOutlineLockClosed className="w-5 h-5 text-accent-orange" />
          Change Password
        </h3>

        {changingPassword ? (
          <form onSubmit={handlePasswordChange} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-dark-100 mb-2">Current Password</label>
              <input
                type="password"
                value={passwordData.currentPassword}
                onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                className="input-field"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-dark-100 mb-2">New Password</label>
              <input
                type="password"
                value={passwordData.newPassword}
                onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                className="input-field"
                required
                minLength={6}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-dark-100 mb-2">Confirm New Password</label>
              <input
                type="password"
                value={passwordData.confirmPassword}
                onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                className="input-field"
                required
              />
            </div>
            <div className="flex gap-3 pt-2">
              <button type="submit" disabled={saving} className="btn-primary">
                {saving ? 'Changing...' : 'Change Password'}
              </button>
              <button type="button" onClick={() => setChangingPassword(false)} className="btn-ghost">Cancel</button>
            </div>
          </form>
        ) : (
          <button onClick={() => setChangingPassword(true)} className="btn-ghost flex items-center gap-2">
            <HiOutlineLockClosed className="w-4 h-4" /> Change Password
          </button>
        )}
      </div>
    </div>
  );
};

export default Profile;
