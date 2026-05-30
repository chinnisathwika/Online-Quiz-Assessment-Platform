const Submission = require('../models/Submission');
const Quiz = require('../models/Quiz');

// @desc    Submit quiz attempt and calculate score
// @route   POST /api/submissions
// @access  Private
const submitQuizAttempt = async (req, res, next) => {
  try {
    const { quizId, answers, timeTaken } = req.body;

    if (!quizId || !answers || timeTaken === undefined) {
      return res.status(400).json({ error: 'QuizId, answers, and timeTaken are required' });
    }

    // Fetch quiz with full answers to grade securely
    const quiz = await Quiz.findById(quizId);
    if (!quiz) {
      return res.status(404).json({ error: 'Quiz not found' });
    }

    let correctAnswersCount = 0;
    let incorrectAnswersCount = 0;
    let skippedAnswersCount = 0;
    let gradedAnswers = [];

    // Map quiz questions by their ID for fast grading lookups
    const questionMap = new Map();
    quiz.questions.forEach((q) => {
      questionMap.set(q._id.toString(), q);
    });

    const marksPerQuestion = quiz.marksPerQuestion || 1;
    const penaltyPerQuestion = quiz.negativeMarking ? (quiz.negativeMarksPerQuestion || 0) : 0;

    // Evaluate answers
    quiz.questions.forEach((question) => {
      const questionIdStr = question._id.toString();
      // Find user response for this question
      const userAnsObj = answers.find(a => a.questionId === questionIdStr);
      
      const selectedOption = userAnsObj && userAnsObj.selectedOption !== undefined ? userAnsObj.selectedOption : null;
      let isCorrect = false;
      let marksObtained = 0;

      if (selectedOption === null) {
        skippedAnswersCount++;
        isCorrect = false;
        marksObtained = 0;
      } else if (selectedOption === question.correctOption) {
        correctAnswersCount++;
        isCorrect = true;
        marksObtained = marksPerQuestion;
      } else {
        incorrectAnswersCount++;
        isCorrect = false;
        marksObtained = -penaltyPerQuestion;
      }

      gradedAnswers.push({
        questionId: question._id,
        selectedOption,
        isCorrect,
        marksObtained
      });
    });

    // Compute final score
    const totalQuestions = quiz.questions.length;
    let rawScore = (correctAnswersCount * marksPerQuestion) - (incorrectAnswersCount * penaltyPerQuestion);
    // Let's cap score to 0 or allow negative? Standard test systems allow negative scores on competitive exams. Let's allow negative but show standard score!
    
    // Create and save submission
    const submission = await Submission.create({
      userId: req.user._id,
      quizId,
      answers: gradedAnswers,
      score: Number(rawScore.toFixed(2)),
      totalQuestions,
      correctAnswersCount,
      incorrectAnswersCount,
      skippedAnswersCount,
      timeTaken
    });

    // Populate and return full submission details with explanations for review
    const populatedSubmission = await Submission.findById(submission._id)
      .populate('quizId', 'title description duration negativeMarking negativeMarksPerQuestion marksPerQuestion questions')
      .populate('userId', 'username');

    res.status(201).json(populatedSubmission);
  } catch (error) {
    next(error);
  }
};

// @desc    Get user submission history
// @route   GET /api/submissions/my
// @access  Private
const getUserSubmissions = async (req, res, next) => {
  try {
    const submissions = await Submission.find({ userId: req.user._id })
      .populate('quizId', 'title duration questions')
      .sort({ submittedAt: -1 });

    res.json(submissions);
  } catch (error) {
    next(error);
  }
};

// @desc    Get submission details by ID
// @route   GET /api/submissions/:id
// @access  Private
const getSubmissionById = async (req, res, next) => {
  try {
    const submission = await Submission.findById(req.params.id)
      .populate('quizId', 'title description duration negativeMarking negativeMarksPerQuestion marksPerQuestion questions')
      .populate('userId', 'username');

    if (!submission) {
      return res.status(404).json({ error: 'Submission not found' });
    }

    // Verify requesting user is the submission owner or an admin
    if (submission.userId._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied, unauthorized record view' });
    }

    res.json(submission);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  submitQuizAttempt,
  getUserSubmissions,
  getSubmissionById
};
