const colors = {
  approved: 'success',
  pending: 'warning',
  rejected: 'error',
  revoked: 'error',
  risk: 'error',
  info: 'info',
};

export default function StatusBadge({ status, children }) {
  const type = colors[status] || 'info';
  return (
    <span className={`badge badge-${type}`}>
      <span className="dot" />
      <span className="capitalize">{children || status}</span>
    </span>
  );
}
