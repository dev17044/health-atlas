import { useEffect, useState } from 'react';
import { Stethoscope } from 'lucide-react';
import api, { getError } from '../../api';
import { useToast } from '../../context/ToastContext';
import { formatDate } from '../../utils/helpers';
import PageHeader from '../../components/PageHeader';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';
import Spinner from '../../components/Spinner';

export default function Doctors() {
  const [list, setList] = useState(null);
  const { showToast } = useToast();

  function load() {
    api.get('/patient/access')
      .then(res => setList(res.data))
      .catch(err => showToast(getError(err), 'error'));
  }

  useEffect(() => { load(); }, []);

  async function respond(id, action) {
    if (action === 'revoke' && !window.confirm('Stop this doctor from seeing your records?')) return;
    try {
      await api.patch(`/patient/access/${id}`, { action });
      showToast('Done');
      load();
    } catch (err) {
      showToast(getError(err), 'error');
    }
  }

  if (!list) return <Spinner />;

  const pending = list.filter(a => a.status === 'pending');
  const approved = list.filter(a => a.status === 'approved');
  const history = list.filter(a => a.status === 'rejected' || a.status === 'revoked');

  return (
    <>
      <PageHeader title="Doctors" subtitle="Only approved doctors can see your records." />

      <div className="stack">
        <div className="card">
          <h2>Waiting for your answer</h2>
          {pending.length === 0 && <EmptyState text="No pending requests." />}
          {pending.map(a => (
            <div key={a._id} className="row between" style={{ padding: '10px 0' }}>
              <div>
                <strong>Dr. {a.doctor?.name}</strong>
                <div className="muted small">License {a.doctor?.licenseNumber} · asked on {formatDate(a.createdAt)}</div>
              </div>
              <div className="row">
                <button className="btn btn-primary btn-sm" onClick={() => respond(a._id, 'approve')}>Approve</button>
                <button className="btn btn-danger btn-sm" onClick={() => respond(a._id, 'reject')}>Reject</button>
              </div>
            </div>
          ))}
        </div>

        <div className="card">
          <h2>Doctors with access</h2>
          {approved.length === 0 && <EmptyState icon={Stethoscope} text="No doctor can see your records right now." />}
          {approved.map(a => (
            <div key={a._id} className="row between" style={{ padding: '10px 0' }}>
              <div className="row">
                <strong>Dr. {a.doctor?.name}</strong>
                <StatusBadge status="approved" />
              </div>
              <button className="btn btn-danger btn-sm" onClick={() => respond(a._id, 'revoke')}>Revoke</button>
            </div>
          ))}
        </div>

        {history.length > 0 && (
          <div className="card">
            <h2>History</h2>
            {history.map(a => (
              <div key={a._id} className="row between" style={{ padding: '8px 0' }}>
                <span>Dr. {a.doctor?.name}</span>
                <StatusBadge status={a.status} />
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
