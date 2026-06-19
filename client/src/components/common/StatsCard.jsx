// ============================================
// Stats Card — Dashboard Metric Display
// ============================================

const StatsCard = ({ title, value, icon: Icon, color = 'blue', trend, delay = 0 }) => {
  const colorMap = {
    blue: { bg: 'from-accent-blue/20 to-accent-blue/5', icon: 'text-accent-blue', border: 'border-accent-blue/20' },
    cyan: { bg: 'from-accent-cyan/20 to-accent-cyan/5', icon: 'text-accent-cyan', border: 'border-accent-cyan/20' },
    purple: { bg: 'from-accent-purple/20 to-accent-purple/5', icon: 'text-accent-purple', border: 'border-accent-purple/20' },
    green: { bg: 'from-accent-green/20 to-accent-green/5', icon: 'text-accent-green', border: 'border-accent-green/20' },
    orange: { bg: 'from-accent-orange/20 to-accent-orange/5', icon: 'text-accent-orange', border: 'border-accent-orange/20' },
    red: { bg: 'from-accent-red/20 to-accent-red/5', icon: 'text-accent-red', border: 'border-accent-red/20' },
    pink: { bg: 'from-accent-pink/20 to-accent-pink/5', icon: 'text-accent-pink', border: 'border-accent-pink/20' },
  };

  const c = colorMap[color] || colorMap.blue;

  return (
    <div
      className={`glass-card-hover p-6 animate-slide-up`}
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex items-start justify-between mb-4">
        <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${c.bg} flex items-center justify-center`}>
          {Icon && <Icon className={`w-6 h-6 ${c.icon}`} />}
        </div>
        {trend && (
          <span className={`text-xs font-semibold px-2 py-1 rounded-lg ${
            trend > 0 ? 'bg-accent-green/15 text-accent-green' : 'bg-accent-red/15 text-accent-red'
          }`}>
            {trend > 0 ? '+' : ''}{trend}%
          </span>
        )}
      </div>
      <h3 className="text-2xl md:text-3xl font-bold text-white mb-1">
        {typeof value === 'number' ? value.toLocaleString() : value}
      </h3>
      <p className="text-dark-100 text-sm">{title}</p>
    </div>
  );
};

export default StatsCard;
