import { useState, useEffect } from 'react';
import API from '../../api/axios';
import ReportCard from '../../components/ReportCard';
import { Package, HandHeart } from 'lucide-react';
import toast from 'react-hot-toast';

const AvailableWaste = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [claimingId, setClaimingId] = useState(null);
  const [pickupDate, setPickupDate] = useState('');
  const [notes, setNotes] = useState('');

  const fetchReports = async () => {
    setLoading(true);
    try {
      const params = filter ? `?category=${filter}` : '';
      const { data } = await API.get(`/ngo/available${params}`);
      setReports(data.reports || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchReports(); }, [filter]);

  const handleClaim = async (reportId) => {
    try {
      await API.post(`/ngo/claim/${reportId}`, { pickupDate, notes });
      toast.success('Item claimed! 🎉 The reporter has been notified.');
      setClaimingId(null);
      setPickupDate('');
      setNotes('');
      fetchReports();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Claim failed');
    }
  };

  const categories = ['clothes', 'books', 'furniture', 'food'];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">📦 Available Donatable Waste</h1>
          <p className="text-dark-400 mt-1">Claim reusable items for redistribution</p>
        </div>
      </div>

      {/* Category filters */}
      <div className="flex flex-wrap gap-2">
        <button onClick={() => setFilter('')}
          className={`btn btn-sm ${!filter ? 'btn-primary' : 'btn-ghost'}`}>All</button>
        {categories.map(cat => (
          <button key={cat} onClick={() => setFilter(cat)}
            className={`btn btn-sm ${filter === cat ? 'btn-primary' : 'btn-ghost'}`}>
            {cat.charAt(0).toUpperCase() + cat.slice(1)}
          </button>
        ))}
      </div>

      {/* Claim modal */}
      {claimingId && (
        <div className="glass-card p-6 border-accent/30 bg-gradient-to-br from-accent/5 to-transparent">
          <h3 className="text-base font-semibold text-white mb-3 flex items-center gap-2">
            <HandHeart className="w-5 h-5 text-accent" /> Claim This Item
          </h3>
          <div className="space-y-3">
            <div className="form-group mb-0">
              <label className="form-label">Preferred Pickup Date</label>
              <input type="date" className="form-input" value={pickupDate}
                onChange={e => setPickupDate(e.target.value)} />
            </div>
            <div className="form-group mb-0">
              <label className="form-label">Notes (optional)</label>
              <input type="text" className="form-input" placeholder="Any special instructions..."
                value={notes} onChange={e => setNotes(e.target.value)} />
            </div>
            <div className="flex gap-3">
              <button onClick={() => handleClaim(claimingId)} className="btn btn-primary">
                <HandHeart className="w-4 h-4" /> Confirm Claim
              </button>
              <button onClick={() => setClaimingId(null)} className="btn btn-ghost">Cancel</button>
            </div>
          </div>
        </div>
      )}

      {loading ? (
        <div className="text-center py-10 text-dark-400">Loading...</div>
      ) : reports.length === 0 ? (
        <div className="glass-card p-10 text-center">
          <Package className="w-12 h-12 text-dark-600 mx-auto mb-3" />
          <p className="text-dark-400">No donatable waste available right now</p>
        </div>
      ) : (
        <div className="space-y-3 stagger-children">
          {reports.map(report => (
            <ReportCard
              key={report._id}
              report={report}
              actions={
                <button onClick={(e) => { e.stopPropagation(); setClaimingId(report._id); }}
                  className="btn btn-sm btn-primary">
                  <HandHeart className="w-4 h-4" /> Claim for Pickup
                </button>
              }
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default AvailableWaste;
