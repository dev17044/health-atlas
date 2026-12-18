export default function StatCard({ icon: Icon, label, value }) {
  return (
    <div className="card card-tint stat">
      <div className="stat-icon"><Icon size={22} /></div>
      <div>
        <div className="stat-value">{value}</div>
        <div className="muted small">{label}</div>
      </div>
    </div>
  );
}
