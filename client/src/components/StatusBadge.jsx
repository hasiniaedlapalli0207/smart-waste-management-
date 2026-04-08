const StatusBadge = ({ status, type = 'status' }) => {
  const className = type === 'waste'
    ? `badge badge-${status}`
    : `badge badge-${status}`;

  const labels = {
    // Statuses
    pending: '⏳ Pending',
    approved: '✅ Approved',
    assigned: '📋 Assigned',
    'in-progress': '🔄 In Progress',
    collected: '✔️ Collected',
    donated: '🎁 Donated',
    rejected: '❌ Rejected',
    // Waste types
    recyclable: '♻️ Recyclable',
    'non-recyclable': '🚫 Non-Recyclable',
    donatable: '🎁 Donatable',
    // Priorities
    low: 'Low',
    medium: 'Medium',
    high: '🔥 High',
    critical: '🚨 Critical',
    // Donation statuses
    claimed: '📌 Claimed',
    scheduled: '📅 Scheduled',
    'picked-up': '🚛 Picked Up',
  };

  return <span className={className}>{labels[status] || status}</span>;
};

export default StatusBadge;
