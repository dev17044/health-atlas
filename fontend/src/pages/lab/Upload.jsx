import { useRef, useState } from 'react';
import { UploadCloud } from 'lucide-react';
import api, { getError } from '../../api';
import { useToast } from '../../context/ToastContext';
import PageHeader from '../../components/PageHeader';

export default function Upload() {
  const [patientId, setPatientId] = useState('');
  const [remark, setRemark] = useState('');
  const [file, setFile] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const inputRef = useRef();
  const { showToast } = useToast();

  function pickFile(f) {
    if (!f) return;
    if (f.type !== 'application/pdf') return showToast('Only PDF files are allowed', 'error');
    if (f.size > 5 * 1024 * 1024) return showToast('File is bigger than 5 MB', 'error');
    setFile(f);
  }

  function handleDrop(e) {
    e.preventDefault();
    setDragging(false);
    pickFile(e.dataTransfer.files[0]);
  }

  async function submit(e) {
    e.preventDefault();
    if (!file) return showToast('Choose a PDF first', 'error');

    const formData = new FormData();
    formData.append('patientId', patientId.trim());
    formData.append('remark', remark);
    formData.append('file', file);

    setBusy(true);
    try {
      await api.post('/lab/reports', formData);
      showToast('Report uploaded');
      setPatientId('');
      setRemark('');
      setFile(null);
    } catch (err) {
      showToast(getError(err), 'error');
    }
    setBusy(false);
  }

  return (
    <>
      <PageHeader title="Upload report" subtitle="PDF only, up to 5 MB." />

      <form className="card" onSubmit={submit} style={{ maxWidth: 560 }}>
        <div className="field">
          <label htmlFor="pid">Patient ID</label>
          <input id="pid" value={patientId} onChange={e => setPatientId(e.target.value)} placeholder="HA123456" required />
        </div>

        <div className="field">
          <label>Report file</label>
          <div
            className={`dropzone ${dragging ? 'dragging' : ''}`}
            role="button" tabIndex={0}
            onClick={() => inputRef.current.click()}
            onKeyDown={e => e.key === 'Enter' && inputRef.current.click()}
            onDragOver={e => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
          >
            <UploadCloud size={32} />
            <p>{file ? file.name : 'Drop a PDF here or click to choose'}</p>
          </div>
          <input ref={inputRef} type="file" accept="application/pdf" hidden
            onChange={e => pickFile(e.target.files[0])} />
        </div>

        <div className="field">
          <label htmlFor="remark">Remark</label>
          <textarea id="remark" value={remark} onChange={e => setRemark(e.target.value)} placeholder="Short note for the doctor" />
        </div>

        <button className="btn btn-primary" disabled={busy}>{busy ? 'Uploading...' : 'Upload report'}</button>
      </form>
    </>
  );
}
