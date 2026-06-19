// ============================================
// Manage Users — Admin User Management
// ============================================

import { useState, useEffect } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { HiOutlineMagnifyingGlass, HiOutlineUsers, HiOutlineShieldCheck } from 'react-icons/hi2';

const ManageUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async (page = 1, searchTerm = '') => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 10 });
      if (searchTerm) params.append('search', searchTerm);
      const res = await api.get(`/admin/users?${params}`);
      setUsers(res.data.data.users);
      setPagination(res.data.data.pagination);
    } catch (error) {
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchUsers(1, search);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-white">Manage Users</h1>
          <p className="text-dark-100 mt-1">{pagination.total} registered users</p>
        </div>

        {/* Search */}
        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative">
            <HiOutlineMagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-200" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or email..."
              className="input-field pl-10 w-64"
            />
          </div>
          <button type="submit" className="btn-primary py-2 px-4">Search</button>
        </form>
      </div>

      {/* Users Table */}
      {loading ? (
        <LoadingSpinner text="Loading users..." />
      ) : users.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <HiOutlineUsers className="w-16 h-16 text-dark-300 mx-auto mb-4" />
          <p className="text-dark-100">No users found</p>
        </div>
      ) : (
        <div className="glass-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-glass-border">
                  <th className="text-left p-4 text-dark-100 text-sm font-semibold">User</th>
                  <th className="text-left p-4 text-dark-100 text-sm font-semibold">Email</th>
                  <th className="text-left p-4 text-dark-100 text-sm font-semibold">Phone</th>
                  <th className="text-left p-4 text-dark-100 text-sm font-semibold">Role</th>
                  <th className="text-left p-4 text-dark-100 text-sm font-semibold">Joined</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id} className="border-b border-glass-border/50 hover:bg-dark-700/30 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-accent-blue to-accent-cyan flex items-center justify-center flex-shrink-0">
                          <span className="text-white font-semibold text-sm">
                            {u.name?.charAt(0)?.toUpperCase()}
                          </span>
                        </div>
                        <span className="text-white font-medium text-sm">{u.name}</span>
                      </div>
                    </td>
                    <td className="p-4 text-dark-100 text-sm">{u.email}</td>
                    <td className="p-4 text-dark-100 text-sm">{u.phone || '—'}</td>
                    <td className="p-4">
                      <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-lg ${
                        u.role === 'admin'
                          ? 'bg-accent-orange/15 text-accent-orange'
                          : 'bg-accent-blue/15 text-accent-blue'
                      }`}>
                        <HiOutlineShieldCheck className="w-3.5 h-3.5" />
                        {u.role?.charAt(0).toUpperCase() + u.role?.slice(1)}
                      </span>
                    </td>
                    <td className="p-4 text-dark-100 text-sm">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {pagination.pages > 1 && (
            <div className="flex items-center justify-between p-4 border-t border-glass-border">
              <p className="text-dark-100 text-sm">Page {pagination.page} of {pagination.pages}</p>
              <div className="flex gap-2">
                <button
                  onClick={() => fetchUsers(pagination.page - 1, search)}
                  disabled={pagination.page <= 1}
                  className="btn-ghost text-sm py-1.5 px-3 disabled:opacity-30"
                >
                  Previous
                </button>
                <button
                  onClick={() => fetchUsers(pagination.page + 1, search)}
                  disabled={pagination.page >= pagination.pages}
                  className="btn-ghost text-sm py-1.5 px-3 disabled:opacity-30"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ManageUsers;
