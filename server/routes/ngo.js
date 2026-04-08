const express = require('express');
const router = express.Router();
const {
  getAvailableWaste, claimReport, getMyPickups, updatePickup,
} = require('../controllers/ngoController');
const protect = require('../middleware/auth');
const authorize = require('../middleware/role');

router.use(protect, authorize('ngo', 'admin'));

router.get('/available', getAvailableWaste);
router.post('/claim/:reportId', claimReport);
router.get('/my-pickups', getMyPickups);
router.put('/pickups/:id', updatePickup);

module.exports = router;
