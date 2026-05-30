const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  questionText: {
    type: String,
    required: [true, 'Question text is required'],
    trim: true
  },
  options: {
    type: [String],
    required: true,
    validate: {
      validator: function (val) {
        return val.length === 4;
      },
      message: 'A question must have exactly 4 options'
    }
  },
  correctOption: {
    type: Number,
    required: [true, 'Correct option index (0-3) is required'],
    min: [0, 'Correct option index cannot be less than 0'],
    max: [3, 'Correct option index cannot be greater than 3']
  },
  explanation: {
    type: String,
    trim: true,
    default: ''
  }
});

const quizSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Quiz title is required'],
    trim: true,
    maxlength: [100, 'Quiz title cannot exceed 100 characters']
  },
  description: {
    type: String,
    trim: true,
    default: ''
  },
  duration: {
    type: Number,
    required: [true, 'Quiz duration in minutes is required'],
    min: [1, 'Quiz duration must be at least 1 minute']
  },
  negativeMarking: {
    type: Boolean,
    default: false
  },
  negativeMarksPerQuestion: {
    type: Number,
    default: 0,
    min: [0, 'Negative marks cannot be negative value (specify absolute penalty like 0.25)']
  },
  marksPerQuestion: {
    type: Number,
    default: 1,
    min: [1, 'Marks per question must be at least 1']
  },
  isActive: {
    type: Boolean,
    default: true
  },
  questions: [questionSchema],
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Quiz', quizSchema);
