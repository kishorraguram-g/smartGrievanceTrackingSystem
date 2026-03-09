const express = require('express');
const {
  createGrievance,
  getGrievances,
  getGrievanceById,
  updateGrievanceStatus,
  manualEscalate
} = require('../controllers/grievanceController');
const { protect, restrictTo } = require('../middleware/authMiddleware');

const router = express.Router();

// Routes applying 'protect' middleware ensures user is authenticated
router.route('/')
  .post(protect, restrictTo('student'), createGrievance)
  .get(protect, getGrievances); // getGrievances logic internally filters by role

router.route('/:id')
  .get(protect, getGrievanceById);

// Staff/Admin only route for updating status of a grievance
router.route('/:id/status')
  .put(protect, restrictTo('advisor', 'hod', 'admin'), updateGrievanceStatus);

// Admin only route to manually redirect/escalate tickets
router.route('/:id/escalate')
  .put(protect, restrictTo('admin'), manualEscalate);

module.exports = router;
