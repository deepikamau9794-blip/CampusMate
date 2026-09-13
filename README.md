# CampusMate — AI-Powered College Student Assistant 🎓

CampusMate is a unified, production-style full-stack digital campus platform engineered specifically for engineering colleges and universities. It brings together **automated campus problem reporting with AI triage**, a **smart library catalog with AI recommendations and loan management**, an **AI-powered resume ATS analyzer**, and an **engineering subject AI study tutor & practice exam mode**.

Built with a modern full-stack architecture using **React.js, Vite, Tailwind CSS, Node.js, Express.js, PostgreSQL (relational DB), and Google Gemini AI**.

---

## 🌟 Key Features

### 1. 🏫 Campus Problem Reporting & AI Triage
- **Student Submission**: Report problems across 11 categories (*Internet/Wi-Fi, Laboratory, Classroom, Hostel, Water, Electricity, Sanitation, Transport, Security, Library, Other*) with location and photo attachments.
- **AI Triage Assistant**: Enter an issue description and let AI automatically suggest the **Category**, **Priority** (LOW, MEDIUM, HIGH), **Concerned Department**, and an executive **Summary** before final submission.
- **Interactive Resolution Timeline**: Track ticket progression step-by-step (`SUBMITTED` ➔ `ASSIGNED` ➔ `IN_PROGRESS` ➔ `RESOLVED` / `REJECTED`) with official administrative remarks and timestamps.
- **Admin Management Portal**: Administrative ticket queue with search, multi-criteria filtering, department routing, priority escalation, and resolution logging.

### 2. 📚 Smart Library Management System
- **Real-Time Catalog**: Search engineering textbooks by Title, Author, ISBN, or Category with live availability indicators (`X of Y copies available in stock`).
- **Shelf & Stack Tracking**: Pinpoints exact physical shelf locations (e.g. `Shelf CS-A-12`, `Shelf PR-B-06`).
- **AI Book Recommendation**: Ask natural-language queries (e.g., *"I want a beginner-friendly book to learn DBMS"*) — AI searches and recommends matching titles **strictly present in the library database** with tailored reasoning.
- **Borrowing & Overdue Fines Desk**:
  - Students view currently borrowed books, countdown to due date, and live overdue fine calculations (₹10/day).
  - Librarian Circulation Desk to issue books with customized loan periods and process returns with automated fine assessments.

### 3. 📄 AI Resume ATS Analyzer
- **Target Role Evaluation**: Analyze resumes against specific tech roles (e.g. *Software Engineer Intern, Frontend Developer, Backend Engineer, Full Stack, Data Analyst, DevOps*).
- **Document & Text Ingestion**: Upload PDF documents or paste plain text.
- **AI ATS Assessment Score**: Realistic scoring out of 100 with an academic assessment disclaimer.
- **Deep Technical Audit**:
  - Detected technical skills vs. Missing recommended skills for the target role.
  - Strengths and critical improvement areas.
  - Action-oriented bullet point and quantifiable metrics formatting advice.
  - Section-by-section breakdown (Education, Internships, Projects).
- **Persistent Analysis History**: Compare resume iterations over time saved in PostgreSQL.

### 4. 🤖 Engineering AI Study Assistant
- **15+ Engineering Subjects**: DBMS, Operating Systems, Data Structures, Computer Networks, C/C++, Python, OOP, Software Engineering, COA, AI, ML, Engineering Mathematics, Engineering Physics, Engineering Chemistry, Digital Electronics.
- **Rigorous 6-Section Academic Response**:
  1. *Simple Explanation* (jargon-free overview)
  2. *Detailed Technical Breakdown* (formal definitions & principles)
  3. *Practical Example* (syntax-highlighted code or engineering scenario)
  4. *Key Takeaways* (high-yield exam revision bullets)
  5. *Common Pitfalls* (typical exam mistakes & coding traps)
  6. *Viva & Interview Tips* (standard professor & recruiter questions)
- **Multi-Turn Context**: Preserves conversational memory within each study session.

### 5. 📝 AI Practice & Exam Preparation Mode
- **Dynamic Question Generation**: Practice by Subject, Topic, and Difficulty (*Easy, Medium, Hard*) across MCQs, Conceptual, and Coding prompts.
- **Instant AI Grading**: Evaluates submitted answers with a score (0-10), comprehensive justification, and actionable improvement tips.
- **Study Analytics**: Tracks overall questions attempted, correct answers, and accuracy percentage.

---

## 🛠️ Technology Stack

| Layer | Technology | Purpose |
|---|---|---|
| **Frontend** | React 18, Vite, React Router 7 | Fast, single-page client interface |
| **Styling** | Tailwind CSS, Lucide Icons | Responsive, academic SaaS UI system |
| **Backend** | Node.js, Express.js | RESTful API, authentication & business logic |
| **Database** | PostgreSQL (`pg` + PGlite adapter) | Relational database with full integrity |
| **Authentication** | JSON Web Tokens (JWT), bcryptjs | Secure role-based access control |
| **AI Engine** | Google Gemini API (with fallback engine) | Complaint triage, recommendations, tutoring |
| **File Handling** | Multer | Resume documents and complaint attachments |

---

## 🏛️ System Architecture & Database Design

CampusMate uses a clean multi-tier client-server architecture with a PostgreSQL database:

```
CampusMate/
├── package.json               # Root orchestrator
├── README.md                  # Comprehensive documentation
├── .env.example               # Environment variables template
├── client/                    # React + Vite Frontend
│   ├── src/
│   │   ├── api/               # Axios client with auth interceptors
│   │   ├── context/           # AuthContext & ToastContext
│   │   ├── components/        # Layouts, Navbar, Sidebar, Modals, Badges
│   │   ├── pages/
│   │   │   ├── auth/          # Login & Register
│   │   │   ├── student/       # Dashboard, Complaints, Library, Resume, Study, Practice
│   │   │   ├── admin/         # Admin Dashboard, Ticket Triage, Students, Departments
│   │   │   └── librarian/     # Librarian Dashboard, Book Inventory, Circulation Desk
│   │   └── routes/            # Role-guarded route hierarchy
└── server/                    # Node.js + Express Backend
    ├── src/
    │   ├── config/            # DB adapter (Postgres/PGlite) & env config
    │   ├── controllers/       # Auth, complaints, books, resume, study, practice, admin
    │   ├── db/                # schema.sql, migrate.js, seed.js
    │   ├── middleware/        # auth, role, upload, errorHandler
    │   ├── routes/            # Express REST route endpoints
    │   ├── services/          # Gemini AI service & academic evaluation engine
    │   └── server.js          # Main server entry point
```

### PostgreSQL Relational Schema:
- `users`: Core authentication, names, emails, bcrypt password hashes, roles (`STUDENT`, `ADMIN`, `LIBRARIAN`).
- `student_profiles`: Academic department/branch, semester, roll number, contact phone, bio.
- `departments`: Campus facilities divisions (IT, Electrical, Civil, Security, etc.).
- `complaints`: Grievances with category, priority, status, department FK, AI suggestions.
- `complaint_updates`: Status change timeline entries and admin remarks.
- `books`: ISBN, title, author, category, publisher, total copies, available copies, shelf location.
- `book_issues`: Active loans, issue date, due date, return date, and calculated overdue fines.
- `book_reservations`: Student reservation waitlists for library books.
- `resumes` & `resume_analyses`: Uploaded resumes and AI ATS feedback, skills, and scores.
- `study_sessions` & `study_messages`: Multi-turn conversational study history and 6-part explanations.
- `practice_questions` & `practice_attempts`: Practice questions, student submissions, and AI grading logs.

---

## 🚀 Getting Started (Step-by-Step)

### Prerequisites
- [Node.js](https://nodejs.org/) (version 18 or higher)
- npm (installed with Node)

> [!TIP]
> **Zero-Setup Database Out of the Box:**
> CampusMate includes an embedded PostgreSQL engine (PGlite WebAssembly), so it runs immediately **without requiring a separate PostgreSQL server installation**.
> If you wish to connect to an external PostgreSQL server or cloud DB (e.g. Supabase, Neon, Render), simply supply `DATABASE_URL` in `server/.env`.

---

### Step 1: Clone or Navigate to the Project

```bash
cd CampusMate
```

---

### Step 2: Configure Environment Variables

1. In the `server` directory, check `server/.env`:
```env
PORT=5000
NODE_ENV=development
DATABASE_URL=embedded
JWT_SECRET=campusmate_super_secret_jwt_key_development_2025
GEMINI_API_KEY=your_gemini_api_key_here
CLIENT_URL=http://localhost:5173
```

*(Optional)* To use Google Gemini AI directly, get a free API key at [Google AI Studio](https://aistudio.google.com/) and paste it into `GEMINI_API_KEY`. If left blank, the application automatically uses its built-in academic evaluation engine so all features continue functioning seamlessly!

---

### Step 3: Run Database Migrations & Seed Data

Populate the database with sample departments, students, catalog books, complaints, and practice questions:

```bash
cd server
npm run seed
cd ..
```

---

### Step 4: Run the Application

You can start the backend and frontend in separate terminals:

**Terminal 1 (Backend Server):**
```bash
cd server
npm start
```
*Backend runs at: `http://localhost:5000`*
*Health Check: `http://localhost:5000/api/health`*

**Terminal 2 (Frontend Client):**
```bash
cd client
npm run dev
```
*Frontend runs at: `http://localhost:5173`*

---

## 🔑 Pre-Seeded Default Accounts

For viva presentations and testing, use these default accounts (or use the one-click quick login buttons on the Login page):

| Role | Email | Password | Description |
|---|---|---|---|
| **Student** | `deepika@campusmate.edu` | `Student@123` | CS 3rd Year student with active book loans & complaints |
| **Admin** | `admin@campusmate.edu` | `Admin@123` | Campus administrator for ticket triage & operations |
| **Librarian** | `librarian@campusmate.edu` | `Library@123` | Head librarian managing book catalog & circulation desk |

*You can also register a brand new student account at `/register`.*

---

## 📡 REST API Overview

### Authentication & Profiles
- `POST /api/auth/register`: Create student account
- `POST /api/auth/login`: Authenticate and receive JWT
- `GET /api/auth/me`: Get current authenticated profile
- `PUT /api/auth/profile`: Update student academic profile

### Campus Complaints
- `POST /api/complaints/ai-assist`: AI triage for category, priority, and department
- `POST /api/complaints`: Submit new complaint (with optional image upload)
- `GET /api/complaints`: List complaints (filtered by student or admin scope)
- `GET /api/complaints/:id`: Get complaint details with full resolution timeline
- `PUT /api/complaints/:id/status`: Admin update status, department, and timeline remarks
- `GET /api/complaints/stats`: Aggregated PostgreSQL metrics

### Library & Books
- `GET /api/library/books`: Search catalog by title/author/ISBN/category
- `POST /api/library/books/ai-recommend`: AI recommendation matching books in catalog
- `POST /api/library/books`: Add book to inventory (Librarian/Admin)
- `PUT /api/library/books/:id`: Update book details (Librarian/Admin)
- `DELETE /api/library/books/:id`: Remove book from catalog (Librarian/Admin)
- `POST /api/library/issue`: Check out book to student
- `POST /api/library/return`: Return book and calculate overdue fines
- `GET /api/library/my-books`: Student's active loans & borrowing history
- `POST /api/library/reserve`: Reserve an in-demand book

### AI Resume Analyzer
- `POST /api/resumes/analyze`: Upload resume document/text for ATS scoring & skill audit
- `GET /api/resumes/history`: Retrieve student's previous resume analyses
- `GET /api/resumes/:id`: View detailed past analysis report

### Engineering Study Assistant & Practice
- `GET /api/study/subjects`: List engineering subjects
- `GET /api/study/sessions`: Retrieve student study chat sessions
- `POST /api/study/sessions`: Start new study conversation
- `POST /api/study/sessions/:id/messages`: Ask question and receive structured 6-section explanation
- `GET /api/practice/questions`: Get practice questions by subject/difficulty
- `POST /api/practice/submit`: Submit practice answer for AI evaluation and score
- `GET /api/practice/stats`: Retrieve student practice accuracy and attempt counts

### Administration
- `GET /api/admin/metrics`: College-wide operational statistics
- `GET /api/admin/students`: Enrolled student directory
- `GET /api/departments`: Campus facilities departments listing

---

## 🔮 Future Improvements
- Mobile application using React Native.
- Push notifications / SMS alerts when complaints are marked resolved.
- RFID / Barcode scanner integration at the library circulation desk.
- Integration with college ERP / LMS (e.g. Moodle, Canvas).
- Automated timetable and exam schedule planner.

---

## 📄 License & Credits
Built for academic and collegiate educational excellence. CampusMate is an open-source educational project.
