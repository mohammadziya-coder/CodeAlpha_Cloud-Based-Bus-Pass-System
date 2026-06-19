// ============================================
// Admin Dashboard — Analytics & Overview
// ============================================

import { useState, useEffect } from 'react';
import api from '../../services/api';
import StatsCard from '../../components/common/StatsCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import {
  HiOutlineUsers,
  HiOutlineTicket,
  HiOutlineCheckCircle,
  HiOutlineClock,
  HiOutlineXCircle,
  HiOutlineCurrencyRupee,
  HiOutlineMap,
  HiOutlineChartBar
} from 'react-icons/hi2';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await api.get('/admin/stats');
      setStats(res.data.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner text="Loading admin dashboard..." />;
  if (!stats) return <div className="text-dark-100 text-center py-12">Failed to load dashboard data</div>;

  const { stats: s, monthlyRevenue, passTypeDistribution, recentPasses } = stats;

  const pieColors = ['#3b82f6', '#10b981', '#8b5cf6', '#f59e0b'];
  const pieData = passTypeDistribution.map(item => ({
    name: item._id?.charAt(0).toUpperCase() + item._id?.slice(1),
    value: item.count
  }));

  // Custom tooltip for charts
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="glass-card p-3 text-sm">
          <p className="text-white font-semibold">{label}</p>
          {payload.map((entry, idx) => (
            <p key={idx} className="text-dark-100">
              {entry.name}: <span className="text-white font-medium">
                {entry.name === 'revenue' ? `₹${entry.value?.toLocaleString()}` : entry.value}
              </span>
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-white">
          Admin <span className="gradient-text">Dashboard</span>
        </h1>
        <p className="text-dark-100 mt-1">System overview and analytics</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard title="Total Users" value={s.totalUsers} icon={HiOutlineUsers} color="blue" delay={0} />
        <StatsCard title="Active Passes" value={s.activePasses} icon={HiOutlineCheckCircle} color="green" delay={100} />
        <StatsCard title="Pending Requests" value={s.pendingPasses} icon={HiOutlineClock} color="orange" delay={200} />
        <StatsCard title="Total Revenue" value={`₹${s.totalRevenue?.toLocaleString()}`} icon={HiOutlineCurrencyRupee} color="purple" delay={300} />
      </div>

      {/* Second Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatsCard title="Expired Passes" value={s.expiredPasses} icon={HiOutlineXCircle} color="red" delay={400} />
        <StatsCard title="Active Routes" value={s.totalRoutes} icon={HiOutlineMap} color="cyan" delay={500} />
        <StatsCard title="Total Passes" value={s.totalPasses} icon={HiOutlineTicket} color="pink" delay={600} />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Chart */}
        <div className="lg:col-span-2 glass-card p-6">
          <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
            <HiOutlineChartBar className="w-5 h-5 text-accent-blue" />
            Monthly Revenue
          </h3>
          <div className="h-72">
            {monthlyRevenue.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyRevenue}>
                  <defs>
                    <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1a2342" />
                  <XAxis dataKey="month" stroke="#5a6fa0" fontSize={12} />
                  <YAxis stroke="#5a6fa0" fontSize={12} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#3b82f6"
                    fillOpacity={1}
                    fill="url(#revenueGradient)"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-dark-200">
                No revenue data yet
              </div>
            )}
          </div>
        </div>

        {/* Pass Distribution */}
        <div className="glass-card p-6">
          <h3 className="text-lg font-bold text-white mb-6">Pass Distribution</h3>
          <div className="h-60">
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={pieColors[index % pieColors.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-dark-200">
                No pass data yet
              </div>
            )}
          </div>
          {/* Legend */}
          <div className="flex flex-wrap gap-3 justify-center mt-4">
            {pieData.map((entry, idx) => (
              <div key={idx} className="flex items-center gap-2 text-sm">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: pieColors[idx] }} />
                <span className="text-dark-100">{entry.name} ({entry.value})</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="glass-card p-6">
        <h3 className="text-lg font-bold text-white mb-6">Recent Pass Activity</h3>
        {recentPasses?.length > 0 ? (
          <div className="space-y-3">
            {recentPasses.map((pass, idx) => (
              <div
                key={pass._id}
                className="flex items-center justify-between p-4 rounded-xl bg-dark-700/50 border border-glass-border"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-accent-blue/15 flex items-center justify-center">
                    <HiOutlineTicket className="w-5 h-5 text-accent-blue" />
                  </div>
                  <div>
                    <p className="text-white text-sm font-medium">
                      {pass.userId?.name || 'Unknown User'}
                    </p>
                    <p className="text-dark-200 text-xs">
                      {pass.routeId?.routeNumber} • {pass.passType} pass • ₹{pass.price}
                    </p>
                  </div>
                </div>
                <span className={`status-${pass.status}`}>
                  {pass.status.charAt(0).toUpperCase() + pass.status.slice(1)}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-dark-200 text-center py-8">No recent activity</p>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
