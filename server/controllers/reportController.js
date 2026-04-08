const Report = require('../models/Report');
const User = require('../models/User');
const { createNotification, calculatePoints } = require('../utils/helpers');

// @desc    Create a new waste report
// @route   POST /api/reports
exports.createReport = async (req, res) => {
  try {
    const { title, description, wasteType, category, priority, latitude, longitude, address } = req.body;

    // Handle uploaded images
    let images = [];
    if (req.files && req.files.length > 0) {
      images = req.files.map(file => file.path || file.filename);
    }

    // Build location
    const location = {
      type: 'Point',
      coordinates: [parseFloat(longitude) || 0, parseFloat(latitude) || 0],
    };

    const report = await Report.create({
      reporter: req.user._id,
      title,
      description,
      images,
      location,
      address,
      wasteType,
      category: category || 'other',
      priority: priority || 'medium',
    });

    // Notify user
    await createNotification({
      user: req.user._id,
      title: 'Report Submitted',
      message: `Your waste report "${title}" has been submitted and is pending review.`,
      type: 'report_update',
      link: `/reports/${report._id}`,
    });

    res.status(201).json({ success: true, report });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all reports with filters
// @route   GET /api/reports
exports.getReports = async (req, res) => {
  try {
    const { status, wasteType, priority, category, page = 1, limit = 20 } = req.query;
    const query = {};

    if (status) query.status = status;
    if (wasteType) query.wasteType = wasteType;
    if (priority) query.priority = priority;
    if (category) query.category = category;

    // Non-admin users only see approved+ reports
    if (req.user.role === 'user') {
      query.$or = [
        { reporter: req.user._id },
        { status: { $ne: 'pending' } },
      ];
    }

    const reports = await Report.find(query)
      .populate('reporter', 'name email avatar')
      .populate('assignedTo', 'name email organization')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Report.countDocuments(query);

    res.json({
      success: true,
      reports,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single report
// @route   GET /api/reports/:id
exports.getReport = async (req, res) => {
  try {
    const report = await Report.findById(req.params.id)
      .populate('reporter', 'name email avatar')
      .populate('assignedTo', 'name email organization')
      .populate({
        path: 'feedback',
        populate: { path: 'user', select: 'name avatar' },
      });

    if (!report) {
      return res.status(404).json({ success: false, message: 'Report not found' });
    }

    res.json({ success: true, report });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get user's own reports
// @route   GET /api/reports/my
exports.getMyReports = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;

    const reports = await Report.find({ reporter: req.user._id })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Report.countDocuments({ reporter: req.user._id });

    res.json({
      success: true,
      reports,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update report status
// @route   PUT /api/reports/:id
exports.updateReport = async (req, res) => {
  try {
    const report = await Report.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('reporter', 'name email');

    if (!report) {
      return res.status(404).json({ success: false, message: 'Report not found' });
    }

    // Notify the reporter of the status change
    if (req.body.status) {
      await createNotification({
        user: report.reporter._id,
        title: 'Report Status Updated',
        message: `Your report "${report.title}" status changed to "${req.body.status}".`,
        type: 'report_update',
        link: `/reports/${report._id}`,
      });
    }

    res.json({ success: true, report });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete a report
// @route   DELETE /api/reports/:id
exports.deleteReport = async (req, res) => {
  try {
    const report = await Report.findByIdAndDelete(req.params.id);
    if (!report) {
      return res.status(404).json({ success: false, message: 'Report not found' });
    }
    res.json({ success: true, message: 'Report deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
