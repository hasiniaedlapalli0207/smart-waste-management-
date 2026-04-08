const express = require('express');
const router = express.Router();
const {
  getDashboard, getReports, assignReport, getAnalytics, exportData,
} = require('../controllers/municipalController');
const protect = require('../middleware/auth');
const authorize = require('../middleware/role');

router.use(protect, authorize('municipal', 'admin'));

router.get('/dashboard', getDashboard);
router.get('/reports', getReports);
router.put('/reports/:id/assign', assignReport);
router.get('/analytics', getAnalytics);
router.get('/export', exportData);

module.exports = router;
