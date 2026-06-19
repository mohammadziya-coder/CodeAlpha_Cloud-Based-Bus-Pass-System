// ============================================
// Apply for Pass — Multi-step Form
// ============================================

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import {
  HiOutlineMap,
  HiOutlineTicket,
  HiOutlineCheckCircle,
  HiOutlineCurrencyRupee,
  HiOutlineArrowLeft,
  HiOutlineArrowRight
} from 'react-icons/hi2';

const ApplyPass = () => {
  const [step, setStep] = useState(1);
  const [routes, setRoutes] = useState([]);
  const [selectedRoute, setSelectedRoute] = useState(null);
  const [selectedPassType, setSelectedPassType] = useState('');
  const [pricing, setPricing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchRoutes();
  }, []);

  const fetchRoutes = async () => {
    try {
      const res = await api.get('/routes?active=true');
      setRoutes(res.data.data.routes);
    } catch (error) {
      toast.error('Failed to load routes');
    } finally {
      setLoading(false);
    }
  };

  const fetchPricing = async (routeId, passType) => {
    try {
      const res = await api.get(`/pricing/check?routeId=${routeId}&passType=${passType}`);
      setPricing(res.data.data.pricing);
    } catch (error) {
      setPricing(null);
      toast.error('No pricing available for this combination');
    }
  };

  const handlePassTypeSelect = (type) => {
    setSelectedPassType(type);
    if (selectedRoute) {
      fetchPricing(selectedRoute._id, type);
    }
  };

  const handleSubmit = async () => {
    if (!selectedRoute || !selectedPassType) return;

    setSubmitting(true);
    try {
      await api.post('/passes/apply', {
        routeId: selectedRoute._id,
        passType: selectedPassType
      });
      toast.success('Pass application submitted successfully!');
      navigate('/my-passes');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to apply');
    } finally {
      setSubmitting(false);
    }
  };

  const passTypes = [
    { id: 'monthly', label: 'Monthly Pass', desc: '30 days validity', icon: '📅', color: 'accent-blue' },
    { id: 'student', label: 'Student Pass', desc: '90 days validity • Discounted', icon: '🎓', color: 'accent-green' },
    { id: 'general', label: 'General Pass', desc: '365 days validity', icon: '🎫', color: 'accent-purple' },
  ];

  if (loading) return <LoadingSpinner text="Loading available routes..." />;

  return (
    <div className="max-w-3xl mx-auto space-y-8 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-white">Apply for Bus Pass</h1>
        <p className="text-dark-100 mt-1">Complete the steps below to apply for a new bus pass</p>
      </div>

      {/* Progress Steps */}
      <div className="flex items-center justify-center gap-2">
        {[1, 2, 3].map((s) => (
          <div key={s} className="flex items-center">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold text-sm transition-all duration-300 ${
              step >= s
                ? 'bg-accent-blue text-white shadow-lg shadow-accent-blue/30'
                : 'bg-dark-600 text-dark-200'
            }`}>
              {step > s ? <HiOutlineCheckCircle className="w-5 h-5" /> : s}
            </div>
            {s < 3 && (
              <div className={`w-16 md:w-24 h-0.5 mx-2 transition-all duration-300 ${
                step > s ? 'bg-accent-blue' : 'bg-dark-600'
              }`} />
            )}
          </div>
        ))}
      </div>
      <div className="flex justify-center gap-8 md:gap-16 text-xs text-dark-100">
        <span>Select Route</span>
        <span>Pass Type</span>
        <span>Confirm</span>
      </div>

      {/* Step 1: Select Route */}
      {step === 1 && (
        <div className="space-y-4 animate-slide-up">
          <h2 className="text-lg font-semibold text-white flex items-center gap-2">
            <HiOutlineMap className="w-5 h-5 text-accent-blue" />
            Select Your Route
          </h2>
          <div className="grid gap-3">
            {routes.map((route) => (
              <button
                key={route._id}
                onClick={() => { setSelectedRoute(route); setStep(2); }}
                className={`w-full text-left p-5 rounded-xl border transition-all duration-300 ${
                  selectedRoute?._id === route._id
                    ? 'bg-accent-blue/10 border-accent-blue/30 shadow-lg shadow-accent-blue/10'
                    : 'bg-dark-700/50 border-glass-border hover:bg-dark-600/50 hover:border-dark-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-accent-cyan font-mono font-semibold text-sm">{route.routeNumber}</span>
                    <h3 className="text-white font-semibold mt-1">
                      {route.origin} → {route.destination}
                    </h3>
                    <p className="text-dark-100 text-sm mt-1">
                      {route.stops?.length || 0} stops • {route.distance} km
                    </p>
                  </div>
                  <HiOutlineArrowRight className="w-5 h-5 text-dark-300" />
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Step 2: Select Pass Type */}
      {step === 2 && (
        <div className="space-y-4 animate-slide-up">
          <h2 className="text-lg font-semibold text-white flex items-center gap-2">
            <HiOutlineTicket className="w-5 h-5 text-accent-blue" />
            Choose Pass Type
          </h2>
          <p className="text-dark-100 text-sm">
            Route: <span className="text-accent-cyan">{selectedRoute?.routeNumber}</span> — {selectedRoute?.origin} → {selectedRoute?.destination}
          </p>
          <div className="grid gap-3">
            {passTypes.map((type) => (
              <button
                key={type.id}
                onClick={() => { handlePassTypeSelect(type.id); setStep(3); }}
                className={`w-full text-left p-5 rounded-xl border transition-all duration-300 ${
                  selectedPassType === type.id
                    ? 'bg-accent-blue/10 border-accent-blue/30'
                    : 'bg-dark-700/50 border-glass-border hover:bg-dark-600/50 hover:border-dark-300'
                }`}
              >
                <div className="flex items-center gap-4">
                  <span className="text-3xl">{type.icon}</span>
                  <div>
                    <h3 className="text-white font-semibold">{type.label}</h3>
                    <p className="text-dark-100 text-sm">{type.desc}</p>
                  </div>
                </div>
              </button>
            ))}
          </div>
          <button
            onClick={() => setStep(1)}
            className="btn-ghost flex items-center gap-2"
          >
            <HiOutlineArrowLeft className="w-4 h-4" /> Back to Routes
          </button>
        </div>
      )}

      {/* Step 3: Confirm & Submit */}
      {step === 3 && (
        <div className="space-y-6 animate-slide-up">
          <h2 className="text-lg font-semibold text-white flex items-center gap-2">
            <HiOutlineCheckCircle className="w-5 h-5 text-accent-green" />
            Review & Confirm
          </h2>

          <div className="glass-card p-6 space-y-4">
            <div className="flex justify-between items-center pb-4 border-b border-glass-border">
              <span className="text-dark-100">Route</span>
              <span className="text-white font-semibold">
                {selectedRoute?.routeNumber} — {selectedRoute?.origin} → {selectedRoute?.destination}
              </span>
            </div>
            <div className="flex justify-between items-center pb-4 border-b border-glass-border">
              <span className="text-dark-100">Pass Type</span>
              <span className="text-white font-semibold capitalize">{selectedPassType}</span>
            </div>
            <div className="flex justify-between items-center pb-4 border-b border-glass-border">
              <span className="text-dark-100">Validity</span>
              <span className="text-white font-semibold">{pricing?.validityDays || 30} days</span>
            </div>
            <div className="flex justify-between items-center pt-2">
              <span className="text-dark-100 text-lg">Total Price</span>
              <span className="text-2xl font-bold gradient-text">
                ₹{pricing?.price?.toLocaleString() || '—'}
              </span>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => setStep(2)}
              className="btn-ghost flex items-center gap-2"
            >
              <HiOutlineArrowLeft className="w-4 h-4" /> Back
            </button>
            <button
              id="submit-pass-application"
              onClick={handleSubmit}
              disabled={submitting || !pricing}
              className="btn-primary flex-1 flex items-center justify-center gap-2"
            >
              {submitting ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Submitting...
                </>
              ) : (
                <>
                  <HiOutlineCheckCircle className="w-5 h-5" />
                  Submit Application
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ApplyPass;
