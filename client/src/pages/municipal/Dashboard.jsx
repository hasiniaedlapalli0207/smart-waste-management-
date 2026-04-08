import { useState, useEffect } from 'react';
import API from '../../api/axios';
import StatsCard from '../../components/StatsCard';
import MapView from '../../components/MapView';
import { FileText, AlertTriangle, CheckCircle, Flame, MapPin } from 'lucide-react';

const MunicipalDashboard = () => {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data } = await API.get('/municipal/dashboard');
        setDashboard(data.dashboard);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <div className="text-center py-20 text-dark-400">Loading dashboard...</div>;

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white">🏛️ Municipal Dashboard</h1>
        <p className="text-dark-400 mt-1">City-wide waste monitoring and management</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 stagger-children">
        <StatsCard icon={FileText} label="Total Reports" value={dashboard?.totalReports || 0} color="secondary" />
        <StatsCard icon={AlertTriangle} label="Active Issues" value={dashboard?.activeReports || 0} color="accent" />
        <StatsCard icon={CheckCircle} label="Collected" value={dashboard?.collectedReports || 0} color="primary" />
        <StatsCard icon={Flame} label="Critical" value={dashboard?.criticalReports || 0} color="danger" />
      </div>

      {/* Heatmap */}
      <div className="glass-card p-6">
        <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <MapPin className="w-5 h-5 text-primary" /> Waste Heatmap
        </h2>
        <MapView
          reports={dashboard?.heatmapData || []}
          height="450px"
        />
        <div className="flex items-center gap-6 mt-4">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-primary" />
            <span className="text-xs text-dark-400">Recyclable</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-danger" />
            <span className="text-xs text-dark-400">Non-Recyclable</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-accent" />
            <span className="text-xs text-dark-400">Donatable</span>
          </div>
        </div>
      </div>

      {/* Top areas */}
      <div className="glass-card p-6">
        <h2 className="text-lg font-semibold text-white mb-4">📊 Top Waste-Generating Areas</h2>
        {dashboard?.areaStats?.length > 0 ? (
          <div className="space-y-3">
            {dashboard.areaStats.map((area, i) => (
              <div key={i} className="flex items-center gap-4 p-3 rounded-xl bg-dark-700/40">
                <span className="w-8 h-8 rounded-lg bg-dark-600 flex items-center justify-center text-sm font-bold text-dark-300">
                  #{i + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-dark-200 truncate">{area._id || 'Unknown Area'}</p>
                  <p className="text-xs text-dark-500">{area.count} reports</p>
                </div>
                <div className="w-32 h-2 rounded-full bg-dark-700 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-primary to-accent"
                    style={{ width: `${Math.min(100, (area.count / (dashboard.areaStats[0]?.count || 1)) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-dark-500 text-center py-6">No area data available</p>
        )}
      </div>
    </div>
  );
};

export default MunicipalDashboard;
