import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Droplet, Stethoscope, FileText, Bell } from 'lucide-react';
import api, { getError } from '../../api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { formatDate, mergeTimeline } from '../../utils/helpers';
import PageHeader from '../../components/PageHeader';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';
import Spinner from '../../components/Spinner';

export default function Overview() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [data, setData] = useState(null);

  useEffect(() => {
    Promise.all([
      api.get('/patient/profile'),
      api.get('/patient/visits'),
      api.get('/patient/reports'),
      api.get('/patient/access'),
      api.get('/family/requests'),
      api.get('/family'),
    ])
      .then(([profile, visits, reports, access, famRequests, family]) => {
        setData({
          profile: profile.data,
          visits: visits.data,
          reports: reports.data,
          access: access.data,
          famRequests: famRequests.data,
          family: family.data,
        });
      })
      .catch(err => showToast(getError(err), 'error'));
  }, []);

  if (!data) return <Spinner />;

  const pendingDoctors = data.access.filter(a => a.status === 'pending').length;
  const pendingTotal = pendingDoctors + data.famRequests.length;
  const recent = mergeTimeline(data.visits, data.reports).slice(0, 5);

  function copyId() {
    navigator.clipboard.writeText(data.profile.patientId);
    showToast('Patient ID copied');
  }

  return (
    <>
      <PageHeader title={`Hello, ${user.name}`} subtitle="Here is a quick look at your health record." />

      {pendingTotal > 0 && (
        <div className="alert alert-warning" style={{ marginBottom: 16 }}>
          <Bell size={20} />
          <div>
            You have {pendingTotal} request{pendingTotal > 1 ? 's' : ''} waiting.{' '}
            <Link to="/patient/doctors">Doctors</Link> · <Link to="/patient/family">Family</Link>
          </div>
        </div>
      )}

      <div className="card row between" style={{ marginBottom: 16 }}>
        <div>
          <div className="muted small">Your patient ID</div>
          <div className="patient-id">{data.profile.patientId}</div>
        </div>
        <button className="btn btn-outline btn-sm" onClick={copyId}>Copy</button>
      </div>

      <div className="grid grid-4" style={{ marginBottom: 16 }}>
        <StatCard icon={Droplet} label="Blood group" value={data.profile.bloodGroup || 'Not set'} />
        <StatCard icon={Stethoscope} label="Visits" value={data.visits.length} />
        <StatCard icon={FileText} label="Lab reports" value={data.reports.length} />
        <StatCard icon={Bell} label="Pending requests" value={pendingTotal} />
      </div>

      {data.family.risks.length > 0 && (
        <div className="row" style={{ marginBottom: 16 }}>
          {data.family.risks.map(r => (
            <StatusBadge key={r.condition} status="risk">Hereditary risk: {r.condition}</StatusBadge>
          ))}
        </div>
      )}

      <div className="card">
        <h2>Recent activity</h2>
        {recent.length === 0 ? (
          <EmptyState icon={FileText} text="No visits or reports yet. They will show up here." />
        ) : (
          recent.map(item => (
            <div key={item._id} className="row between" style={{ padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
              <span>
                <strong>{item.type === 'visit' ? item.diagnosis : 'Lab report'}</strong>
                <span className="muted small"> · {item.type === 'visit' ? `Dr. ${item.doctor?.name}` : item.lab?.name}</span>
              </span>
              <span className="muted small">{formatDate(item.createdAt)}</span>
            </div>
          ))
        )}
      </div>
    </>
  );
}
