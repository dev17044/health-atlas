import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users } from 'lucide-react';
import api, { getError } from '../../api';
import { useToast } from '../../context/ToastContext';
import PageHeader from '../../components/PageHeader';
import EmptyState from '../../components/EmptyState';
import Spinner from '../../components/Spinner';

export default function Patients() {
  const [patients, setPatients] = useState(null);
  const [search, setSearch] = useState('');
  const { showToast } = useToast();

  useEffect(() => {
    api.get('/doctor/patients')
      .then(res => setPatients(res.data))
      .catch(err => showToast(getError(err), 'error'));
  }, []);

  if (!patients) return <Spinner />;

  const filtered = patients.filter(p =>
    (p.name + p.patientId).toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <PageHeader title="My patients" subtitle="Patients who approved your access.">
        <Link to="/doctor/find" className="btn btn-primary">Find patient</Link>
      </PageHeader>

      <input className="input" placeholder="Search by name or ID" aria-label="Search by name or ID" value={search}
        onChange={e => setSearch(e.target.value)} style={{ marginBottom: 16 }} />

      {filtered.length === 0 ? (
        <EmptyState icon={Users} text="No patients yet. Use Find patient to send a request." />
      ) : (
        <div className="grid grid-3">
          {filtered.map(p => (
            <Link key={p.patientId} to={`/doctor/patient/${p.patientId}`} className="card patient-card">
              <h3>{p.name}</h3>
              <p className="muted small">{p.patientId}</p>
              {p.bloodGroup && <span className="badge badge-info">{p.bloodGroup}</span>}
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
