const Quiz = require('../models/Quiz');
const { parseQuestionsCSV } = require('../utils/csvImporter');
const fs = require('fs');
const path = require('path');

// @desc    Get all quizzes
// @route   GET /api/quizzes
// @access  Private
const getAllQuizzes = async (req, res, next) => {
  try {
    let query = {};
    
    // Normal users can only see active quizzes
    if (req.user.role !== 'admin') {
      query.isActive = true;
    }

    // Exclude the heavy questions list for list views to optimize bandwidth
    const quizzes = await Quiz.find(query)
      .select('-questions')
      .populate('createdBy', 'username')
      .sort({ createdAt: -1 });

    res.json(quizzes);
  } catch (error) {
    next(error);
  }
};

// @desc    Get single quiz details
// @route   GET /api/quizzes/:id
// @access  Private
const getQuizById = async (req, res, next) => {
  try {
    const quiz = await Quiz.findById(req.id || req.params.id);

    if (!quiz) {
      return res.status(404).json({ error: 'Quiz not found' });
    }

    // If user is not admin, do NOT leak answers or explanations in the API payload!
    // This is vital to prevent client-side inspection.
    if (req.user.role !== 'admin') {
      const sanitizedQuizObj = quiz.toObject();
      sanitizedQuizObj.questions = sanitizedQuizObj.questions.map(q => {
        const { correctOption, explanation, ...sanitizedQuestion } = q;
        return sanitizedQuestion;
      });
      return res.json(sanitizedQuizObj);
    }

    res.json(quiz);
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new quiz
// @route   POST /api/quizzes
// @access  Private/Admin
const createQuiz = async (req, res, next) => {
  try {
    const { title, description, duration, negativeMarking, negativeMarksPerQuestion, marksPerQuestion, questions } = req.body;

    if (!title || !duration) {
      return res.status(400).json({ error: 'Title and duration are required' });
    }

    const quiz = await Quiz.create({
      title,
      description,
      duration,
      negativeMarking: !!negativeMarking,
      negativeMarksPerQuestion: negativeMarking ? (negativeMarksPerQuestion || 0.25) : 0,
      marksPerQuestion: marksPerQuestion || 1,
      questions: questions || [],
      createdBy: req.user._id
    });

    res.status(201).json(quiz);
  } catch (error) {
    next(error);
  }
};

// @desc    Update a quiz
// @route   PUT /api/quizzes/:id
// @access  Private/Admin
const updateQuiz = async (req, res, next) => {
  try {
    const { title, description, duration, negativeMarking, negativeMarksPerQuestion, marksPerQuestion, questions, isActive } = req.body;

    const quiz = await Quiz.findById(req.params.id);

    if (!quiz) {
      return res.status(404).json({ error: 'Quiz not found' });
    }

    quiz.title = title || quiz.title;
    quiz.description = description !== undefined ? description : quiz.description;
    quiz.duration = duration || quiz.duration;
    quiz.negativeMarking = negativeMarking !== undefined ? !!negativeMarking : quiz.negativeMarking;
    quiz.negativeMarksPerQuestion = negativeMarking ? (negativeMarksPerQuestion !== undefined ? negativeMarksPerQuestion : quiz.negativeMarksPerQuestion) : 0;
    quiz.marksPerQuestion = marksPerQuestion !== undefined ? marksPerQuestion : quiz.marksPerQuestion;
    quiz.isActive = isActive !== undefined ? !!isActive : quiz.isActive;
    
    if (questions) {
      quiz.questions = questions;
    }

    const updatedQuiz = await quiz.save();
    res.json(updatedQuiz);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a quiz
// @route   DELETE /api/quizzes/:id
// @access  Private/Admin
const deleteQuiz = async (req, res, next) => {
  try {
    const quiz = await Quiz.findById(req.params.id);

    if (!quiz) {
      return res.status(404).json({ error: 'Quiz not found' });
    }

    await quiz.deleteOne();
    res.json({ message: 'Quiz deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// @desc    Bulk upload questions via CSV
// @route   POST /api/quizzes/:id/bulk-upload
// @access  Private/Admin
const bulkUploadQuestions = async (req, res, next) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) {
      // Clean up uploaded file
      if (req.file) fs.unlinkSync(req.file.path);
      return res.status(404).json({ error: 'Quiz not found' });
    }

    if (!req.file) {
      return res.status(400).json({ error: 'Please upload a CSV file' });
    }

    try {
      const parsedQuestions = await parseQuestionsCSV(req.file.path);
      
      // Append questions to quiz
      quiz.questions.push(...parsedQuestions);
      await quiz.save();

      // Clean up uploaded file
      fs.unlinkSync(req.file.path);

      res.json({
        message: `Successfully uploaded ${parsedQuestions.length} questions.`,
        quiz
      });
    } catch (parseError) {
      // Clean up uploaded file
      if (fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }
      return res.status(400).json({ error: parseError.message });
    }
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllQuizzes,
  getQuizById,
  createQuiz,
  updateQuiz,
  deleteQuiz,
  bulkUploadQuestions
};
