const express = require('express');
const router = express.Router();
const { submitQuizAttempt, getUserSubmissions, getSubmissionById } = require('../controllers/submissionController');
const { protect } = require('../middleware/auth');

router.post('/', protect, submitQuizAttempt);
router.get('/my', protect, getUserSubmissions);
router.get('/:id', protect, getSubmissionById);

module.exports = router;
