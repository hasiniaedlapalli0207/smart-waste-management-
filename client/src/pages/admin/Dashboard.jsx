import { useState, useEffect } from 'react';
import API from '../../api/axios';
import StatsCard from '../../components/StatsCard';
import ReportCard from '../../components/ReportCard';
import { Users, FileText, Clock, CheckCircle, ShieldAlert, BarChart3 } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data } = await API.get('/admin/stats');
        setStats(data.stats);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const COLORS = ['#10B981', '#EF4444', '#F59E0B'];

  const pieData = stats?.wasteTypeStats?.map(w => ({
    name: w._id, value: w.count,
  })) || [];

  if (loading) return <div className="text-center py-20 text-dark-400">Loading dashboard...</div>;

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white">🛡️ Admin Dashboard</h1>
        <p className="text-dark-400 mt-1">Platform-wide overview and management</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 stagger-children">
        <StatsCard icon={Users} label="Total Users" value={stats?.totalUsers || 0} color="secondary" />
        <StatsCard icon={FileText} label="Total Reports" value={stats?.totalReports || 0} color="primary" />
        <StatsCard icon={Clock} label="Pending Review" value={stats?.pendingReports || 0} color="accent" />
        <StatsCard icon={CheckCircle} label="Collected" value={stats?.collectedReports || 0} color="primary" />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Waste Type Distribution */}
        <div className="glass-card p-6">
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-primary" /> Waste Type Distribution
          </h2>
          {pieData.length > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%" cy="50%"
                    innerRadius={60} outerRadius={90}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {pieData.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ background: '#1E293B', border: '1px solid rgba(148,163,184,0.15)', borderRadius: '12px', color: '#F1F5F9' }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex justify-center gap-6 mt-2">
                {pieData.map((d, i) => (
                  <div key={d.name} className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
                    <span className="text-xs text-dark-300 capitalize">{d.name} ({d.value})</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p className="text-dark-500 text-center py-10">No data yet</p>
          )}
        </div>

        {/* Recent Reports */}
        <div className="glass-card p-6">
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-accent" /> Recent Reports
          </h2>
          <div className="space-y-3 max-h-80 overflow-y-auto">
            {stats?.recentReports?.length > 0 ? (
              stats.recentReports.map(report => (
                <div key={report._id} className="p-3 rounded-xl bg-dark-700/40 border border-dark-600/30">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-medium text-dark-200">{report.title}</p>
                      <p className="text-xs text-dark-500 mt-0.5">by {report.reporter?.name || 'Unknown'}</p>
                    </div>
                    <span className={`badge badge-${report.status}`}>{report.status}</span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-dark-500 text-center py-10">No reports yet</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
