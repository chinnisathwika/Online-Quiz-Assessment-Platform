const Submission = require('../models/Submission');
const Quiz = require('../models/Quiz');
const User = require('../models/User');
const mongoose = require('mongoose');


const getQuizLeaderboard = async (req, res, next) => {
  try {
    const quizId = new mongoose.Types.ObjectId(req.params.quizId);

    const rankings = await Submission.aggregate([
      { $match: { quizId } },
      // Sort by score descending, then timeTaken ascending to rank faster completions higher
      { $sort: { score: -1, timeTaken: 1 } },
      // Group by user, keeping the best attempt (the first one encountered due to sorting)
      {
        $group: {
          _id: '$userId',
          bestSubmissionId: { $first: '$_id' },
          score: { $first: '$score' },
          timeTaken: { $first: '$timeTaken' },
          correctAnswersCount: { $first: '$correctAnswersCount' },
          totalQuestions: { $first: '$totalQuestions' },
          submittedAt: { $first: '$submittedAt' }
        }
      },
      // Join User details
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'userDetails'
        }
      },
      { $unwind: '$userDetails' },
      // Project final clean structure
      {
        $project: {
          _id: 1,
          username: '$userDetails.username',
          email: '$userDetails.email',
          avatar: '$userDetails.avatar',
          submissionId: '$bestSubmissionId',
          score: 1,
          timeTaken: 1,
          correctAnswersCount: 1,
          totalQuestions: 1,
          submittedAt: 1
        }
      },
      // Sort the final leaderboard rankings
      { $sort: { score: -1, timeTaken: 1 } }
    ]);

    res.json(rankings);
  } catch (error) {
    next(error);
  }
};

// @desc    Get global platform leaderboard (Cumulative scores based on best attempt per quiz)
// @route   GET /api/leaderboard/global
// @access  Private
const getGlobalLeaderboard = async (req, res, next) => {
  try {
    const rankings = await Submission.aggregate([
      // Sort by score descending, then timeTaken ascending
      { $sort: { score: -1, timeTaken: 1 } },
      // Group by user AND quiz to isolate the best score attempt for each quiz
      {
        $group: {
          _id: { userId: '$userId', quizId: '$quizId' },
          bestScore: { $first: '$score' },
          correctCount: { $first: '$correctAnswersCount' },
          totalCount: { $first: '$totalQuestions' }
        }
      },
      // Now group by User to calculate cumulative stats across their best attempts
      {
        $group: {
          _id: '$_id.userId',
          totalScore: { $sum: '$bestScore' },
          quizzesAttempted: { $sum: 1 },
          totalCorrect: { $sum: '$correctCount' },
          totalQuestions: { $sum: '$totalCount' }
        }
      },
      // Join User details
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'userDetails'
        }
      },
      { $unwind: '$userDetails' },
      {
        $project: {
          _id: 1,
          username: '$userDetails.username',
          email: '$userDetails.email',
          avatar: '$userDetails.avatar',
          totalScore: { $round: ['$totalScore', 2] },
          quizzesAttempted: 1,
          accuracyRate: {
            $cond: [
              { $gt: ['$totalQuestions', 0] },
              { $round: [{ $multiply: [{ $divide: ['$totalCorrect', '$totalQuestions'] }, 100] }, 1] },
              0
            ]
          }
        }
      },
      // Sort by cumulative score descending
      { $sort: { totalScore: -1, quizzesAttempted: -1 } }
    ]);

    res.json(rankings);
  } catch (error) {
    next(error);
  }
};

// @desc    Get admin analytics overview
// @route   GET /api/leaderboard/admin/analytics
// @access  Private/Admin
const getAdminAnalytics = async (req, res, next) => {
  try {
    const totalUsers = await User.countDocuments({ role: 'user' });
    const totalQuizzes = await Quiz.countDocuments();
    const totalSubmissions = await Submission.countDocuments();

    // Find popular quizzes (Most attempts)
    const popularQuizzes = await Submission.aggregate([
      {
        $group: {
          _id: '$quizId',
          attemptsCount: { $sum: 1 },
          averageScore: { $avg: '$score' }
        }
      },
      {
        $lookup: {
          from: 'quizzes',
          localField: '_id',
          foreignField: '_id',
          as: 'quizDetails'
        }
      },
      { $unwind: '$quizDetails' },
      {
        $project: {
          _id: 1,
          title: '$quizDetails.title',
          attemptsCount: 1,
          averageScore: { $round: ['$averageScore', 1] }
        }
      },
      { $sort: { attemptsCount: -1 } },
      { $limit: 5 }
    ]);

    // Score distribution calculation: group scores into percentage slots
    const scoreRanges = await Submission.aggregate([
      {
        $project: {
          percentage: {
            $cond: [
              { $gt: ['$totalQuestions', 0] },
              { $multiply: [{ $divide: ['$correctAnswersCount', '$totalQuestions'] }, 100] },
              0
            ]
          }
        }
      },
      {
        $bucket: {
          groupBy: '$percentage',
          boundaries: [0, 50, 70, 90, 101], // 0-49, 50-69, 70-89, 90-100
          default: 'Other',
          output: {
            count: { $sum: 1 }
          }
        }
      }
    ]);

    // Formatting distribution for easy Recharts integration on the frontend
    const rangeLabels = {
      '0': 'Needs Work (<50%)',
      '50': 'Pass (50%-69%)',
      '70': 'Proficient (70%-89%)',
      '90': 'Excellent (90%+)'
    };

    const formattedDistribution = scoreRanges.map(range => ({
      name: rangeLabels[String(range._id)] || 'Other',
      value: range.count
    }));

    res.json({
      summary: {
        totalUsers,
        totalQuizzes,
        totalSubmissions
      },
      popularQuizzes,
      scoreDistribution: formattedDistribution
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getQuizLeaderboard,
  getGlobalLeaderboard,
  getAdminAnalytics
};
