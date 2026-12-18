import { useState } from 'react';
import { Stethoscope, FileText } from 'lucide-react';
import api, { getError } from '../api';
import { useToast } from '../context/ToastContext';
import { formatDate } from '../utils/helpers';
import ViewPdfButton from './ViewPdfButton';

export function VisitCard({ visit }) {
  return (
    <div className="card record">
      <div className="record-icon visit"><Stethoscope size={20} /></div>
      <div className="record-body">
        <div className="record-title">
          <h3>{visit.diagnosis}</h3>
          <span className="muted small">{formatDate(visit.createdAt)}</span>
        </div>
        <p className="muted small">Dr. {visit.doctor?.name}</p>
        {visit.prescription && <p><strong>Prescription:</strong> {visit.prescription}</p>}
        {visit.remarks && <p><strong>Remarks:</strong> {visit.remarks}</p>}
      </div>
    </div>
  );
}

export function ReportCard({ report, canRemark }) {
  const [remarks, setRemarks] = useState(report.doctorRemarks || []);
  const [text, setText] = useState('');
  const { showToast } = useToast();

  async function addRemark(e) {
    e.preventDefault();
    if (!text.trim()) return;
    try {
      const res = await api.post(`/reports/${report._id}/remarks`, { text });
      setRemarks(res.data.doctorRemarks);
      setText('');
    } catch (err) {
      showToast(getError(err), 'error');
    }
  }

  return (
    <div className="card record">
      <div className="record-icon report"><FileText size={20} /></div>
      <div className="record-body">
        <div className="record-title">
          <h3>Lab report</h3>
          <span className="muted small">{formatDate(report.createdAt)}</span>
        </div>
        <p className="muted small">From {report.lab?.name}</p>
        {report.remark && <p>{report.remark}</p>}
        <div className="mt"><ViewPdfButton reportId={report._id} /></div>

        {remarks.map(r => (
          <div className="remark" key={r._id}>
            <strong>Dr. {r.doctorName}</strong> <span className="muted small">{formatDate(r.date)}</span>
            <p>{r.text}</p>
          </div>
        ))}

        {canRemark && (
          <form className="row mt" onSubmit={addRemark}>
            <input
              className="input" style={{ flex: 1 }}
              value={text} onChange={e => setText(e.target.value)}
              placeholder="Add your remark"
            />
            <button className="btn btn-primary btn-sm">Add remark</button>
          </form>
        )}
      </div>
    </div>
  );
}

export function TimelineItem({ item, canRemark }) {
  if (item.type === 'visit') return <VisitCard visit={item} />;
  return <ReportCard report={item} canRemark={canRemark} />;
}
