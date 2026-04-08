import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import API from '../../api/axios';
import StatsCard from '../../components/StatsCard';
import { Package, Truck, CheckCircle, Heart } from 'lucide-react';
import { Link } from 'react-router-dom';

const NGODashboard = () => {
  const { user } = useAuth();
  const [pickups, setPickups] = useState([]);
  const [available, setAvailable] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [pickupsRes, availableRes] = await Promise.all([
          API.get('/ngo/my-pickups?limit=5'),
          API.get('/ngo/available?limit=1'),
        ]);
        setPickups(pickupsRes.data.donations || []);
        setAvailable(availableRes.data.pagination?.total || 0);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const claimedCount = pickups.filter(p => p.status === 'claimed').length;
  const pickedUpCount = pickups.filter(p => p.status === 'picked-up' || p.status === 'donated').length;

  if (loading) return <div className="text-center py-20 text-dark-400">Loading...</div>;

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white">🤝 NGO Dashboard</h1>
        <p className="text-dark-400 mt-1">Welcome, {user?.organization || user?.name}</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 stagger-children">
        <StatsCard icon={Package} label="Available Items" value={available} color="accent" />
        <StatsCard icon={Truck} label="Active Pickups" value={claimedCount} color="secondary" />
        <StatsCard icon={CheckCircle} label="Completed" value={pickedUpCount} color="primary" />
        <StatsCard icon={Heart} label="Total Claims" value={pickups.length} color="danger" />
      </div>

      {/* Quick Actions */}
      <div className="grid sm:grid-cols-2 gap-4">
        <Link to="/ngo/available" className="glass-card p-6 flex items-center gap-4 group no-underline">
          <div className="w-12 h-12 rounded-xl bg-accent/15 flex items-center justify-center group-hover:scale-110 transition-transform">
            <Package className="w-6 h-6 text-accent" />
          </div>
          <div>
            <h3 className="text-white font-semibold">Browse Available Waste</h3>
            <p className="text-dark-400 text-sm">{available} donatable items waiting</p>
          </div>
        </Link>
        <Link to="/ngo/pickups" className="glass-card p-6 flex items-center gap-4 group no-underline">
          <div className="w-12 h-12 rounded-xl bg-secondary/15 flex items-center justify-center group-hover:scale-110 transition-transform">
            <Truck className="w-6 h-6 text-secondary" />
          </div>
          <div>
            <h3 className="text-white font-semibold">My Pickups</h3>
            <p className="text-dark-400 text-sm">Track your claimed items</p>
          </div>
        </Link>
      </div>

      {/* Recent pickups */}
      <div className="glass-card p-6">
        <h2 className="text-lg font-semibold text-white mb-4">Recent Claims</h2>
        {pickups.length === 0 ? (
          <p className="text-dark-500 text-center py-6">No pickups yet. Browse available waste to get started!</p>
        ) : (
          <div className="space-y-3">
            {pickups.slice(0, 5).map(p => (
              <div key={p._id} className="p-4 rounded-xl bg-dark-700/40 border border-dark-600/30">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-medium text-dark-200">{p.report?.title || 'Report'}</p>
                    <p className="text-xs text-dark-500 mt-1">{p.report?.address || 'No address'}</p>
                  </div>
                  <span className={`badge badge-${p.status}`}>{p.status}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default NGODashboard;
