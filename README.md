# Hillcrest Academy Backend

Welcome to the backend API for the Hillcrest Academy School Management System! This is a complete Node.js backend designed to serve mobile and web clients with student timetables, homework assignments, grades, school notices, and messaging functionality.

## 🚀 Features

- **Authentication Endpoint**: Secure user login with role-based models (Student, Teacher).
- **Academic Tracking**: Endpoints for timetables, class schedules, homework assignments, and term grades.
- **Communications**: Full messaging system with threads, unread counts, and school-wide notices.
- **Database**: Powered by PostgreSQL with a connection pooler for robust cloud deployment.

## 🛠️ Technology Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: PostgreSQL (`pg` driver)
- **Deployment**: Render / Supabase

## 📦 Local Setup

1. Clone the repository:
   ```bash
   git clone https://github.com/kdsecdev/hillcrestacademy.git
   cd hillcrestacademy/backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set your PostgreSQL Database URL. You can use Supabase Connection Pooling (Session mode):
   ```bash
   export DATABASE_URL="postgresql://user:password@aws-0-eu-west-1.pooler.supabase.com:5432/postgres"
   ```

4. Initialize the database and seed the mock data:
   ```bash
   node seed.js
   ```

5. Start the development server:
   ```bash
   npm run dev
   ```
   The backend will run locally on `http://localhost:5000`.

## 🌐 API Endpoints

- `POST /api/auth/login` - Authenticate users
- `GET /api/timetable` - Retrieve weekly timetable
- `GET /api/homework` - Retrieve assignments
- `PUT /api/homework/:id` - Mark assignment as complete
- `GET /api/grades` - Retrieve term grades
- `GET /api/notices` - Retrieve school notices
- `GET /api/messages` - Retrieve message threads
- `GET /api/messages/:threadId` - Retrieve messages for a specific thread
- `POST /api/messages` - Send a new message
- `GET /api/profile/:id` - Get user profile
- `PUT /api/profile/:id` - Update user profile

## 📝 License
This project is for educational and portfolio purposes.
