# Quizify - Online Quiz & Assessment Platform

Quizify is a high-performance, responsive full-stack MERN (MongoDB, Express.js, React, Node.js) web application designed for conducting secure, timed MCQ-based examinations. It features real-time timers with time-critical visual pulses, positive/negative grading parameters, cumulative global rankings, podium displays, and an advanced instructor portal featuring visual performance charts and drag-and-drop CSV question parsers.

---

## 🌟 Core Features

- **Candidate Dashboard**: Display numerical stats (quizzes taken, avg. score, pass rates) and view recent attempt history logs.
- **Secure timed Exam View**: Circular time progress circles that turn glowing red and pulse below 15% remaining time. Automatic submission triggers when the countdown hits zero.
- **Side Question Index**: Jump between question cards; answered questions highlight in Indigo, empty questions show thin borders, and the current question has a glowing frame.
- **Correct Option Shield**: Normal students cannot inspect answers in their browser's DevTools Network panel, as the backend dynamically projects correct options and explanations out of taking payloads.
- **Instant Detailed Reviews**: Color-coded choice logs displaying candidate choices, correct answers, and helpful question explanations.
- **Podium standings**: Gorgeous 1st, 2nd, and 3rd place podium displays featuring crowns/trophies, placement badges, and filtering dropdowns.
- **Aggregation Leaderboards**: MongoDB aggregation pipelines that isolate each candidate's single highest score attempt, sorting by score (descending) and time taken (ascending) to resolve ties.
- **Admin Dashboard**: Visually rich portal featuring Recharts visualizations (grade distributions, participation metrics).
- **Bulk import**: Drag-and-drop CSV parsed import that processes full exam question sequences instantly, with descriptive row-by-row syntax feedback.

---

## 🛠️ Technology Stack

- **Backend**: Node.js, Express.js, MongoDB + Mongoose ODM, JWT Auth, Multer, CSV-Parser.
- **Frontend**: React (Vite-scaffolded), React Router v6, Lucide Icons, Recharts.
- **Styling**: Modern, premium dark glassmorphism system written in pure Vanilla CSS (no framework bloat, maximum performance).

---

## 📁 Workspace Directory Structure

```text
online-quiz-platform/
├── backend/
│   ├── config/          # Database configuration and connection setup
│   ├── controllers/     # Controller logic for auth, quizzes, submissions, leaderboards
│   ├── middleware/      # Auth security gates, role validations, error handlers
│   ├── models/          # Mongoose database schemas (User, Quiz, Submission)
│   ├── routes/          # Express route definitions
│   ├── utils/           # CSV parse utilities, score calculators, JWT generation
│   ├── uploads/         # Temp storage for csv uploads
│   ├── server.js        # Backend bootstrapping script
│   └── .env             # Environment configuration (ports, secrets, MONGO_URI)
└── frontend/
    ├── public/          # Static assets
    └── src/
        ├── api/         # Standardized fetch client with header token injectors
        ├── components/  # Core reusable UI pieces
        ├── context/     # Auth state context
        ├── layouts/     # Protected route guards and dashboard wrappers
        ├── pages/       # Login, Register, Dashboard, QuizTake, Leaderboard, Admin, Review
        ├── index.css    # Typography, glass panels, timers, podium variables, animations
        └── App.jsx      # Core routing map
```

---

## 🚀 Setting Up the Project Locally

### Prerequisites
- Make sure [Node.js](https://nodejs.org/) (v16+) is installed.
- Ensure [MongoDB](https://www.mongodb.com/) is installed and running locally on port `27017` (Default: `mongodb://127.0.0.1:27017/online-quiz-platform`).

---

### Step 1: Install & Boot the Backend Server

1. Open a terminal and navigate to the `backend/` directory:
   ```bash
   cd backend
   ```
2. Install the server dependencies:
   ```bash
   npm install
   ```
3. Configure the environment variable parameters in `.env`:
   - Keep default values or customize port/JWT secrets.
4. Start the server in hot-reload developer mode:
   ```bash
   npm run dev
   ```
   *Expected Output: `MongoDB Connected: 127.0.0.1` and `Server running in development mode on port 5000`*

---

### Step 2: Install & Boot the Frontend React App

1. Open a second terminal window and navigate to the `frontend/` directory:
   ```bash
   cd frontend
   ```
2. Install the client packages:
   ```bash
   npm install
   ```
3. Start the hot-reload React developer environment:
   ```bash
   npm run dev
   ```
4. Access the web app in your browser at:
   👉 **`http://localhost:5173`**

---

## 📊 CSV Questions Template Format

When uploading questions in bulk, ensure the file is saved in standard `.csv` format. The header row names must match this structure exactly:

```csv
questionText,option1,option2,option3,option4,correctOption,explanation
"What does 'M' stand for in MERN?","MySQL","MongoDB","MariaDB","Microsoft",2,"MongoDB is the document database used in the MERN stack."
"Express is a framework for which environment?","Python","Node.js","Ruby","PHP",2,"Express is a lightweight web server framework for Node.js."
```

- **`correctOption`**: Must be a number between `1` and `4` representing the correct option choice (e.g. `2` maps to Option B).
- **`explanation`**: Optional field explaining why the selected option is correct.

---

## 📈 Platform Calculations

### 1. Score Calculation Equation
For a quiz configured with a positive marks reward of $M_p$ and a negative penalty deduction of $M_n$:
$$\text{Final Score} = (\text{Correct Answers} \times M_p) - (\text{Incorrect Answers} \times M_n)$$
*Skipped/Unanswered questions do not receive points and are spared from negative penalties.*

### 2. Leaderboard Sorting Priorities
To award ranks on tied scores fairly, rankings employ secondary sorting:
1. **Primary Rank**: Sorted by score (descending).
2. **Tiebreaker Rank**: Sorted by quiz completion speed (ascending).
3. **Standings Isolation**: Displays only the single highest score attempt achieved by each candidate.
