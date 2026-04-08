import StatusBadge from './StatusBadge';
import { MapPin, Clock, User } from 'lucide-react';

const ReportCard = ({ report, onClick, actions }) => {
  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-IN', {
      day: 'numeric', month: 'short', year: 'numeric',
    });
  };

  return (
    <div className="glass-card p-5 animate-fade-in cursor-pointer" onClick={() => onClick?.(report)}>
      <div className="flex gap-4">
        {/* Image thumbnail */}
        {report.images?.[0] && (
          <div className="w-20 h-20 rounded-xl overflow-hidden flex-shrink-0 bg-dark-700">
            <img
              src={report.images[0].startsWith('http') ? report.images[0] : `/uploads/${report.images[0]}`}
              alt={report.title}
              className="w-full h-full object-cover"
              onError={(e) => { e.target.style.display = 'none'; }}
            />
          </div>
        )}

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 mb-2">
            <h3 className="text-sm font-semibold text-dark-100 truncate">{report.title}</h3>
            <StatusBadge status={report.status} />
          </div>

          <p className="text-xs text-dark-400 line-clamp-2 mb-3">{report.description}</p>

          <div className="flex flex-wrap gap-2 mb-3">
            <StatusBadge status={report.wasteType} type="waste" />
            <StatusBadge status={report.priority} type="priority" />
          </div>

          <div className="flex items-center gap-4 text-xs text-dark-500">
            {report.address && (
              <span className="flex items-center gap-1 truncate">
                <MapPin className="w-3 h-3" /> {report.address}
              </span>
            )}
            <span className="flex items-center gap-1 flex-shrink-0">
              <Clock className="w-3 h-3" /> {formatDate(report.createdAt)}
            </span>
            {report.reporter?.name && (
              <span className="flex items-center gap-1 flex-shrink-0">
                <User className="w-3 h-3" /> {report.reporter.name}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Action buttons */}
      {actions && (
        <div className="flex gap-2 mt-4 pt-3 border-t border-dark-700/50">
          {actions}
        </div>
      )}
    </div>
  );
};

export default ReportCard;
