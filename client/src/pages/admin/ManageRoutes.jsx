// ============================================
// Manage Routes — Admin Route Management
// ============================================

import { useState, useEffect } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Modal from '../../components/common/Modal';
import {
  HiOutlineMap,
  HiOutlinePlusCircle,
  HiOutlinePencilSquare,
  HiOutlineTrash
} from 'react-icons/hi2';

const ManageRoutes = () => {
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRoute, setEditingRoute] = useState(null);
  const [formData, setFormData] = useState({
    routeNumber: '',
    origin: '',
    destination: '',
    stops: '',
    distance: '',
    isActive: true
  });

  useEffect(() => {
    fetchRoutes();
  }, []);

  const fetchRoutes = async () => {
    try {
      const res = await api.get('/routes');
      setRoutes(res.data.data.routes);
    } catch (error) {
      toast.error('Failed to load routes');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (route = null) => {
    if (route) {
      setEditingRoute(route);
      setFormData({
        routeNumber: route.routeNumber,
        origin: route.origin,
        destination: route.destination,
        stops: route.stops?.join(', ') || '',
        distance: route.distance,
        isActive: route.isActive
      });
    } else {
      setEditingRoute(null);
      setFormData({ routeNumber: '', origin: '', destination: '', stops: '', distance: '', isActive: true });
    }
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      ...formData,
      stops: formData.stops ? formData.stops.split(',').map(s => s.trim()).filter(Boolean) : [],
      distance: parseFloat(formData.distance)
    };

    try {
      if (editingRoute) {
        await api.put(`/routes/${editingRoute._id}`, payload);
        toast.success('Route updated successfully');
      } else {
        await api.post('/routes', payload);
        toast.success('Route created successfully');
      }
      setModalOpen(false);
      fetchRoutes();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save route');
    }
  };

  const handleDelete = async (routeId) => {
    if (!confirm('Are you sure you want to delete this route?')) return;
    try {
      await api.delete(`/routes/${routeId}`);
      toast.success('Route deleted');
      fetchRoutes();
    } catch (error) {
      toast.error('Failed to delete route');
    }
  };

  if (loading) return <LoadingSpinner text="Loading routes..." />;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-white">Manage Routes</h1>
          <p className="text-dark-100 mt-1">{routes.length} routes configured</p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="btn-primary flex items-center gap-2 w-fit"
        >
          <HiOutlinePlusCircle className="w-5 h-5" />
          Add Route
        </button>
      </div>

      {/* Routes Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {routes.map((route, idx) => (
          <div
            key={route._id}
            className="glass-card-hover p-6 animate-slide-up"
            style={{ animationDelay: `${idx * 50}ms` }}
          >
            <div className="flex items-start justify-between mb-3">
              <div>
                <span className="text-accent-cyan font-mono font-semibold text-sm">{route.routeNumber}</span>
                <h3 className="text-white font-semibold mt-1">
                  {route.origin} → {route.destination}
                </h3>
              </div>
              <span className={`text-xs font-semibold px-2 py-1 rounded-lg ${
                route.isActive
                  ? 'bg-accent-green/15 text-accent-green'
                  : 'bg-accent-red/15 text-accent-red'
              }`}>
                {route.isActive ? 'Active' : 'Inactive'}
              </span>
            </div>

            <div className="space-y-2 mb-4">
              <p className="text-dark-100 text-sm">
                <span className="text-dark-200">Distance:</span> {route.distance} km
              </p>
              {route.stops?.length > 0 && (
                <p className="text-dark-100 text-sm">
                  <span className="text-dark-200">Stops:</span> {route.stops.join(' → ')}
                </p>
              )}
            </div>

            <div className="flex gap-2 pt-3 border-t border-glass-border">
              <button
                onClick={() => handleOpenModal(route)}
                className="btn-ghost text-xs flex items-center gap-1.5 py-2 px-3"
              >
                <HiOutlinePencilSquare className="w-4 h-4" /> Edit
              </button>
              <button
                onClick={() => handleDelete(route._id)}
                className="text-xs flex items-center gap-1.5 py-2 px-3 rounded-xl text-accent-red hover:bg-accent-red/10 transition-colors"
              >
                <HiOutlineTrash className="w-4 h-4" /> Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add/Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingRoute ? 'Edit Route' : 'Add New Route'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-dark-100 mb-2">Route Number</label>
            <input
              type="text"
              value={formData.routeNumber}
              onChange={(e) => setFormData({ ...formData, routeNumber: e.target.value })}
              placeholder="e.g., R-106"
              className="input-field"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-dark-100 mb-2">Origin</label>
              <input
                type="text"
                value={formData.origin}
                onChange={(e) => setFormData({ ...formData, origin: e.target.value })}
                placeholder="Starting point"
                className="input-field"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-dark-100 mb-2">Destination</label>
              <input
                type="text"
                value={formData.destination}
                onChange={(e) => setFormData({ ...formData, destination: e.target.value })}
                placeholder="End point"
                className="input-field"
                required
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-dark-100 mb-2">Stops (comma-separated)</label>
            <input
              type="text"
              value={formData.stops}
              onChange={(e) => setFormData({ ...formData, stops: e.target.value })}
              placeholder="Stop 1, Stop 2, Stop 3"
              className="input-field"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-dark-100 mb-2">Distance (km)</label>
              <input
                type="number"
                step="0.1"
                value={formData.distance}
                onChange={(e) => setFormData({ ...formData, distance: e.target.value })}
                placeholder="15.5"
                className="input-field"
                required
              />
            </div>
            <div className="flex items-end">
              <label className="flex items-center gap-3 cursor-pointer p-3">
                <input
                  type="checkbox"
                  checked={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  className="w-5 h-5 rounded accent-accent-blue"
                />
                <span className="text-white text-sm">Active</span>
              </label>
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="submit" className="btn-primary flex-1">
              {editingRoute ? 'Update Route' : 'Create Route'}
            </button>
            <button type="button" onClick={() => setModalOpen(false)} className="btn-ghost">Cancel</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ManageRoutes;
