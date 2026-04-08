const Report = require('../models/Report');
const User = require('../models/User');
const { createNotification, calculatePoints } = require('../utils/helpers');

// @desc    Get all reports for admin (with pending filter)
// @route   GET /api/admin/reports
exports.getReports = async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const query = {};
    if (status) query.status = status;

    const reports = await Report.find(query)
      .populate('reporter', 'name email avatar')
      .sort({ createdAt: -1 })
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

// @desc    Approve a report
// @route   PUT /api/admin/reports/:id/approve
exports.approveReport = async (req, res) => {
  try {
    const report = await Report.findById(req.params.id).populate('reporter', 'name email');
    if (!report) {
      return res.status(404).json({ success: false, message: 'Report not found' });
    }

    report.status = 'approved';
    const points = calculatePoints(report.wasteType);
    report.pointsAwarded = points;
    await report.save();

    // Award points to reporter
    await User.findByIdAndUpdate(report.reporter._id, { $inc: { points } });

    // Notify reporter
    await createNotification({
      user: report.reporter._id,
      title: 'Report Approved! 🎉',
      message: `Your report "${report.title}" has been approved. You earned ${points} points!`,
      type: 'points',
      link: `/reports/${report._id}`,
    });

    res.json({ success: true, report });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Reject a report
// @route   PUT /api/admin/reports/:id/reject
exports.rejectReport = async (req, res) => {
  try {
    const report = await Report.findById(req.params.id).populate('reporter', 'name email');
    if (!report) {
      return res.status(404).json({ success: false, message: 'Report not found' });
    }

    report.status = 'rejected';
    report.isDuplicate = req.body.isDuplicate || false;
    await report.save();

    await createNotification({
      user: report.reporter._id,
      title: 'Report Rejected',
      message: `Your report "${report.title}" has been rejected.${req.body.reason ? ' Reason: ' + req.body.reason : ''}`,
      type: 'report_update',
      link: `/reports/${report._id}`,
    });

    res.json({ success: true, report });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all users
// @route   GET /api/admin/users
exports.getUsers = async (req, res) => {
  try {
    const { role, page = 1, limit = 20 } = req.query;
    const query = {};
    if (role) query.role = role;

    const users = await User.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await User.countDocuments(query);

    res.json({
      success: true,
      users,
      pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update user (activate/deactivate)
// @route   PUT /api/admin/users/:id
exports.updateUser = async (req, res) => {
  try {
    const { isActive, role } = req.body;
    const updateData = {};
    if (isActive !== undefined) updateData.isActive = isActive;
    if (role) updateData.role = role;

    const user = await User.findByIdAndUpdate(req.params.id, updateData, { new: true });
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.json({ success: true, user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get platform statistics
// @route   GET /api/admin/stats
exports.getStats = async (req, res) => {
  try {
    const [totalUsers, totalReports, pendingReports, approvedReports, collectedReports] = await Promise.all([
      User.countDocuments(),
      Report.countDocuments(),
      Report.countDocuments({ status: 'pending' }),
      Report.countDocuments({ status: 'approved' }),
      Report.countDocuments({ status: 'collected' }),
    ]);

    const wasteTypeStats = await Report.aggregate([
      { $group: { _id: '$wasteType', count: { $sum: 1 } } },
    ]);

    const recentReports = await Report.find()
      .populate('reporter', 'name')
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({
      success: true,
      stats: {
        totalUsers,
        totalReports,
        pendingReports,
        approvedReports,
        collectedReports,
        wasteTypeStats,
        recentReports,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
