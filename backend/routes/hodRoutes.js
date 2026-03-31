const express = require('express');
const { createClass, getClasses, assignStaffToClass, assignStudentToClass, getHodGrievances, reassignGrievance, getDepartmentStudents, assignStudentsBulkToClass } = require('../controllers/hodController');
const { protect, restrictTo } = require('../middleware/authMiddleware');

const router = express.Router();

// Only hod can access these endpoints
router.use(protect, restrictTo('hod'));

router.post('/class', createClass);
router.get('/classes', getClasses);
router.put('/class/assign-staff', assignStaffToClass);
router.put('/student/assign-class', assignStudentToClass);
router.get('/students', getDepartmentStudents);
router.put('/student/assign-class-bulk', assignStudentsBulkToClass);
router.get('/grievances', getHodGrievances);
router.put('/grievance/reassign', reassignGrievance);

module.exports = router;
