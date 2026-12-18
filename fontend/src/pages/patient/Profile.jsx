import { useEffect, useState } from 'react';
import api, { getError } from '../../api';
import { useToast } from '../../context/ToastContext';
import PageHeader from '../../components/PageHeader';
import TagInput from '../../components/TagInput';
import Spinner from '../../components/Spinner';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export default function Profile() {
  const [form, setForm] = useState(null);
  const [busy, setBusy] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    api.get('/patient/profile')
      .then(res => {
        const p = res.data;
        setForm({
          name: p.name,
          bloodGroup: p.bloodGroup || '',
          allergies: p.allergies || [],
          medications: p.medications || [],
          conditions: p.conditions || [],
          emergencyContact: { name: p.emergencyContact?.name || '', phone: p.emergencyContact?.phone || '' },
        });
      })
      .catch(err => showToast(getError(err), 'error'));
  }, []);

  async function save(e) {
    e.preventDefault();
    setBusy(true);
    try {
      await api.put('/patient/profile', form);
      showToast('Profile saved');
    } catch (err) {
      showToast(getError(err), 'error');
    }
    setBusy(false);
  }

  if (!form) return <Spinner />;

  return (
    <>
      <PageHeader title="Profile" subtitle="Keep this up to date. The emergency QR uses it." />

      <form className="card" onSubmit={save}>
        <div className="form-row">
          <div className="field">
            <label htmlFor="pname">Name</label>
            <input id="pname" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
          </div>
          <div className="field">
            <label htmlFor="bg">Blood group</label>
            <select id="bg" value={form.bloodGroup} onChange={e => setForm({ ...form, bloodGroup: e.target.value })}>
              <option value="">Select</option>
              {BLOOD_GROUPS.map(g => <option key={g} value={g}>{g}</option>)}
            </select>
          </div>
        </div>

        <TagInput label="Allergies" tags={form.allergies} onChange={v => setForm({ ...form, allergies: v })} />
        <TagInput label="Current medications" tags={form.medications} onChange={v => setForm({ ...form, medications: v })} />
        <TagInput label="Your health conditions" tags={form.conditions} onChange={v => setForm({ ...form, conditions: v })} />

        <h3 style={{ margin: '8px 0 12px' }}>Emergency contact</h3>
        <div className="form-row">
          <div className="field">
            <label htmlFor="cname">Contact name</label>
            <input id="cname" value={form.emergencyContact.name}
              onChange={e => setForm({ ...form, emergencyContact: { ...form.emergencyContact, name: e.target.value } })} />
          </div>
          <div className="field">
            <label htmlFor="cphone">Phone</label>
            <input id="cphone" type="tel" value={form.emergencyContact.phone}
              onChange={e => setForm({ ...form, emergencyContact: { ...form.emergencyContact, phone: e.target.value } })} />
          </div>
        </div>

        <button className="btn btn-primary" disabled={busy}>{busy ? 'Saving...' : 'Save profile'}</button>
      </form>
    </>
  );
}
