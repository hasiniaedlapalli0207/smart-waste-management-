import { useState, useEffect } from 'react';
import API from '../../api/axios';
import ReportCard from '../../components/ReportCard';
import { Truck, UserPlus } from 'lucide-react';
import toast from 'react-hot-toast';

const Teams = () => {
  const [reports, setReports] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedReport, setSelectedReport] = useState(null);
  const [selectedUser, setSelectedUser] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [reportsRes] = await Promise.all([
          API.get('/municipal/reports?status=approved'),
        ]);
        setReports(reportsRes.data.reports || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleAssign = async (reportId) => {
    if (!selectedUser) return toast.error('Please enter a team/user ID');
    try {
      await API.put(`/municipal/reports/${reportId}/assign`, { assignedTo: selectedUser });
      toast.success('Report assigned to team!');
      // Refresh
      const { data } = await API.get('/municipal/reports?status=approved');
      setReports(data.reports || []);
      setSelectedReport(null);
      setSelectedUser('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Assignment failed');
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white">🚛 Team Assignment</h1>
        <p className="text-dark-400 mt-1">Assign collection teams to approved waste reports</p>
      </div>

      {/* Assignment modal */}
      {selectedReport && (
        <div className="glass-card p-6 border-primary/30 bg-gradient-to-br from-primary/5 to-transparent">
          <h3 className="text-base font-semibold text-white mb-3">
            Assign Team: "{selectedReport.title}"
          </h3>
          <div className="flex gap-3">
            <input
              type="text"
              className="form-input flex-1"
              placeholder="Enter User/Team ID to assign"
              value={selectedUser}
              onChange={e => setSelectedUser(e.target.value)}
            />
            <button onClick={() => handleAssign(selectedReport._id)} className="btn btn-primary">
              <UserPlus className="w-4 h-4" /> Assign
            </button>
            <button onClick={() => setSelectedReport(null)} className="btn btn-ghost">Cancel</button>
          </div>
        </div>
      )}

      {loading ? (
        <div className="text-center py-10 text-dark-400">Loading...</div>
      ) : reports.length === 0 ? (
        <div className="glass-card p-10 text-center">
          <Truck className="w-12 h-12 text-dark-600 mx-auto mb-3" />
          <p className="text-dark-400">No approved reports waiting for assignment</p>
        </div>
      ) : (
        <div className="space-y-3 stagger-children">
          {reports.map(report => (
            <ReportCard
              key={report._id}
              report={report}
              actions={
                <button onClick={(e) => { e.stopPropagation(); setSelectedReport(report); }}
                  className="btn btn-sm btn-secondary">
                  <Truck className="w-4 h-4" /> Assign Team
                </button>
              }
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default Teams;
