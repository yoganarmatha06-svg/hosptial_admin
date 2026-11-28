export default function StatCard({
  title,
  value,
  trend,
  trendPositive = false,
  icon: Icon,
  tone = 'slate',
}) {
  return (
    <div className="stat-card">
      <div className="stat-card-content">
        <div className="stat-card-label">{title}</div>
        <div className="stat-card-value">{value}</div>
        {trend && (
          <div className={`stat-card-trend ${trendPositive ? 'positive' : ''}`}>
            <span>{trend}</span>
          </div>
        )}
      </div>
      {Icon && (
        <div className={`stat-card-icon ${tone}`}>
          <Icon size={22} />
        </div>
      )}
    </div>
  );
}
