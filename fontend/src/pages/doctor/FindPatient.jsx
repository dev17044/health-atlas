import { useState } from 'react';
import api, { getError } from '../../api';
import PageHeader from '../../components/PageHeader';

export default function FindPatient() {
  const [patientId, setPatientId] = useState('');
  const [message, setMessage] = useState(null);

  async function sendRequest(e) {
    e.preventDefault();
    try {
      const res = await api.post('/doctor/access-request', { patientId: patientId.trim() });
      setMessage({ type: 'success', text: res.data.message + '. The patient needs to approve it.' });
      setPatientId('');
    } catch (err) {
      setMessage({ type: 'error', text: getError(err) });
    }
  }

  return (
    <>
      <PageHeader title="Find patient" subtitle="Enter the patient ID to ask for access." />
      <form className="card" onSubmit={sendRequest} style={{ maxWidth: 460 }}>
        <div className="field">
          <label htmlFor="pid">Patient ID</label>
          <input id="pid" value={patientId} onChange={e => setPatientId(e.target.value)} placeholder="HA123456" required />
        </div>
        <button className="btn btn-primary">Send request</button>
        {message && <div className={`alert alert-${message.type} mt`}>{message.text}</div>}
      </form>
    </>
  );
}
