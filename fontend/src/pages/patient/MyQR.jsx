import { useEffect, useState } from 'react';
import api, { getError } from '../../api';
import { useToast } from '../../context/ToastContext';
import PageHeader from '../../components/PageHeader';
import StatusBadge from '../../components/StatusBadge';
import Spinner from '../../components/Spinner';

export default function MyQR() {
  const [qr, setQr] = useState(null);
  const { showToast } = useToast();

  function load() {
    api.get('/patient/qrcodes')
      .then(res => setQr(res.data))
      .catch(err => showToast(getError(err), 'error'));
  }

  useEffect(() => { load(); }, []);

  async function toggle() {
    try {
      await api.patch('/patient/emergency/toggle');
      load();
    } catch (err) {
      showToast(getError(err), 'error');
    }
  }

  async function regenerate() {
    if (!window.confirm('Your old emergency QR will stop working. Continue?')) return;
    try {
      await api.post('/patient/emergency/regenerate');
      showToast('New QR created');
      load();
    } catch (err) {
      showToast(getError(err), 'error');
    }
  }

  if (!qr) return <Spinner />;

  return (
    <>
      <PageHeader title="My QR codes" />

      <div className="grid grid-2">
        <div className="card qr-card">
          <h2>Doctor QR</h2>
          <p className="muted small">Show this to your doctor. It opens an access request that you approve.</p>
          <img className="qr-img" src={qr.accessQR} alt="QR code for doctors" />
        </div>

        <div className="card qr-card">
          <h2>Emergency QR</h2>
          <p className="muted small">Anyone who scans this sees your blood group, allergies, medications and emergency contact. No login needed.</p>
          <img className="qr-img" src={qr.emergencyQR} alt="Emergency QR code" style={{ opacity: qr.emergencyEnabled ? 1 : 0.3 }} />
          <StatusBadge status={qr.emergencyEnabled ? 'approved' : 'revoked'}>
            {qr.emergencyEnabled ? 'On' : 'Off'}
          </StatusBadge>

          <div className="row mt" style={{ justifyContent: 'center' }}>
            <button className="btn btn-outline btn-sm" onClick={toggle}>
              Turn {qr.emergencyEnabled ? 'off' : 'on'}
            </button>
            <button className="btn btn-danger btn-sm" onClick={regenerate}>Regenerate</button>
            <a className="btn btn-secondary btn-sm" href={qr.emergencyQR} download="emergency-qr.png">Download</a>
          </div>
        </div>
      </div>
    </>
  );
}
