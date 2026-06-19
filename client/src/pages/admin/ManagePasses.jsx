// ============================================
// Manage Passes — Admin Pass Management
// ============================================

import { useState, useEffect } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Modal from '../../components/common/Modal';
import {
  HiOutlineCheckCircle,
  HiOutlineXCircle,
  HiOutlineFunnel,
  HiOutlineEye
} from 'react-icons/hi2';

const ManagePasses = () => {
  const [passes, setPasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('pending');
  const [rejectModal, setRejectModal] = useState({ open: false, passId: null });
  const [rejectReason, setRejectReason] = useState('');
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });

  useEffect(() => {
    fetchPasses();
  }, [filter]);

  const fetchPasses = async (page = 1) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 10 });
      if (filter !== 'all') params.append('status', filter);
      const res = await api.get(`/admin/passes?${params}`);
      setPasses(res.data.data.passes);
      setPagination(res.data.data.pagination);
    } catch (error) {
      toast.error('Failed to load passes');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (passId) => {
    try {
      await api.put(`/admin/passes/${passId}/approve`);
      toast.success('Pass approved successfully');
      fetchPasses(pagination.page);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to approve');
    }
  };

  const handleReject = async () => {
    try {
      await api.put(`/admin/passes/${rejectModal.passId}/reject`, {
        reason: rejectReason
      });
      toast.success('Pass rejected');
      setRejectModal({ open: false, passId: null });
      setRejectReason('');
      fetchPasses(pagination.page);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to reject');
    }
  };

  const statusFilters = ['pending', 'active', 'expired', 'rejected', 'all'];

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-white">Manage Passes</h1>
        <p className="text-dark-100 mt-1">{pagination.total} total passes</p>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 flex-wrap">
        {statusFilters.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 ${
              filter === f
                ? 'bg-accent-blue/15 text-accent-blue border border-accent-blue/30'
                : 'bg-dark-700/50 text-dark-100 border border-glass-border hover:bg-dark-600/50'
            }`}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {/* Passes Table */}
      {loading ? (
        <LoadingSpinner text="Loading passes..." />
      ) : passes.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <p className="text-dark-100">No {filter !== 'all' ? filter : ''} passes found</p>
        </div>
      ) : (
        <div className="glass-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-glass-border">
                  <th className="text-left p-4 text-dark-100 text-sm font-semibold">Pass ID</th>
                  <th className="text-left p-4 text-dark-100 text-sm font-semibold">User</th>
                  <th className="text-left p-4 text-dark-100 text-sm font-semibold">Route</th>
                  <th className="text-left p-4 text-dark-100 text-sm font-semibold">Type</th>
                  <th className="text-left p-4 text-dark-100 text-sm font-semibold">Price</th>
                  <th className="text-left p-4 text-dark-100 text-sm font-semibold">Status</th>
                  <th className="text-left p-4 text-dark-100 text-sm font-semibold">Date</th>
                  <th className="text-left p-4 text-dark-100 text-sm font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {passes.map((pass) => (
                  <tr key={pass._id} className="border-b border-glass-border/50 hover:bg-dark-700/30 transition-colors">
                    <td className="p-4">
                      <span className="text-accent-cyan font-mono text-sm">{pass.passId}</span>
                    </td>
                    <td className="p-4">
                      <div>
                        <p className="text-white text-sm font-medium">{pass.userId?.name}</p>
                        <p className="text-dark-200 text-xs">{pass.userId?.email}</p>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className="text-white text-sm">{pass.routeId?.routeNumber}</span>
                      <p className="text-dark-200 text-xs">{pass.routeId?.origin} → {pass.routeId?.destination}</p>
                    </td>
                    <td className="p-4 text-white text-sm capitalize">{pass.passType}</td>
                    <td className="p-4 text-white text-sm font-medium">₹{pass.price?.toLocaleString()}</td>
                    <td className="p-4">
                      <span className={`status-${pass.status}`}>
                        {pass.status.charAt(0).toUpperCase() + pass.status.slice(1)}
                      </span>
                    </td>
                    <td className="p-4 text-dark-100 text-sm">
                      {new Date(pass.createdAt).toLocaleDateString()}
                    </td>
                    <td className="p-4">
                      {pass.status === 'pending' && (
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleApprove(pass._id)}
                            className="p-2 rounded-lg bg-accent-green/15 text-accent-green hover:bg-accent-green/25 transition-colors"
                            title="Approve"
                          >
                            <HiOutlineCheckCircle className="w-5 h-5" />
                          </button>
                          <button
                            onClick={() => setRejectModal({ open: true, passId: pass._id })}
                            className="p-2 rounded-lg bg-accent-red/15 text-accent-red hover:bg-accent-red/25 transition-colors"
                            title="Reject"
                          >
                            <HiOutlineXCircle className="w-5 h-5" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {pagination.pages > 1 && (
            <div className="flex items-center justify-between p-4 border-t border-glass-border">
              <p className="text-dark-100 text-sm">
                Page {pagination.page} of {pagination.pages}
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => fetchPasses(pagination.page - 1)}
                  disabled={pagination.page <= 1}
                  className="btn-ghost text-sm py-1.5 px-3 disabled:opacity-30"
                >
                  Previous
                </button>
                <button
                  onClick={() => fetchPasses(pagination.page + 1)}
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

      {/* Reject Modal */}
      <Modal
        isOpen={rejectModal.open}
        onClose={() => setRejectModal({ open: false, passId: null })}
        title="Reject Pass Request"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-dark-100 mb-2">Rejection Reason</label>
            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="Enter reason for rejection..."
              rows={3}
              className="input-field resize-none"
            />
          </div>
          <div className="flex gap-3">
            <button onClick={handleReject} className="btn-danger flex-1">Reject Pass</button>
            <button onClick={() => setRejectModal({ open: false, passId: null })} className="btn-ghost">Cancel</button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default ManagePasses;
