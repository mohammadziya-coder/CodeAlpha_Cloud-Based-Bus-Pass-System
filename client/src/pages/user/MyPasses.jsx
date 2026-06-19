// ============================================
// My Passes — User Pass List & Detail View
// ============================================

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Modal from '../../components/common/Modal';
import { QRCodeSVG } from 'qrcode.react';
import { jsPDF } from 'jspdf';
import {
  HiOutlineTicket,
  HiOutlineFunnel,
  HiOutlineArrowPath,
  HiOutlineArrowDownTray,
  HiOutlineQrCode,
  HiOutlineClock,
  HiOutlineCalendarDays
} from 'react-icons/hi2';

const MyPasses = () => {
  const [passes, setPasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [selectedPass, setSelectedPass] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchPasses();
  }, []);

  const fetchPasses = async () => {
    try {
      const res = await api.get('/passes/my-passes?limit=50');
      setPasses(res.data.data.passes);
    } catch (error) {
      toast.error('Failed to load passes');
    } finally {
      setLoading(false);
    }
  };

  const handleRenew = async (passId) => {
    try {
      await api.post(`/passes/${passId}/renew`);
      toast.success('Renewal submitted! Awaiting admin approval.');
      fetchPasses();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to renew');
    }
  };

  const handleDownloadPDF = (pass) => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();

    // Header
    doc.setFillColor(10, 14, 26);
    doc.rect(0, 0, pageWidth, 50, 'F');
    doc.setTextColor(59, 130, 246);
    doc.setFontSize(24);
    doc.setFont('helvetica', 'bold');
    doc.text('CloudPass', 20, 25);
    doc.setFontSize(10);
    doc.setTextColor(150, 160, 180);
    doc.text('Digital Bus Pass System', 20, 35);

    // Pass ID badge
    doc.setFillColor(21, 29, 51);
    doc.roundedRect(15, 60, pageWidth - 30, 30, 5, 5, 'F');
    doc.setTextColor(6, 182, 212);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text(`Pass ID: ${pass.passId}`, 25, 78);

    // Status
    const statusColors = {
      active: [16, 185, 129],
      pending: [245, 158, 11],
      expired: [239, 68, 68],
      rejected: [156, 163, 175]
    };
    const sc = statusColors[pass.status] || [156, 163, 175];
    doc.setTextColor(...sc);
    doc.text(pass.status.toUpperCase(), pageWidth - 25, 78, { align: 'right' });

    // Details
    doc.setTextColor(60, 60, 80);
    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    let y = 110;
    const details = [
      ['Route', `${pass.routeId?.routeNumber || 'N/A'} — ${pass.routeId?.origin || ''} → ${pass.routeId?.destination || ''}`],
      ['Pass Type', pass.passType.charAt(0).toUpperCase() + pass.passType.slice(1)],
      ['Price', `INR ${pass.price?.toLocaleString()}`],
      ['Start Date', pass.startDate ? new Date(pass.startDate).toLocaleDateString() : 'Pending'],
      ['Expiry Date', pass.expiryDate ? new Date(pass.expiryDate).toLocaleDateString() : 'Pending'],
      ['Applied On', new Date(pass.appliedAt).toLocaleDateString()],
    ];

    details.forEach(([label, value]) => {
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(100, 100, 120);
      doc.text(label, 25, y);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(40, 40, 60);
      doc.text(value, 80, y);
      y += 12;
    });

    // Footer
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 170);
    doc.text('This is a digitally generated pass. Verify using QR code.', pageWidth / 2, 280, { align: 'center' });
    doc.text(`Generated: ${new Date().toLocaleString()}`, pageWidth / 2, 286, { align: 'center' });

    doc.save(`CloudPass_${pass.passId}.pdf`);
    toast.success('PDF downloaded successfully!');
  };

  const filteredPasses = filter === 'all'
    ? passes
    : passes.filter(p => p.status === filter);

  const statusFilters = ['all', 'active', 'pending', 'expired', 'rejected'];

  if (loading) return <LoadingSpinner text="Loading your passes..." />;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-white">My Passes</h1>
          <p className="text-dark-100 mt-1">{passes.length} total passes</p>
        </div>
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
            {f !== 'all' && (
              <span className="ml-2 text-xs opacity-70">
                ({passes.filter(p => p.status === f).length})
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Passes Grid */}
      {filteredPasses.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <HiOutlineTicket className="w-16 h-16 text-dark-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-white mb-2">No passes found</h3>
          <p className="text-dark-100">
            {filter === 'all' ? 'You haven\'t applied for any passes yet.' : `No ${filter} passes.`}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredPasses.map((pass, idx) => (
            <div
              key={pass._id}
              className="glass-card-hover p-6 animate-slide-up"
              style={{ animationDelay: `${idx * 50}ms` }}
            >
              {/* Pass Header */}
              <div className="flex items-start justify-between mb-4">
                <div>
                  <span className="text-accent-cyan font-mono text-sm font-semibold">{pass.passId}</span>
                  <h3 className="text-white font-semibold mt-1">
                    {pass.routeId?.origin} → {pass.routeId?.destination}
                  </h3>
                </div>
                <span className={`status-${pass.status}`}>
                  {pass.status.charAt(0).toUpperCase() + pass.status.slice(1)}
                </span>
              </div>

              {/* Pass Details */}
              <div className="space-y-2 mb-4">
                <div className="flex items-center gap-2 text-sm text-dark-100">
                  <HiOutlineTicket className="w-4 h-4" />
                  <span className="capitalize">{pass.passType} Pass</span>
                  <span className="text-dark-300">•</span>
                  <span>Route {pass.routeId?.routeNumber}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-dark-100">
                  <HiOutlineCalendarDays className="w-4 h-4" />
                  {pass.startDate ? (
                    <span>
                      {new Date(pass.startDate).toLocaleDateString()} — {new Date(pass.expiryDate).toLocaleDateString()}
                    </span>
                  ) : (
                    <span>Awaiting approval</span>
                  )}
                </div>
                {pass.status === 'active' && pass.expiryDate && (
                  <div className="flex items-center gap-2 text-sm">
                    <HiOutlineClock className="w-4 h-4 text-accent-orange" />
                    <span className="text-accent-orange">
                      {Math.max(0, Math.ceil((new Date(pass.expiryDate) - new Date()) / (1000 * 60 * 60 * 24)))} days remaining
                    </span>
                  </div>
                )}
              </div>

              {/* Price */}
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-glass-border">
                <span className="text-dark-100 text-sm">Price</span>
                <span className="text-white font-bold text-lg">₹{pass.price?.toLocaleString()}</span>
              </div>

              {/* Actions */}
              <div className="flex gap-2 flex-wrap">
                {pass.status === 'active' && (
                  <>
                    <button
                      onClick={() => { setSelectedPass(pass); setShowModal(true); }}
                      className="btn-ghost text-xs flex items-center gap-1.5 py-2 px-3"
                    >
                      <HiOutlineQrCode className="w-4 h-4" /> View QR
                    </button>
                    <button
                      onClick={() => handleDownloadPDF(pass)}
                      className="btn-ghost text-xs flex items-center gap-1.5 py-2 px-3"
                    >
                      <HiOutlineArrowDownTray className="w-4 h-4" /> Download PDF
                    </button>
                  </>
                )}
                {pass.status === 'expired' && (
                  <button
                    onClick={() => handleRenew(pass._id)}
                    className="btn-primary text-xs flex items-center gap-1.5 py-2 px-3"
                  >
                    <HiOutlineArrowPath className="w-4 h-4" /> Renew Pass
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* QR Code Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Pass QR Code"
      >
        {selectedPass && (
          <div className="text-center space-y-4">
            <div className="inline-block p-4 bg-white rounded-2xl">
              <QRCodeSVG
                value={JSON.stringify({
                  passId: selectedPass.passId,
                  userId: selectedPass.userId,
                  passType: selectedPass.passType,
                  route: selectedPass.routeId?.routeNumber,
                  validUntil: selectedPass.expiryDate
                })}
                size={200}
                level="H"
              />
            </div>
            <div>
              <p className="text-accent-cyan font-mono font-semibold">{selectedPass.passId}</p>
              <p className="text-dark-100 text-sm mt-1">
                {selectedPass.routeId?.origin} → {selectedPass.routeId?.destination}
              </p>
              <p className="text-dark-200 text-xs mt-2">
                Scan this QR code for pass verification
              </p>
            </div>
            <button
              onClick={() => handleDownloadPDF(selectedPass)}
              className="btn-primary w-full flex items-center justify-center gap-2"
            >
              <HiOutlineArrowDownTray className="w-5 h-5" />
              Download as PDF
            </button>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default MyPasses;
