import { useState, useEffect } from 'react';
import API from '../../api/axios';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import { Download, BarChart3, TrendingUp } from 'lucide-react';
import toast from 'react-hot-toast';

const Analytics = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data } = await API.get('/municipal/analytics');
        setAnalytics(data.analytics);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleExport = async () => {
    try {
      const response = await API.get('/municipal/export', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = 'waste-reports.csv';
      a.click();
      window.URL.revokeObjectURL(url);
      toast.success('CSV exported!');
    } catch (err) {
      toast.error('Export failed');
    }
  };

  const COLORS = ['#10B981', '#EF4444', '#F59E0B', '#3B82F6', '#8B5CF6', '#EC4899', '#F97316', '#06B6D4'];

  const tooltipStyle = {
    contentStyle: { background: '#1E293B', border: '1px solid rgba(148,163,184,0.15)', borderRadius: '12px', color: '#F1F5F9' },
  };

  if (loading) return <div className="text-center py-20 text-dark-400">Loading analytics...</div>;

  const wasteTypeData = analytics?.wasteTypeDistribution?.map(w => ({ name: w._id, value: w.count })) || [];
  const categoryData = analytics?.categoryBreakdown?.map(c => ({ name: c._id, count: c.count })) || [];
  const weeklyData = analytics?.weeklyTrend?.map(w => ({ week: w._id, reports: w.count })) || [];
  const priorityData = analytics?.priorityDistribution?.map(p => ({ name: p._id, value: p.count })) || [];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">📊 Advanced Analytics</h1>
          <p className="text-dark-400 mt-1">Comprehensive waste management insights</p>
        </div>
        <button onClick={handleExport} className="btn btn-secondary">
          <Download className="w-4 h-4" /> Export CSV
        </button>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Waste Type Distribution */}
        <div className="glass-card p-6">
          <h2 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-primary" /> Recyclable vs Non-Recyclable
          </h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={wasteTypeData} cx="50%" cy="50%" innerRadius={55} outerRadius={85}
                  paddingAngle={5} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                  {wasteTypeData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip {...tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Breakdown */}
        <div className="glass-card p-6">
          <h2 className="text-base font-semibold text-white mb-4">📦 Category Breakdown</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData} margin={{ top: 5, right: 5, bottom: 5, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#94A3B8' }} />
                <YAxis tick={{ fontSize: 11, fill: '#94A3B8' }} />
                <Tooltip {...tooltipStyle} />
                <Bar dataKey="count" fill="#10B981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Weekly Trend */}
        <div className="glass-card p-6">
          <h2 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-secondary" /> Weekly Report Trend
          </h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={weeklyData} margin={{ top: 5, right: 5, bottom: 5, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
                <XAxis dataKey="week" tick={{ fontSize: 11, fill: '#94A3B8' }} />
                <YAxis tick={{ fontSize: 11, fill: '#94A3B8' }} />
                <Tooltip {...tooltipStyle} />
                <Line type="monotone" dataKey="reports" stroke="#3B82F6" strokeWidth={2}
                  dot={{ r: 4, fill: '#3B82F6' }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Priority Distribution */}
        <div className="glass-card p-6">
          <h2 className="text-base font-semibold text-white mb-4">🔥 Priority Distribution</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={priorityData} layout="vertical" margin={{ top: 5, right: 5, bottom: 5, left: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
                <XAxis type="number" tick={{ fontSize: 11, fill: '#94A3B8' }} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: '#94A3B8' }} width={60} />
                <Tooltip {...tooltipStyle} />
                <Bar dataKey="value" radius={[0, 6, 6, 0]}>
                  {priorityData.map((entry, i) => {
                    const colorMap = { low: '#94A3B8', medium: '#F59E0B', high: '#F97316', critical: '#EF4444' };
                    return <Cell key={i} fill={colorMap[entry.name] || '#94A3B8'} />;
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Donation Stats */}
      {analytics?.donationStats?.length > 0 && (
        <div className="glass-card p-6">
          <h2 className="text-base font-semibold text-white mb-4">🎁 Donation Statistics</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {analytics.donationStats.map(d => (
              <div key={d._id} className="p-4 rounded-xl bg-dark-700/40 text-center">
                <p className="text-2xl font-bold text-dark-100">{d.count}</p>
                <p className="text-xs text-dark-400 capitalize mt-1">{d._id}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Analytics;
