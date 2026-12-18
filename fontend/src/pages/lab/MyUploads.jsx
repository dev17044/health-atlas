import { useEffect, useState } from 'react';
import { FolderOpen } from 'lucide-react';
import api, { getError } from '../../api';
import { useToast } from '../../context/ToastContext';
import { formatDate } from '../../utils/helpers';
import PageHeader from '../../components/PageHeader';
import ViewPdfButton from '../../components/ViewPdfButton';
import EmptyState from '../../components/EmptyState';
import Spinner from '../../components/Spinner';

export default function MyUploads() {
  const [list, setList] = useState(null);
  const { showToast } = useToast();

  useEffect(() => {
    api.get('/lab/reports')
      .then(res => setList(res.data))
      .catch(err => showToast(getError(err), 'error'));
  }, []);

  if (!list) return <Spinner />;

  return (
    <>
      <PageHeader title="My uploads" />
      <div className="card">
        {list.length === 0 ? (
          <EmptyState icon={FolderOpen} text="You haven't uploaded any reports yet." />
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Date</th><th>Patient</th><th>File</th><th></th></tr>
              </thead>
              <tbody>
                {list.map(r => (
                  <tr key={r._id}>
                    <td>{formatDate(r.createdAt)}</td>
                    <td>{r.patient?.name} <span className="muted small">({r.patient?.patientId})</span></td>
                    <td>{r.fileName}</td>
                    <td><ViewPdfButton reportId={r._id} /></td>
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
