const express = require('express');
const { getGrievanceDetails, addComment } = require('../controllers/grievanceController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect); // Any authenticated user can view details and add comments

// We could add finer checks inside controller logic to ensure they have access to this specific grievance ID
router.get('/:id', getGrievanceDetails);
router.post('/:id/comments', addComment);

module.exports = router;
