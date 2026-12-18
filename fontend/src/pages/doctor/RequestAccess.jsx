import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api, { getError } from '../../api';
import PageHeader from '../../components/PageHeader';

export default function RequestAccess() {
  const { patientId } = useParams();
  const [message, setMessage] = useState(null);

  async function sendRequest() {
    try {
      const res = await api.post('/doctor/access-request', { patientId });
      setMessage({ type: 'success', text: res.data.message });
    } catch (err) {
      setMessage({ type: 'error', text: getError(err) });
    }
  }

  return (
    <>
      <PageHeader title="Request access" />
      <div className="card" style={{ maxWidth: 460 }}>
        <p>Ask patient <strong>{patientId}</strong> for permission to see their records?</p>
        <button className="btn btn-primary mt" onClick={sendRequest}>Send request</button>
        {message && <div className={`alert alert-${message.type} mt`}>{message.text}</div>}
        <p className="mt"><Link to="/doctor">Back to my patients</Link></p>
      </div>
    </>
  );
}
