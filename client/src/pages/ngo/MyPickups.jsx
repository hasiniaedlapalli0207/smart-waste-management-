import { useState, useEffect } from 'react';
import API from '../../api/axios';
import StatusBadge from '../../components/StatusBadge';
import { Truck, Package, MapPin, Calendar, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';

const MyPickups = () => {
  const [pickups, setPickups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  const fetchPickups = async () => {
    setLoading(true);
    try {
      const params = filter ? `?status=${filter}` : '';
      const { data } = await API.get(`/ngo/my-pickups${params}`);
      setPickups(data.donations || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchPickups(); }, [filter]);

  const updateStatus = async (pickupId, newStatus) => {
    try {
      await API.put(`/ngo/pickups/${pickupId}`, { status: newStatus });
      toast.success(`Status updated to "${newStatus}"`);
      fetchPickups();
    } catch (err) {
      toast.error('Update failed');
    }
  };

  const statusFlow = {
    claimed: 'scheduled',
    scheduled: 'picked-up',
    'picked-up': 'donated',
  };

  const statusLabels = {
    claimed: 'Mark as Scheduled',
    scheduled: 'Mark as Picked Up',
    'picked-up': 'Mark as Donated',
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">🚛 My Pickups</h1>
          <p className="text-dark-400 mt-1">Track and manage your claimed items</p>
        </div>

        <select className="form-input w-auto" value={filter} onChange={e => setFilter(e.target.value)}>
          <option value="">All</option>
          <option value="claimed">Claimed</option>
          <option value="scheduled">Scheduled</option>
          <option value="picked-up">Picked Up</option>
          <option value="donated">Donated</option>
        </select>
      </div>

      {/* Status flow */}
      <div className="glass-card p-4">
        <div className="flex items-center justify-center gap-2 text-xs">
          {['claimed', 'scheduled', 'picked-up', 'donated'].map((s, i) => (
            <div key={s} className="flex items-center gap-2">
              <StatusBadge status={s} />
              {i < 3 && <ArrowRight className="w-3 h-3 text-dark-500" />}
            </div>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="text-center py-10 text-dark-400">Loading...</div>
      ) : pickups.length === 0 ? (
        <div className="glass-card p-10 text-center">
          <Truck className="w-12 h-12 text-dark-600 mx-auto mb-3" />
          <p className="text-dark-400">No pickups found</p>
        </div>
      ) : (
        <div className="space-y-3 stagger-children">
          {pickups.map(pickup => (
            <div key={pickup._id} className="glass-card p-5 animate-fade-in">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h3 className="text-sm font-semibold text-dark-100">{pickup.report?.title || 'Report'}</h3>
                    <StatusBadge status={pickup.status} />
                  </div>

                  <p className="text-xs text-dark-400 line-clamp-2 mb-3">{pickup.report?.description}</p>

                  <div className="flex flex-wrap gap-4 text-xs text-dark-500">
                    {pickup.report?.address && (
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> {pickup.report.address}
                      </span>
                    )}
                    {pickup.report?.category && (
                      <span className="flex items-center gap-1">
                        <Package className="w-3 h-3" /> {pickup.report.category}
                      </span>
                    )}
                    {pickup.pickupDate && (
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" /> {new Date(pickup.pickupDate).toLocaleDateString()}
                      </span>
                    )}
                  </div>

                  {pickup.report?.reporter && (
                    <p className="text-xs text-dark-500 mt-2">
                      Reporter: {pickup.report.reporter.name} ({pickup.report.reporter.phone || pickup.report.reporter.email})
                    </p>
                  )}
                </div>

                {/* Action */}
                {statusFlow[pickup.status] && (
                  <button
                    onClick={() => updateStatus(pickup._id, statusFlow[pickup.status])}
                    className="btn btn-sm btn-primary flex-shrink-0"
                  >
                    <ArrowRight className="w-4 h-4" />
                    {statusLabels[pickup.status]}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyPickups;
