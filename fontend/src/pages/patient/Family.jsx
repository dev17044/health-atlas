import { useEffect, useState } from 'react';
import api, { getError } from '../../api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import PageHeader from '../../components/PageHeader';
import FamilyTree from '../../components/FamilyTree';
import RiskBanner from '../../components/RiskBanner';
import Spinner from '../../components/Spinner';

const RELATIONS = ['brother', 'sister', 'uncle', 'aunt', 'cousin', 'son', 'daughter', 'other'];

export default function Family() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [data, setData] = useState(null);
  const [requests, setRequests] = useState([]);
  const [linkForm, setLinkForm] = useState({ relation: 'father', parentPatientId: '' });
  const [manualForm, setManualForm] = useState({ relation: 'brother', name: '', conditions: '' });

  async function load() {
    try {
      const [tree, reqs] = await Promise.all([api.get('/family'), api.get('/family/requests')]);
      setData(tree.data);
      setRequests(reqs.data);
    } catch (err) {
      showToast(getError(err), 'error');
    }
  }

  useEffect(() => { load(); }, []);

  async function doAction(callApi, okMessage) {
    try {
      await callApi();
      showToast(okMessage);
      load();
    } catch (err) {
      showToast(getError(err), 'error');
    }
  }

  function sendLink(e) {
    e.preventDefault();
    doAction(() => api.post('/family/link', linkForm), 'Request sent');
    setLinkForm({ ...linkForm, parentPatientId: '' });
  }

  function addManual(e) {
    e.preventDefault();
    const conditions = manualForm.conditions.split(',').map(c => c.trim()).filter(Boolean);
    doAction(() => api.post('/family/manual', { ...manualForm, conditions }), 'Relative added');
    setManualForm({ ...manualForm, name: '', conditions: '' });
  }

  if (!data) return <Spinner />;

  return (
    <>
      <PageHeader title="Family" subtitle="Two generations back. Linked relatives must approve the link." />

      <div className="stack">
        <RiskBanner risks={data.risks} />

        <div className="card">
          <FamilyTree
            linked={data.linked}
            selfName={user.name}
            renderAction={(relation, person) => person && (
              <button className="btn btn-outline btn-sm" onClick={() => {
                if (window.confirm(`Unlink your ${relation}?`)) {
                  doAction(() => api.delete(`/family/link/${relation}`), 'Unlinked');
                }
              }}>Unlink</button>
            )}
          />
          <p className="muted small mt">
            Grandparents appear after your father or mother links them from their own account.
          </p>
        </div>

        {requests.length > 0 && (
          <div className="card">
            <h2>People who want to link you as their parent</h2>
            {requests.map(r => (
              <div key={r._id} className="row between" style={{ padding: '10px 0' }}>
                <span><strong>{r.child?.name}</strong> ({r.child?.patientId}) says you are their {r.relation}</span>
                <div className="row">
                  <button className="btn btn-primary btn-sm"
                    onClick={() => doAction(() => api.patch(`/family/requests/${r._id}`, { action: 'approve' }), 'Approved')}>Approve</button>
                  <button className="btn btn-danger btn-sm"
                    onClick={() => doAction(() => api.patch(`/family/requests/${r._id}`, { action: 'reject' }), 'Rejected')}>Reject</button>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="grid grid-2">
          <form className="card" onSubmit={sendLink}>
            <h2>Link a parent account</h2>
            <div className="field">
              <label htmlFor="rel">Relation</label>
              <select id="rel" value={linkForm.relation} onChange={e => setLinkForm({ ...linkForm, relation: e.target.value })}>
                <option value="father">Father</option>
                <option value="mother">Mother</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="pid">Their patient ID</label>
              <input id="pid" value={linkForm.parentPatientId} placeholder="HA123456" required
                onChange={e => setLinkForm({ ...linkForm, parentPatientId: e.target.value })} />
            </div>
            <button className="btn btn-primary">Send request</button>
          </form>

          <form className="card" onSubmit={addManual}>
            <h2>Add a relative by hand</h2>
            <div className="form-row">
              <div className="field">
                <label htmlFor="mrel">Relation</label>
                <select id="mrel" value={manualForm.relation} onChange={e => setManualForm({ ...manualForm, relation: e.target.value })}>
                  {RELATIONS.map(r => <option key={r} value={r} className="capitalize">{r}</option>)}
                </select>
              </div>
              <div className="field">
                <label htmlFor="mname">Name</label>
                <input id="mname" value={manualForm.name} required
                  onChange={e => setManualForm({ ...manualForm, name: e.target.value })} />
              </div>
            </div>
            <div className="field">
              <label htmlFor="mcond">Conditions (comma separated)</label>
              <input id="mcond" value={manualForm.conditions} placeholder="diabetes, asthma"
                onChange={e => setManualForm({ ...manualForm, conditions: e.target.value })} />
            </div>
            <button className="btn btn-secondary">Add relative</button>
          </form>
        </div>

        {data.manual.length > 0 && (
          <div className="card">
            <h2>Relatives added by hand</h2>
            {data.manual.map(m => (
              <div key={m._id} className="row between" style={{ padding: '10px 0' }}>
                <div>
                  <strong>{m.name}</strong> <span className="muted capitalize">({m.relation})</span>
                  <div className="tags">{m.conditions.map(c => <span key={c} className="tag tag-risk">{c}</span>)}</div>
                </div>
                <button className="btn btn-danger btn-sm"
                  onClick={() => doAction(() => api.delete(`/family/manual/${m._id}`), 'Removed')}>Remove</button>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
