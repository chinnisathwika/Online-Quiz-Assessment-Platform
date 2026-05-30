require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Quiz = require('./models/Quiz');
const Submission = require('./models/Submission');

const sampleQuizzes = [
  {
    title: "React Core Concepts",
    description: "Validate your knowledge of React hooks, state management, component lifecycles, and virtual DOM reconciliation.",
    duration: 10,
    negativeMarking: false,
    negativeMarksPerQuestion: 0,
    marksPerQuestion: 1,
    isActive: true,
    questions: [
      {
        questionText: "Which hook should be used to memoize the result of an expensive computation?",
        options: ["useCallback", "useMemo", "useRef", "useState"],
        correctOption: 1, // useMemo
        explanation: "useMemo returns a memoized value, which only recalculates when one of its dependencies changes. useCallback, on the other hand, memoizes the callback function itself."
      },
      {
        questionText: "What is the primary purpose of the 'key' prop in React lists?",
        options: [
          "To uniquely style individual list elements",
          "To force components to re-render on every state update",
          "To help React identify which items have changed, been added, or been removed",
          "To bind database index values directly to DOM nodes"
        ],
        correctOption: 2, // To help React identify changes...
        explanation: "Keys help React identify which items have changed, been added, or been removed. They should be given to elements inside the array to give elements a stable identity."
      },
      {
        questionText: "In React, data flows in which direction?",
        options: ["Bidirectional (Up and Down)", "Unidirectional (Downwards from parent to child)", "Sideways between siblings only", "Randomly depending on component hierarchy"],
        correctOption: 1, // Unidirectional
        explanation: "React relies on a unidirectional data flow. Props are passed downwards from parent components to child components."
      },
      {
        questionText: "Which hook is used to access and interact directly with a DOM node?",
        options: ["useContext", "useReducer", "useRef", "useEffect"],
        correctOption: 2, // useRef
        explanation: "useRef returns a mutable ref object whose .current property can be initialized to point directly to a mounted DOM element."
      }
    ]
  },
  {
    title: "MERN Full Stack Challenge",
    description: "A comprehensive test covering Express routing, Mongoose validation, MongoDB aggregations, and JWT token sessions. Penalty marks apply for wrong answers!",
    duration: 15,
    negativeMarking: true,
    negativeMarksPerQuestion: 0.25,
    marksPerQuestion: 2, // 2 points per correct question!
    isActive: true,
    questions: [
      {
        questionText: "Which Mongoose schema option is used to automatically append 'createdAt' and 'updatedAt' fields to documents?",
        options: ["{ timestamps: true }", "{ logDates: true }", "{ tracking: true }", "{ autoDateTime: true }"],
        correctOption: 0, // timestamps
        explanation: "{ timestamps: true } tells Mongoose to automatically manage 'createdAt' and 'updatedAt' fields on documents."
      },
      {
        questionText: "Where is the most secure place to store a JWT on the client side to protect against XSS?",
        options: ["localStorage", "sessionStorage", "An HTTP-Only Cookie", "A global Javascript variable"],
        correctOption: 2, // HTTP-Only Cookie
        explanation: "Storing JWTs in HTTP-Only cookies prevents client-side Javascript from reading the token, making it highly secure against Cross-Site Scripting (XSS) attacks."
      },
      {
        questionText: "In Express, which function signature defines an error-handling middleware?",
        options: [
          "app.use((req, res, err, next) => {})",
          "app.use((err, req, res, next) => {})",
          "app.use((req, res, next) => {})",
          "app.use((err, res) => {})"
        ],
        correctOption: 1, // err, req, res, next
        explanation: "Express identifies error-handling middleware by checking if the function has exactly 4 arguments: (err, req, res, next)."
      },
      {
        questionText: "What does the MongoDB aggregation stage '$unwind' do?",
        options: [
          "Compresses a document structure to reduce size",
          "Deconstructs an array field from input documents to output a document for each element",
          "Reverses the sorting order of an aggregation pipeline",
          "Closes database connections gracefully"
        ],
        correctOption: 1, // Deconstructs an array...
        explanation: "$unwind deconstructs an array field from the input documents to output a document for each element in the array."
      }
    ]
  }
];

const seedDatabase = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/online-quiz-platform';
    console.log(`Connecting to MongoDB at: ${mongoUri}...`);
    
    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 5000
    });

    console.log('Connected successfully. Cleaning collections...');
    
    // Clear existing data
    await User.deleteMany({});
    await Quiz.deleteMany({});
    await Submission.deleteMany({});

    console.log('Creating sample user profiles...');
    
    // Create standard Teacher/Admin user
    const adminUser = await User.create({
      username: 'teacher',
      email: 'teacher@quizify.com',
      password: 'teacherpassword123',
      role: 'admin'
    });

    // Create standard Student user
    const studentUser = await User.create({
      username: 'student',
      email: 'student@quizify.com',
      password: 'studentpassword123',
      role: 'user'
    });

    console.log('Creating sample quiz structures...');
    
    // Associate sample quizzes with the admin user
    const quizzesToInsert = sampleQuizzes.map(quiz => ({
      ...quiz,
      createdBy: adminUser._id
    }));

    await Quiz.insertMany(quizzesToInsert);

    console.log('----------------------------------------------------');
    console.log('SUCCESS: Database successfully populated with sample data!');
    console.log('----------------------------------------------------');
    console.log('Credentials to Log In:');
    console.log('\n👨‍🏫 Instructor / Admin:');
    console.log(`   - Email:    ${adminUser.email}`);
    console.log(`   - Password: teacherpassword123`);
    console.log(`   - Role:     Teacher/Admin (Has bulk upload and analytics charts access)`);
    console.log('\n👨‍🎓 Student / User:');
    console.log(`   - Email:    ${studentUser.email}`);
    console.log(`   - Password: studentpassword123`);
    console.log(`   - Role:     Student (Can take timed tests and view standings)`);
    console.log('----------------------------------------------------');

    process.exit(0);
  } catch (error) {
    console.error('Database seeding failed:', error.message);
    process.exit(1);
  }
};

seedDatabase();
