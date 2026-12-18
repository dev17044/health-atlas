import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Phone } from 'lucide-react';
import api from '../api';
import Spinner from '../components/Spinner';

export default function EmergencyPage() {
  const { token } = useParams();
  const [info, setInfo] = useState(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    api.get(`/emergency/${token}`)
      .then(res => setInfo(res.data))
      .catch(() => setNotFound(true));
  }, [token]);

  if (notFound) {
    return (
      <div className="emergency-page">
        <div className="emergency-header">Emergency medical info</div>
        <div className="emergency-body">
          <div className="alert alert-warning">This QR code is switched off or no longer valid.</div>
        </div>
      </div>
    );
  }

  if (!info) return <Spinner />;

  return (
    <div className="emergency-page">
      <div className="emergency-header">Emergency medical info</div>

      <div className="emergency-body">
        <div className="card" style={{ textAlign: 'center' }}>
          <h1>{info.name}</h1>
          <div className="blood-badge">{info.bloodGroup || '?'}</div>
          <p className="muted small">Blood group</p>
        </div>

        <div className="card">
          <h2>Allergies</h2>
          <div className="tags">
            {info.allergies?.length ? info.allergies.map(a => <span key={a} className="tag tag-risk">{a}</span>) : <span className="muted">None listed</span>}
          </div>
        </div>

        <div className="card">
          <h2>Current medications</h2>
          <div className="tags">
            {info.medications?.length ? info.medications.map(m => <span key={m} className="tag">{m}</span>) : <span className="muted">None listed</span>}
          </div>
        </div>

        <div className="card">
          <h2>Emergency contact</h2>
          {info.emergencyContact?.phone ? (
            <div className="row between">
              <strong>{info.emergencyContact.name}</strong>
              <a className="btn btn-primary" href={`tel:${info.emergencyContact.phone}`}>
                <Phone size={18} /> {info.emergencyContact.phone}
              </a>
            </div>
          ) : <span className="muted">None listed</span>}
        </div>
      </div>
    </div>
  );
}
