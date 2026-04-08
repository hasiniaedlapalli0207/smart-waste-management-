import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import API from '../../api/axios';
import StatsCard from '../../components/StatsCard';
import ReportCard from '../../components/ReportCard';
import MapView from '../../components/MapView';
import { FileText, Trophy, CheckCircle, Clock, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';

const UserDashboard = () => {
  const { user } = useAuth();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data } = await API.get('/reports/my?limit=5');
        setReports(data.reports || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const totalReports = reports.length;
  const approvedReports = reports.filter(r => !['pending', 'rejected'].includes(r.status)).length;
  const pendingReports = reports.filter(r => r.status === 'pending').length;

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white">Welcome back, {user?.name?.split(' ')[0]}! 👋</h1>
        <p className="text-dark-400 mt-1">Here's your waste reporting overview</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 stagger-children">
        <StatsCard icon={FileText} label="Total Reports" value={totalReports} color="secondary" />
        <StatsCard icon={CheckCircle} label="Approved" value={approvedReports} color="primary" />
        <StatsCard icon={Clock} label="Pending" value={pendingReports} color="accent" />
        <StatsCard icon={Trophy} label="Points Earned" value={user?.points || 0} color="accent" />
      </div>

      {/* Quick Actions */}
      <div className="grid sm:grid-cols-2 gap-4">
        <Link to="/report-waste" className="glass-card p-6 flex items-center gap-4 group no-underline">
          <div className="w-12 h-12 rounded-xl bg-primary/15 flex items-center justify-center group-hover:scale-110 transition-transform">
            <FileText className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h3 className="text-white font-semibold">Report Waste</h3>
            <p className="text-dark-400 text-sm">Submit a new waste report</p>
          </div>
        </Link>
        <Link to="/map" className="glass-card p-6 flex items-center gap-4 group no-underline">
          <div className="w-12 h-12 rounded-xl bg-secondary/15 flex items-center justify-center group-hover:scale-110 transition-transform">
            <MapPin className="w-6 h-6 text-secondary" />
          </div>
          <div>
            <h3 className="text-white font-semibold">View Map</h3>
            <p className="text-dark-400 text-sm">See waste reports on map</p>
          </div>
        </Link>
      </div>

      {/* Recent Reports */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-white">Recent Reports</h2>
          <Link to="/my-reports" className="text-sm text-primary hover:text-primary-light">View All →</Link>
        </div>
        {loading ? (
          <div className="text-center py-10 text-dark-400">Loading...</div>
        ) : reports.length === 0 ? (
          <div className="glass-card p-10 text-center">
            <p className="text-dark-400 mb-3">You haven't submitted any reports yet</p>
            <Link to="/report-waste" className="btn btn-primary btn-sm">Create Your First Report</Link>
          </div>
        ) : (
          <div className="space-y-3 stagger-children">
            {reports.map(report => (
              <ReportCard key={report._id} report={report} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default UserDashboard;
