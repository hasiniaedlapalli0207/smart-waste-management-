import { useState, useEffect } from 'react';
import API from '../../api/axios';
import ReportCard from '../../components/ReportCard';
import { Search, Filter } from 'lucide-react';

const MyReports = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const { data } = await API.get('/reports/my?limit=50');
        setReports(data.reports || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchReports();
  }, []);

  const filtered = filter
    ? reports.filter(r => r.status === filter)
    : reports;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">📋 My Reports</h1>
          <p className="text-dark-400 mt-1">{reports.length} total reports submitted</p>
        </div>

        <select
          className="form-input w-auto"
          value={filter}
          onChange={e => setFilter(e.target.value)}
        >
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="assigned">Assigned</option>
          <option value="in-progress">In Progress</option>
          <option value="collected">Collected</option>
          <option value="donated">Donated</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      {loading ? (
        <div className="text-center py-10 text-dark-400">Loading reports...</div>
      ) : filtered.length === 0 ? (
        <div className="glass-card p-10 text-center">
          <p className="text-dark-400">No reports found</p>
        </div>
      ) : (
        <div className="space-y-3 stagger-children">
          {filtered.map(report => (
            <ReportCard key={report._id} report={report} />
          ))}
        </div>
      )}
    </div>
  );
};

export default MyReports;
