const Report = require('../models/Report');
const Donation = require('../models/Donation');
const { createNotification } = require('../utils/helpers');

// @desc    Get available donatable/reusable waste
// @route   GET /api/ngo/available
exports.getAvailableWaste = async (req, res) => {
  try {
    const { category, page = 1, limit = 20 } = req.query;
    const query = {
      wasteType: 'donatable',
      status: 'approved',
    };
    if (category) query.category = category;

    const reports = await Report.find(query)
      .populate('reporter', 'name email')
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

// @desc    Claim a report for pickup
// @route   POST /api/ngo/claim/:reportId
exports.claimReport = async (req, res) => {
  try {
    const report = await Report.findById(req.params.reportId).populate('reporter', 'name email');
    if (!report) {
      return res.status(404).json({ success: false, message: 'Report not found' });
    }

    if (report.status !== 'approved') {
      return res.status(400).json({ success: false, message: 'Report is not available for claiming' });
    }

    // Check if already claimed
    const existingClaim = await Donation.findOne({ report: report._id });
    if (existingClaim) {
      return res.status(400).json({ success: false, message: 'Report already claimed' });
    }

    const donation = await Donation.create({
      report: report._id,
      claimedBy: req.user._id,
      pickupDate: req.body.pickupDate,
      notes: req.body.notes,
    });

    // Update report status
    report.status = 'assigned';
    report.assignedTo = req.user._id;
    await report.save();

    // Notify reporter
    await createNotification({
      user: report.reporter._id,
      title: 'Report Claimed by NGO 🤝',
      message: `Your donatable waste report "${report.title}" has been claimed by ${req.user.organization || req.user.name} for pickup.`,
      type: 'donation',
      link: `/reports/${report._id}`,
    });

    res.status(201).json({ success: true, donation });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get NGO's claimed pickups
// @route   GET /api/ngo/my-pickups
exports.getMyPickups = async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const query = { claimedBy: req.user._id };
    if (status) query.status = status;

    const donations = await Donation.find(query)
      .populate({
        path: 'report',
        populate: { path: 'reporter', select: 'name email phone' },
      })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Donation.countDocuments(query);

    res.json({
      success: true,
      donations,
      pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update pickup status
// @route   PUT /api/ngo/pickups/:id
exports.updatePickup = async (req, res) => {
  try {
    const donation = await Donation.findById(req.params.id)
      .populate({ path: 'report', populate: { path: 'reporter', select: 'name email' } });

    if (!donation) {
      return res.status(404).json({ success: false, message: 'Pickup not found' });
    }

    if (donation.claimedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not your pickup' });
    }

    const { status, pickupDate, notes } = req.body;
    if (status) donation.status = status;
    if (pickupDate) donation.pickupDate = pickupDate;
    if (notes) donation.notes = notes;
    await donation.save();

    // Update report status based on donation status
    if (status === 'picked-up') {
      await Report.findByIdAndUpdate(donation.report._id, { status: 'collected' });
    } else if (status === 'donated') {
      await Report.findByIdAndUpdate(donation.report._id, { status: 'donated' });
    }

    // Notify reporter
    if (donation.report && donation.report.reporter) {
      const statusMessages = {
        'scheduled': 'Pickup has been scheduled',
        'picked-up': 'Your waste has been picked up! 🚛',
        'donated': 'Your waste has been successfully donated! 🎉',
      };
      if (statusMessages[status]) {
        await createNotification({
          user: donation.report.reporter._id,
          title: statusMessages[status],
          message: `Update for "${donation.report.title}": ${statusMessages[status]}`,
          type: 'pickup',
          link: `/reports/${donation.report._id}`,
        });
      }
    }

    res.json({ success: true, donation });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
