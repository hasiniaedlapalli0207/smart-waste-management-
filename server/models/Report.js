const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  reporter: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  title: {
    type: String,
    required: [true, 'Report title is required'],
    trim: true,
    maxlength: 100,
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    maxlength: 500,
  },
  images: [{
    type: String, // Cloudinary URLs or local paths
  }],
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point',
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      required: true,
    },
  },
  address: {
    type: String,
    trim: true,
  },
  wasteType: {
    type: String,
    enum: ['recyclable', 'non-recyclable', 'donatable'],
    required: [true, 'Waste type is required'],
  },
  category: {
    type: String,
    enum: ['clothes', 'books', 'furniture', 'food', 'plastic', 'metal', 'organic', 'e-waste', 'glass', 'paper', 'other'],
    default: 'other',
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'medium',
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'assigned', 'in-progress', 'collected', 'donated', 'rejected'],
    default: 'pending',
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  isDuplicate: {
    type: Boolean,
    default: false,
  },
  pointsAwarded: {
    type: Number,
    default: 0,
  },
  feedback: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Feedback',
  }],
}, {
  timestamps: true,
});

// Geospatial index for location-based queries
reportSchema.index({ location: '2dsphere' });
reportSchema.index({ status: 1, wasteType: 1 });
reportSchema.index({ reporter: 1, createdAt: -1 });

module.exports = mongoose.model('Report', reportSchema);
