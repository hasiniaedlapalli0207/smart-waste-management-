const Report = require('../models/Report');
const User = require('../models/User');
const Donation = require('../models/Donation');

// @desc    Get municipal dashboard data
// @route   GET /api/municipal/dashboard
exports.getDashboard = async (req, res) => {
  try {
    const [totalReports, activeReports, collectedReports, criticalReports] = await Promise.all([
      Report.countDocuments({ status: { $ne: 'pending' } }),
      Report.countDocuments({ status: { $in: ['approved', 'assigned', 'in-progress'] } }),
      Report.countDocuments({ status: 'collected' }),
      Report.countDocuments({ priority: 'critical', status: { $nin: ['collected', 'donated', 'rejected'] } }),
    ]);

    // Heatmap data - reports with location
    const heatmapData = await Report.find(
      { status: { $ne: 'rejected' }, 'location.coordinates': { $exists: true } },
      { location: 1, wasteType: 1, priority: 1, status: 1, title: 1 }
    ).limit(500);

    // Area-wise breakdown
    const areaStats = await Report.aggregate([
      { $match: { status: { $ne: 'rejected' } } },
      { $group: { _id: '$address', count: { $sum: 1 }, types: { $push: '$wasteType' } } },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]);

    res.json({
      success: true,
      dashboard: {
        totalReports,
        activeReports,
        collectedReports,
        criticalReports,
        heatmapData,
        areaStats,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get verified reports for municipal
// @route   GET /api/municipal/reports
exports.getReports = async (req, res) => {
  try {
    const { status, wasteType, priority, page = 1, limit = 20 } = req.query;
    const query = { status: { $ne: 'pending' } };

    if (status) query.status = status;
    if (wasteType) query.wasteType = wasteType;
    if (priority) query.priority = priority;

    const reports = await Report.find(query)
      .populate('reporter', 'name email')
      .populate('assignedTo', 'name organization')
      .sort({ priority: -1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Report.countDocuments(query);

    res.json({
      success: true,
      reports,
      pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Assign collection team to a report
// @route   PUT /api/municipal/reports/:id/assign
exports.assignReport = async (req, res) => {
  try {
    const { assignedTo } = req.body;
    const report = await Report.findByIdAndUpdate(
      req.params.id,
      { assignedTo, status: 'assigned' },
      { new: true }
    ).populate('reporter', 'name email').populate('assignedTo', 'name organization');

    if (!report) {
      return res.status(404).json({ success: false, message: 'Report not found' });
    }

    res.json({ success: true, report });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get analytics data
// @route   GET /api/municipal/analytics
exports.getAnalytics = async (req, res) => {
  try {
    // Waste type distribution
    const wasteTypeDistribution = await Report.aggregate([
      { $match: { status: { $ne: 'rejected' } } },
      { $group: { _id: '$wasteType', count: { $sum: 1 } } },
    ]);

    // Category breakdown
    const categoryBreakdown = await Report.aggregate([
      { $match: { status: { $ne: 'rejected' } } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    // Priority distribution
    const priorityDistribution = await Report.aggregate([
      { $match: { status: { $ne: 'rejected' } } },
      { $group: { _id: '$priority', count: { $sum: 1 } } },
    ]);

    // Weekly report trend (last 8 weeks)
    const eightWeeksAgo = new Date();
    eightWeeksAgo.setDate(eightWeeksAgo.getDate() - 56);

    const weeklyTrend = await Report.aggregate([
      { $match: { createdAt: { $gte: eightWeeksAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%U', date: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // Donation statistics
    const donationStats = await Donation.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    res.json({
      success: true,
      analytics: {
        wasteTypeDistribution,
        categoryBreakdown,
        priorityDistribution,
        weeklyTrend,
        donationStats,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Export reports as CSV
// @route   GET /api/municipal/export
exports.exportData = async (req, res) => {
  try {
    const reports = await Report.find({ status: { $ne: 'rejected' } })
      .populate('reporter', 'name email')
      .populate('assignedTo', 'name organization')
      .sort({ createdAt: -1 });

    // Build CSV
    const header = 'ID,Title,Description,Waste Type,Category,Priority,Status,Address,Reporter,Assigned To,Created At\n';
    const rows = reports.map(r =>
      `${r._id},"${r.title}","${(r.description || '').replace(/"/g, '""')}",${r.wasteType},${r.category},${r.priority},${r.status},"${r.address || ''}","${r.reporter?.name || ''}","${r.assignedTo?.name || ''}",${r.createdAt.toISOString()}`
    ).join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=waste-reports.csv');
    res.send(header + rows);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
