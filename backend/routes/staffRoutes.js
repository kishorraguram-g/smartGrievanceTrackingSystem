const express = require('express');
const { getStaffGrievances, updateStatus } = require('../controllers/grievanceController');
const { protect, restrictTo } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect, restrictTo('staff'));

router.get('/grievances', getStaffGrievances);
router.put('/grievance/:id/status', updateStatus);

module.exports = router;
