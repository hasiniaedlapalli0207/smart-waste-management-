const mongoose = require('mongoose');

const donationSchema = new mongoose.Schema({
  report: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Report',
    required: true,
  },
  claimedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  pickupDate: {
    type: Date,
  },
  status: {
    type: String,
    enum: ['claimed', 'scheduled', 'picked-up', 'donated'],
    default: 'claimed',
  },
  notes: {
    type: String,
    maxlength: 300,
  },
}, {
  timestamps: true,
});

donationSchema.index({ claimedBy: 1, status: 1 });
donationSchema.index({ report: 1 });

module.exports = mongoose.model('Donation', donationSchema);
