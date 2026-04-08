import { useState, useEffect } from 'react';
import API from '../../api/axios';
import ReportCard from '../../components/ReportCard';
import { CheckCircle, XCircle, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';

const ManageReports = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('pending');

  const fetchReports = async () => {
    setLoading(true);
    try {
      const params = filter ? `?status=${filter}` : '';
      const { data } = await API.get(`/admin/reports${params}`);
      setReports(data.reports || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchReports(); }, [filter]);

  const handleApprove = async (id) => {
    try {
      await API.put(`/admin/reports/${id}/approve`);
      toast.success('Report approved! Points awarded to reporter.');
      fetchReports();
    } catch (err) {
      toast.error('Failed to approve');
    }
  };

  const handleReject = async (id) => {
    try {
      await API.put(`/admin/reports/${id}/reject`, { reason: 'Does not meet guidelines' });
      toast.success('Report rejected');
      fetchReports();
    } catch (err) {
      toast.error('Failed to reject');
    }
  };

  const handleRejectDuplicate = async (id) => {
    try {
      await API.put(`/admin/reports/${id}/reject`, { isDuplicate: true, reason: 'Duplicate report' });
      toast.success('Marked as duplicate and rejected');
      fetchReports();
    } catch (err) {
      toast.error('Failed to reject');
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">📋 Manage Reports</h1>
          <p className="text-dark-400 mt-1">Review, approve, or reject waste reports</p>
        </div>

        <select className="form-input w-auto" value={filter} onChange={e => setFilter(e.target.value)}>
          <option value="">All Reports</option>
          <option value="pending">⏳ Pending</option>
          <option value="approved">✅ Approved</option>
          <option value="rejected">❌ Rejected</option>
          <option value="collected">✔️ Collected</option>
        </select>
      </div>

      {loading ? (
        <div className="text-center py-10 text-dark-400">Loading...</div>
      ) : reports.length === 0 ? (
        <div className="glass-card p-10 text-center">
          <p className="text-dark-400">No reports found for this filter</p>
        </div>
      ) : (
        <div className="space-y-3 stagger-children">
          {reports.map(report => (
            <ReportCard
              key={report._id}
              report={report}
              actions={
                report.status === 'pending' && (
                  <>
                    <button onClick={(e) => { e.stopPropagation(); handleApprove(report._id); }}
                      className="btn btn-sm btn-primary">
                      <CheckCircle className="w-4 h-4" /> Approve
                    </button>
                    <button onClick={(e) => { e.stopPropagation(); handleReject(report._id); }}
                      className="btn btn-sm btn-danger">
                      <XCircle className="w-4 h-4" /> Reject
                    </button>
                    <button onClick={(e) => { e.stopPropagation(); handleRejectDuplicate(report._id); }}
                      className="btn btn-sm btn-ghost">
                      <AlertTriangle className="w-4 h-4" /> Duplicate
                    </button>
                  </>
                )
              }
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default ManageReports;
