import { useState, useEffect } from 'react';
import API from '../api/axios';
import MapView from '../components/MapView';
import StatusBadge from '../components/StatusBadge';
import { Filter, X } from 'lucide-react';

const WasteMap = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ wasteType: '', priority: '', status: '' });
  const [selectedReport, setSelectedReport] = useState(null);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    const fetchReports = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (filters.wasteType) params.append('wasteType', filters.wasteType);
        if (filters.priority) params.append('priority', filters.priority);
        if (filters.status) params.append('status', filters.status);
        params.append('limit', '200');

        const { data } = await API.get(`/reports?${params.toString()}`);
        setReports(data.reports || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchReports();
  }, [filters]);

  const resetFilters = () => setFilters({ wasteType: '', priority: '', status: '' });

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">🗺️ Waste Map</h1>
          <p className="text-dark-400 mt-1">{reports.length} reports shown</p>
        </div>
        <button onClick={() => setShowFilters(!showFilters)} className="btn btn-ghost">
          <Filter className="w-4 h-4" /> Filters
        </button>
      </div>

      {/* Filters */}
      {showFilters && (
        <div className="glass-card p-4 flex flex-wrap gap-3 items-end animate-fade-in">
          <div>
            <label className="form-label text-xs">Waste Type</label>
            <select className="form-input py-2 text-sm" value={filters.wasteType}
              onChange={e => setFilters(f => ({ ...f, wasteType: e.target.value }))}>
              <option value="">All Types</option>
              <option value="recyclable">♻️ Recyclable</option>
              <option value="non-recyclable">🚫 Non-Recyclable</option>
              <option value="donatable">🎁 Donatable</option>
            </select>
          </div>
          <div>
            <label className="form-label text-xs">Priority</label>
            <select className="form-input py-2 text-sm" value={filters.priority}
              onChange={e => setFilters(f => ({ ...f, priority: e.target.value }))}>
              <option value="">All</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </select>
          </div>
          <div>
            <label className="form-label text-xs">Status</label>
            <select className="form-input py-2 text-sm" value={filters.status}
              onChange={e => setFilters(f => ({ ...f, status: e.target.value }))}>
              <option value="">All</option>
              <option value="approved">Approved</option>
              <option value="assigned">Assigned</option>
              <option value="in-progress">In Progress</option>
              <option value="collected">Collected</option>
            </select>
          </div>
          <button onClick={resetFilters} className="btn btn-ghost btn-sm">
            <X className="w-3 h-3" /> Reset
          </button>
        </div>
      )}

      {/* Map */}
      <div className="glass-card overflow-hidden">
        {loading ? (
          <div className="h-[500px] flex items-center justify-center text-dark-400">Loading map data...</div>
        ) : (
          <MapView
            reports={reports}
            height="500px"
            onMarkerClick={setSelectedReport}
          />
        )}
      </div>

      {/* Selected report detail */}
      {selectedReport && (
        <div className="glass-card p-5 animate-fade-in">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-base font-semibold text-white">{selectedReport.title}</h3>
              <p className="text-sm text-dark-400 mt-1">{selectedReport.description}</p>
              <div className="flex flex-wrap gap-2 mt-3">
                <StatusBadge status={selectedReport.wasteType} type="waste" />
                <StatusBadge status={selectedReport.priority} type="priority" />
                <StatusBadge status={selectedReport.status} />
              </div>
              <p className="text-xs text-dark-500 mt-2">{selectedReport.address}</p>
            </div>
            <button onClick={() => setSelectedReport(null)} className="text-dark-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {/* Legend */}
      <div className="glass-card p-4 flex flex-wrap items-center gap-6">
        <span className="text-xs text-dark-400 font-medium">Legend:</span>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-[#10B981]" />
          <span className="text-xs text-dark-300">Recyclable</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-[#EF4444]" />
          <span className="text-xs text-dark-300">Non-Recyclable</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-[#F59E0B]" />
          <span className="text-xs text-dark-300">Donatable</span>
        </div>
        <span className="text-xs text-dark-500 ml-auto">Marker size = priority level</span>
      </div>
    </div>
  );
};

export default WasteMap;
