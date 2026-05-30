const express = require('express');
const router = express.Router();
const { getQuizLeaderboard, getGlobalLeaderboard, getAdminAnalytics } = require('../controllers/leaderboardController');
const { protect, admin } = require('../middleware/auth');

router.get('/quiz/:quizId', protect, getQuizLeaderboard);
router.get('/global', protect, getGlobalLeaderboard);
router.get('/admin/analytics', protect, admin, getAdminAnalytics);

module.exports = router;
