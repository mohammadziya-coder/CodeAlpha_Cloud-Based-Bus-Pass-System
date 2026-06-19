// ============================================
// Manage Pricing — Admin Pricing Management
// ============================================

import { useState, useEffect } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Modal from '../../components/common/Modal';
import {
  HiOutlineCurrencyRupee,
  HiOutlinePlusCircle,
  HiOutlinePencilSquare,
  HiOutlineTrash
} from 'react-icons/hi2';

const ManagePricing = () => {
  const [pricing, setPricing] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPricing, setEditingPricing] = useState(null);
  const [formData, setFormData] = useState({
    routeId: '',
    passType: '',
    price: '',
    validityDays: 30,
    isActive: true
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [pricingRes, routesRes] = await Promise.all([
        api.get('/pricing'),
        api.get('/routes')
      ]);
      setPricing(pricingRes.data.data.pricing);
      setRoutes(routesRes.data.data.routes);
    } catch (error) {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (item = null) => {
    if (item) {
      setEditingPricing(item);
      setFormData({
        routeId: item.routeId?._id || '',
        passType: item.passType,
        price: item.price,
        validityDays: item.validityDays,
        isActive: item.isActive
      });
    } else {
      setEditingPricing(null);
      setFormData({ routeId: '', passType: '', price: '', validityDays: 30, isActive: true });
    }
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = { ...formData, price: parseFloat(formData.price), validityDays: parseInt(formData.validityDays) };

    try {
      if (editingPricing) {
        await api.put(`/pricing/${editingPricing._id}`, payload);
        toast.success('Pricing updated');
      } else {
        await api.post('/pricing', payload);
        toast.success('Pricing created');
      }
      setModalOpen(false);
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save pricing');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this pricing rule?')) return;
    try {
      await api.delete(`/pricing/${id}`);
      toast.success('Pricing deleted');
      fetchData();
    } catch (error) {
      toast.error('Failed to delete');
    }
  };

  const passTypeLabels = { monthly: '📅 Monthly', student: '🎓 Student', general: '🎫 General' };

  if (loading) return <LoadingSpinner text="Loading pricing..." />;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-white">Manage Pricing</h1>
          <p className="text-dark-100 mt-1">{pricing.length} pricing rules</p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="btn-primary flex items-center gap-2 w-fit"
        >
          <HiOutlinePlusCircle className="w-5 h-5" />
          Add Pricing
        </button>
      </div>

      {/* Pricing Table */}
      {pricing.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <HiOutlineCurrencyRupee className="w-16 h-16 text-dark-300 mx-auto mb-4" />
          <p className="text-dark-100">No pricing rules configured</p>
        </div>
      ) : (
        <div className="glass-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-glass-border">
                  <th className="text-left p-4 text-dark-100 text-sm font-semibold">Route</th>
                  <th className="text-left p-4 text-dark-100 text-sm font-semibold">Pass Type</th>
                  <th className="text-left p-4 text-dark-100 text-sm font-semibold">Price</th>
                  <th className="text-left p-4 text-dark-100 text-sm font-semibold">Validity</th>
                  <th className="text-left p-4 text-dark-100 text-sm font-semibold">Status</th>
                  <th className="text-left p-4 text-dark-100 text-sm font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {pricing.map((item) => (
                  <tr key={item._id} className="border-b border-glass-border/50 hover:bg-dark-700/30 transition-colors">
                    <td className="p-4">
                      <span className="text-accent-cyan font-mono text-sm">{item.routeId?.routeNumber}</span>
                      <p className="text-dark-200 text-xs">{item.routeId?.origin} → {item.routeId?.destination}</p>
                    </td>
                    <td className="p-4 text-white text-sm">{passTypeLabels[item.passType] || item.passType}</td>
                    <td className="p-4 text-white font-bold">₹{item.price?.toLocaleString()}</td>
                    <td className="p-4 text-dark-100 text-sm">{item.validityDays} days</td>
                    <td className="p-4">
                      <span className={`text-xs font-semibold px-2 py-1 rounded-lg ${
                        item.isActive ? 'bg-accent-green/15 text-accent-green' : 'bg-accent-red/15 text-accent-red'
                      }`}>
                        {item.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleOpenModal(item)}
                          className="p-2 rounded-lg hover:bg-glass-hover text-dark-100 hover:text-white transition-colors"
                        >
                          <HiOutlinePencilSquare className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(item._id)}
                          className="p-2 rounded-lg hover:bg-accent-red/10 text-dark-100 hover:text-accent-red transition-colors"
                        >
                          <HiOutlineTrash className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add/Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingPricing ? 'Edit Pricing' : 'Add Pricing Rule'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-dark-100 mb-2">Route</label>
            <select
              value={formData.routeId}
              onChange={(e) => setFormData({ ...formData, routeId: e.target.value })}
              className="input-field"
              required
            >
              <option value="">Select a route</option>
              {routes.map(r => (
                <option key={r._id} value={r._id}>{r.routeNumber} — {r.origin} → {r.destination}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-dark-100 mb-2">Pass Type</label>
            <select
              value={formData.passType}
              onChange={(e) => setFormData({ ...formData, passType: e.target.value })}
              className="input-field"
              required
            >
              <option value="">Select pass type</option>
              <option value="monthly">Monthly</option>
              <option value="student">Student</option>
              <option value="general">General</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-dark-100 mb-2">Price (₹)</label>
              <input
                type="number"
                step="1"
                min="0"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                className="input-field"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-dark-100 mb-2">Validity (days)</label>
              <input
                type="number"
                min="1"
                value={formData.validityDays}
                onChange={(e) => setFormData({ ...formData, validityDays: e.target.value })}
                className="input-field"
                required
              />
            </div>
          </div>
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.isActive}
              onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
              className="w-5 h-5 rounded accent-accent-blue"
            />
            <span className="text-white text-sm">Active</span>
          </label>
          <div className="flex gap-3 pt-2">
            <button type="submit" className="btn-primary flex-1">
              {editingPricing ? 'Update Pricing' : 'Create Pricing'}
            </button>
            <button type="button" onClick={() => setModalOpen(false)} className="btn-ghost">Cancel</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ManagePricing;
