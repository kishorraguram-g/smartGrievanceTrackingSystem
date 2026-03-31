const express = require('express');
const { submitGrievance, getStudentGrievances, escalateGrievance } = require('../controllers/grievanceController');
const { protect, restrictTo } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect, restrictTo('student'));

router.post('/grievance', submitGrievance);
router.get('/grievance', getStudentGrievances);
router.put('/grievance/:id/escalate', escalateGrievance);

module.exports = router;
