const StatsCard = ({ icon: Icon, label, value, color = 'primary', trend }) => {
  const colorClasses = {
    primary: 'from-primary/20 to-primary/5 border-primary/20 text-primary',
    secondary: 'from-secondary/20 to-secondary/5 border-secondary/20 text-secondary',
    accent: 'from-accent/20 to-accent/5 border-accent/20 text-accent',
    danger: 'from-danger/20 to-danger/5 border-danger/20 text-danger',
    info: 'from-info/20 to-info/5 border-info/20 text-info',
  };

  const cls = colorClasses[color] || colorClasses.primary;

  return (
    <div className={`glass-card p-5 bg-gradient-to-br ${cls} border animate-fade-in`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-dark-400 text-xs font-medium uppercase tracking-wider mb-1">{label}</p>
          <p className="text-3xl font-bold text-dark-100">{value}</p>
          {trend && (
            <p className={`text-xs mt-1 font-medium ${trend > 0 ? 'text-primary' : 'text-danger'}`}>
              {trend > 0 ? '↑' : '↓'} {Math.abs(trend)}% from last week
            </p>
          )}
        </div>
        {Icon && (
          <div className={`w-11 h-11 rounded-xl bg-dark-800/50 flex items-center justify-center`}>
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>
    </div>
  );
};

export default StatsCard;
