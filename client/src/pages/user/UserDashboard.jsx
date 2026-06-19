// ============================================
// User Dashboard — Overview Page
// ============================================

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import StatsCard from '../../components/common/StatsCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import {
  HiOutlineTicket,
  HiOutlineClock,
  HiOutlineCheckCircle,
  HiOutlineXCircle,
  HiOutlinePlusCircle,
  HiOutlineArrowRight
} from 'react-icons/hi2';

const UserDashboard = () => {
  const { user } = useAuth();
  const [passes, setPasses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPasses();
  }, []);

  const fetchPasses = async () => {
    try {
      const res = await api.get('/passes/my-passes?limit=50');
      setPasses(res.data.data.passes);
    } catch (error) {
      console.error('Error fetching passes:', error);
    } finally {
      setLoading(false);
    }
  };

  const activePasses = passes.filter(p => p.status === 'active');
  const pendingPasses = passes.filter(p => p.status === 'pending');
  const expiredPasses = passes.filter(p => p.status === 'expired');

  if (loading) return <LoadingSpinner text="Loading your dashboard..." />;

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-white">
            Welcome back, <span className="gradient-text">{user?.name?.split(' ')[0]}</span>
          </h1>
          <p className="text-dark-100 mt-1">Here's an overview of your bus passes</p>
        </div>
        <Link
          to="/apply-pass"
          id="apply-pass-btn"
          className="btn-primary flex items-center gap-2 w-fit"
        >
          <HiOutlinePlusCircle className="w-5 h-5" />
          Apply for New Pass
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard title="Total Passes" value={passes.length} icon={HiOutlineTicket} color="blue" delay={0} />
        <StatsCard title="Active Passes" value={activePasses.length} icon={HiOutlineCheckCircle} color="green" delay={100} />
        <StatsCard title="Pending Approval" value={pendingPasses.length} icon={HiOutlineClock} color="orange" delay={200} />
        <StatsCard title="Expired" value={expiredPasses.length} icon={HiOutlineXCircle} color="red" delay={300} />
      </div>

      {/* Recent Passes */}
      <div className="glass-card p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold text-white">Recent Passes</h2>
          <Link to="/my-passes" className="text-accent-blue hover:text-accent-cyan transition-colors text-sm font-medium flex items-center gap-1">
            View All <HiOutlineArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {passes.length === 0 ? (
          <div className="text-center py-12">
            <HiOutlineTicket className="w-16 h-16 text-dark-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-white mb-2">No passes yet</h3>
            <p className="text-dark-100 mb-6">Apply for your first bus pass to get started</p>
            <Link to="/apply-pass" className="btn-primary inline-flex items-center gap-2">
              <HiOutlinePlusCircle className="w-5 h-5" />
              Apply Now
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {passes.slice(0, 5).map((pass, idx) => (
              <Link
                key={pass._id}
                to={`/my-passes`}
                className="flex items-center justify-between p-4 rounded-xl bg-dark-700/50 hover:bg-dark-600/50 border border-glass-border transition-all duration-300 group"
                style={{ animationDelay: `${idx * 50}ms` }}
              >
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                    pass.status === 'active' ? 'bg-accent-green/15' :
                    pass.status === 'pending' ? 'bg-accent-orange/15' :
                    pass.status === 'expired' ? 'bg-accent-red/15' : 'bg-dark-400/50'
                  }`}>
                    <HiOutlineTicket className={`w-5 h-5 ${
                      pass.status === 'active' ? 'text-accent-green' :
                      pass.status === 'pending' ? 'text-accent-orange' :
                      pass.status === 'expired' ? 'text-accent-red' : 'text-dark-200'
                    }`} />
                  </div>
                  <div>
                    <p className="text-white font-medium text-sm">
                      {pass.routeId?.routeNumber} — {pass.routeId?.origin} → {pass.routeId?.destination}
                    </p>
                    <p className="text-dark-100 text-xs mt-0.5">
                      {pass.passId} • {pass.passType.charAt(0).toUpperCase() + pass.passType.slice(1)} Pass
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`status-${pass.status}`}>
                    {pass.status.charAt(0).toUpperCase() + pass.status.slice(1)}
                  </span>
                  <HiOutlineArrowRight className="w-4 h-4 text-dark-300 group-hover:text-accent-blue transition-colors" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default UserDashboard;
