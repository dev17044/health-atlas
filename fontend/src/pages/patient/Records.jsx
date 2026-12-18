import { useEffect, useState } from 'react';
import { FileText } from 'lucide-react';
import api, { getError } from '../../api';
import { useToast } from '../../context/ToastContext';
import { mergeTimeline } from '../../utils/helpers';
import PageHeader from '../../components/PageHeader';
import EmptyState from '../../components/EmptyState';
import Spinner from '../../components/Spinner';
import { TimelineItem } from '../../components/TimelineCards';

export default function Records() {
  const [items, setItems] = useState(null);
  const [filter, setFilter] = useState('all');
  const { showToast } = useToast();

  useEffect(() => {
    Promise.all([api.get('/patient/visits'), api.get('/patient/reports')])
      .then(([visits, reports]) => setItems(mergeTimeline(visits.data, reports.data)))
      .catch(err => showToast(getError(err), 'error'));
  }, []);

  if (!items) return <Spinner />;

  const shown = items.filter(i => filter === 'all' || i.type === filter);

  return (
    <>
      <PageHeader title="Records" subtitle="Every visit and lab report, newest first." />

      <div className="row" style={{ marginBottom: 16 }}>
        <button className={`chip ${filter === 'all' ? 'active' : ''}`} onClick={() => setFilter('all')}>All</button>
        <button className={`chip ${filter === 'visit' ? 'active' : ''}`} onClick={() => setFilter('visit')}>Visits</button>
        <button className={`chip ${filter === 'report' ? 'active' : ''}`} onClick={() => setFilter('report')}>Reports</button>
      </div>

      <div className="stack">
        {shown.length === 0 && <EmptyState icon={FileText} text="Nothing here yet." />}
        {shown.map(item => <TimelineItem key={item._id} item={item} />)}
      </div>
    </>
  );
}
