import { AlertTriangle } from 'lucide-react';

export default function RiskBanner({ risks }) {
  if (!risks || risks.length === 0) return null;

  return (
    <div className="alert alert-error">
      <AlertTriangle size={20} />
      <div>
        {risks.map(r => (
          <div key={r.condition}>
            <strong className="capitalize">Hereditary risk: {r.condition}</strong>
            {' '}(found in {r.relatives.join(', ')})
          </div>
        ))}
      </div>
    </div>
  );
}
