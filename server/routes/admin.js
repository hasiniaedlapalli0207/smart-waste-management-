const express = require('express');
const router = express.Router();
const {
  getReports, approveReport, rejectReport, getUsers, updateUser, getStats,
} = require('../controllers/adminController');
const protect = require('../middleware/auth');
const authorize = require('../middleware/role');

router.use(protect, authorize('admin'));

router.get('/reports', getReports);
router.put('/reports/:id/approve', approveReport);
router.put('/reports/:id/reject', rejectReport);
router.get('/users', getUsers);
router.put('/users/:id', updateUser);
router.get('/stats', getStats);

module.exports = router;
