import { useEffect, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import api, { getError } from '../../api';
import { useToast } from '../../context/ToastContext';
import { formatDate } from '../../utils/helpers';
import PageHeader from '../../components/PageHeader';
import EmptyState from '../../components/EmptyState';
import Spinner from '../../components/Spinner';

export default function Approvals() {
  const [list, setList] = useState(null);
  const { showToast } = useToast();

  function load() {
    api.get('/admin/pending')
      .then(res => setList(res.data))
      .catch(err => showToast(getError(err), 'error'));
  }

  useEffect(() => { load(); }, []);

  async function approve(id) {
    try {
      await api.patch(`/admin/approve/${id}`);
      showToast('Approved');
      load();
    } catch (err) {
      showToast(getError(err), 'error');
    }
  }

  async function reject(id) {
    if (!window.confirm('Reject and delete this account?')) return;
    try {
      await api.delete(`/admin/reject/${id}`);
      showToast('Rejected');
      load();
    } catch (err) {
      showToast(getError(err), 'error');
    }
  }

  if (!list) return <Spinner />;

  return (
    <>
      <PageHeader title="Approvals" subtitle="Doctors and labs waiting to be verified." />

      <div className="card">
        {list.length === 0 ? (
          <EmptyState icon={ShieldCheck} text="No one is waiting." />
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Name</th><th>Email</th><th>Role</th><th>License</th><th>Signed up</th><th></th></tr>
              </thead>
              <tbody>
                {list.map(u => (
                  <tr key={u._id}>
                    <td>{u.name}</td>
                    <td>{u.email}</td>
                    <td><span className="badge badge-info capitalize">{u.role}</span></td>
                    <td>{u.licenseNumber}</td>
                    <td>{formatDate(u.createdAt)}</td>
                    <td>
                      <div className="row">
                        <button className="btn btn-primary btn-sm" onClick={() => approve(u._id)}>Approve</button>
                        <button className="btn btn-danger btn-sm" onClick={() => reject(u._id)}>Reject</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
