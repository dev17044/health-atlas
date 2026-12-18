import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { FileText, Stethoscope } from 'lucide-react';
import api, { getError } from '../../api';
import { useToast } from '../../context/ToastContext';
import { VisitCard, ReportCard } from '../../components/TimelineCards';
import FamilyTree from '../../components/FamilyTree';
import RiskBanner from '../../components/RiskBanner';
import EmptyState from '../../components/EmptyState';
import Spinner from '../../components/Spinner';

export default function PatientView() {
  const { patientId } = useParams();
  const base = `/doctor/patients/${patientId}`;
  const { showToast } = useToast();

  const [info, setInfo] = useState(null);
  const [visits, setVisits] = useState([]);
  const [reports, setReports] = useState([]);
  const [family, setFamily] = useState(null);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('visits');
  const [showForm, setShowForm] = useState(false);
  const [visitForm, setVisitForm] = useState({ diagnosis: '', prescription: '', remarks: '' });

  async function load() {
    try {
      const [a, b, c, d] = await Promise.all([
        api.get(base),
        api.get(base + '/visits'),
        api.get(base + '/reports'),
        api.get(base + '/family'),
      ]);
      setInfo(a.data);
      setVisits(b.data);
      setReports(c.data);
      setFamily(d.data);
    } catch (err) {
      setError(getError(err));
    }
  }

  useEffect(() => { load(); }, [patientId]);

  async function addVisit(e) {
    e.preventDefault();
    try {
      await api.post(base + '/visits', visitForm);
      showToast('Visit saved');
      setVisitForm({ diagnosis: '', prescription: '', remarks: '' });
      setShowForm(false);
      load();
    } catch (err) {
      showToast(getError(err), 'error');
    }
  }

  if (error) {
    return (
      <div className="alert alert-error">
        <div>{error}. <Link to="/doctor/find">Request access</Link></div>
      </div>
    );
  }
  if (!info) return <Spinner />;

  return (
    <>
      <div className="card" style={{ marginBottom: 16 }}>
        <div className="row between">
          <div>
            <h1>{info.name}</h1>
            <p className="muted">{info.patientId}</p>
          </div>
          {info.bloodGroup && <span className="badge badge-info">Blood group {info.bloodGroup}</span>}
        </div>

        <div className="stack mt" style={{ gap: 8 }}>
          {info.allergies?.length > 0 && (
            <div className="tags"><strong>Allergies:</strong>
              {info.allergies.map(a => <span key={a} className="tag tag-risk">{a}</span>)}
            </div>
          )}
          {info.conditions?.length > 0 && (
            <div className="tags"><strong>Conditions:</strong>
              {info.conditions.map(c => <span key={c} className="tag">{c}</span>)}
            </div>
          )}
          {info.medications?.length > 0 && (
            <div className="tags"><strong>Medications:</strong>
              {info.medications.map(m => <span key={m} className="tag">{m}</span>)}
            </div>
          )}
        </div>
      </div>

      <div className="tabs">
        <button className={`tab ${tab === 'visits' ? 'active' : ''}`} onClick={() => setTab('visits')}>Visits</button>
        <button className={`tab ${tab === 'reports' ? 'active' : ''}`} onClick={() => setTab('reports')}>Reports</button>
        <button className={`tab ${tab === 'family' ? 'active' : ''}`} onClick={() => setTab('family')}>Family</button>
      </div>

      {tab === 'visits' && (
        <div className="stack">
          <div>
            <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
              {showForm ? 'Cancel' : 'Add visit'}
            </button>
          </div>

          {showForm && (
            <form className="card" onSubmit={addVisit}>
              <div className="field">
                <label htmlFor="diag">Diagnosis</label>
                <input id="diag" value={visitForm.diagnosis} required
                  onChange={e => setVisitForm({ ...visitForm, diagnosis: e.target.value })} />
              </div>
              <div className="field">
                <label htmlFor="presc">Prescription</label>
                <textarea id="presc" value={visitForm.prescription}
                  onChange={e => setVisitForm({ ...visitForm, prescription: e.target.value })} />
              </div>
              <div className="field">
                <label htmlFor="rem">Remarks</label>
                <textarea id="rem" value={visitForm.remarks}
                  onChange={e => setVisitForm({ ...visitForm, remarks: e.target.value })} />
              </div>
              <button className="btn btn-primary">Save visit</button>
            </form>
          )}

          {visits.length === 0 && <EmptyState icon={Stethoscope} text="No visits recorded yet." />}
          {visits.map(v => <VisitCard key={v._id} visit={v} />)}
        </div>
      )}

      {tab === 'reports' && (
        <div className="stack">
          {reports.length === 0 && <EmptyState icon={FileText} text="No lab reports yet." />}
          {reports.map(r => <ReportCard key={r._id} report={r} canRemark />)}
        </div>
      )}

      {tab === 'family' && (
        <div className="stack">
          <RiskBanner risks={family.risks} />
          <div className="card">
            <FamilyTree linked={family.linked} selfName={info.name} />
          </div>
          {family.manual.length > 0 && (
            <div className="card">
              <h2>Other relatives</h2>
              {family.manual.map(m => (
                <p key={m._id}><strong>{m.name}</strong> <span className="muted capitalize">({m.relation})</span>: {m.conditions.join(', ') || 'no conditions listed'}</p>
              ))}
            </div>
          )}
        </div>
      )}
    </>
  );
}
