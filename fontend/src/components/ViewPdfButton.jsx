import { FileText } from 'lucide-react';
import api, { getError } from '../api';
import { useToast } from '../context/ToastContext';

export default function ViewPdfButton({ reportId }) {
  const { showToast } = useToast();

  async function openPdf() {
    const win = window.open('', '_blank');
    if (!win) return showToast('Allow pop-ups to view the PDF', 'error');

    try {
      const res = await api.get(`/reports/${reportId}/url`);
      win.location.href = res.data.url;
    } catch (err) {
      win.close();
      showToast(getError(err), 'error');
    }
  }

  return (
    <button type="button" className="btn btn-outline btn-sm" onClick={openPdf}>
      <FileText size={16} /> View PDF
    </button>
  );
}
