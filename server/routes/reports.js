const express = require('express');
const router = express.Router();
const {
  createReport, getReports, getReport, getMyReports, updateReport, deleteReport,
} = require('../controllers/reportController');
const protect = require('../middleware/auth');
const authorize = require('../middleware/role');
const upload = require('../middleware/upload');

router.post('/', protect, upload.array('images', 5), createReport);
router.get('/', protect, getReports);
router.get('/my', protect, getMyReports);
router.get('/:id', protect, getReport);
router.put('/:id', protect, authorize('admin', 'municipal'), updateReport);
router.delete('/:id', protect, authorize('admin'), deleteReport);

module.exports = router;
