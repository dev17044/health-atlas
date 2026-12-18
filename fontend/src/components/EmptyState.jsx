export default function EmptyState({ icon: Icon, text }) {
  return (
    <div className="empty">
      {Icon && <Icon size={36} />}
      <p>{text}</p>
    </div>
  );
}
