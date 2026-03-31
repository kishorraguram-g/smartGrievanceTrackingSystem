const express = require('express');
const { createDepartment, getDepartments, deleteDepartment, createUser, getUsers, deleteUser, bulkCreateUsers } = require('../controllers/adminController');
const { protect, restrictTo } = require('../middleware/authMiddleware');
const multer = require('multer');
const upload = multer({ storage: multer.memoryStorage() });

const router = express.Router();

router.use(protect, restrictTo('admin'));

router.post('/department', createDepartment);
router.get('/department', getDepartments);
router.delete('/department/:id', deleteDepartment);

router.post('/user', createUser);
router.get('/users', getUsers);
router.delete('/user/:rollno', deleteUser);
router.post('/users/bulk', upload.single('file'), bulkCreateUsers);

module.exports = router;
