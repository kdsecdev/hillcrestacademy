const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false
  }
});

(async () => {
  try {
  console.log('Initializing database tables...');

  // Create tables
  await pool.query(`CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role TEXT NOT NULL,
    avatar TEXT,
    grade_level TEXT,
    student_id TEXT
  )`);

  await pool.query(`CREATE TABLE IF NOT EXISTS timetable (
    id SERIAL PRIMARY KEY,
    subject TEXT NOT NULL,
    teacher TEXT NOT NULL,
    room TEXT NOT NULL,
    start_time TEXT NOT NULL,
    end_time TEXT NOT NULL,
    day_of_week TEXT NOT NULL,
    color TEXT
  )`);

  await pool.query(`CREATE TABLE IF NOT EXISTS homework (
    id SERIAL PRIMARY KEY,
    title TEXT NOT NULL,
    subject TEXT NOT NULL,
    due_date TEXT NOT NULL,
    completed INTEGER DEFAULT 0,
    priority TEXT NOT NULL,
    description TEXT
  )`);

  await pool.query(`CREATE TABLE IF NOT EXISTS grades (
    id SERIAL PRIMARY KEY,
    subject TEXT NOT NULL,
    grade TEXT NOT NULL,
    score REAL NOT NULL,
    feedback TEXT,
    teacher TEXT NOT NULL,
    term TEXT NOT NULL
  )`);

  await pool.query(`CREATE TABLE IF NOT EXISTS notices (
    id SERIAL PRIMARY KEY,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    category TEXT NOT NULL,
    date TEXT NOT NULL,
    is_pinned INTEGER DEFAULT 0,
    author TEXT NOT NULL
  )`);

  await pool.query(`CREATE TABLE IF NOT EXISTS messages (
    id SERIAL PRIMARY KEY,
    thread_id TEXT NOT NULL,
    sender_id TEXT NOT NULL,
    sender_name TEXT NOT NULL,
    sender_avatar TEXT,
    content TEXT NOT NULL,
    timestamp TEXT NOT NULL
  )`);

  await pool.query(`CREATE TABLE IF NOT EXISTS threads (
    thread_id TEXT PRIMARY KEY,
    participant_name TEXT NOT NULL,
    participant_role TEXT NOT NULL,
    participant_avatar TEXT,
    last_message TEXT,
    last_timestamp TEXT,
    unread INTEGER DEFAULT 0
  )`);

  console.log('Seeding mock data...');

  // 1. Seed Users
  await pool.query(`DELETE FROM users`);
  const insertUser = `INSERT INTO users (id, name, email, password, role, avatar, grade_level, student_id) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`;
  await pool.query(insertUser, ['stu_123', 'Alex Mercer', 'alex.mercer@hillcrest.edu', 'password123', 'Student', 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150', 'Grade 11', 'HA-2025-8910']);
  await pool.query(insertUser, ['tch_smith', 'Sarah Smith', 'sarah.smith@hillcrest.edu', 'password123', 'Teacher', 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150', null, null]);
  
  // 2. Seed Timetable
  await pool.query(`DELETE FROM timetable`);
  const insertTimetable = `INSERT INTO timetable (subject, teacher, room, start_time, end_time, day_of_week, color) VALUES ($1, $2, $3, $4, $5, $6, $7)`;
  
  // Monday
  await pool.query(insertTimetable, ['Advanced Mathematics', 'Mrs. Sarah Smith', 'Room 304', '08:30', '10:00', 'Monday', 'indigo']);
  await pool.query(insertTimetable, ['AP Physics C', 'Dr. Robert Chen', 'Science Lab B', '10:30', '12:00', 'Monday', 'teal']);
  await pool.query(insertTimetable, ['English Literature', 'Mr. David Vance', 'Room 102', '13:00', '14:30', 'Monday', 'amber']);
  
  // Tuesday
  await pool.query(insertTimetable, ['Chemistry Honors', 'Dr. Emily Watson', 'Chemistry Lab', '09:00', '10:30', 'Tuesday', 'emerald']);
  await pool.query(insertTimetable, ['World History', 'Mr. Charles Thompson', 'Room 205', '11:00', '12:30', 'Tuesday', 'rose']);
  await pool.query(insertTimetable, ['Computer Science', 'Mr. Alan Turing', 'IT Suite 1', '13:30', '15:00', 'Tuesday', 'cyan']);

  // Wednesday
  await pool.query(insertTimetable, ['Advanced Mathematics', 'Mrs. Sarah Smith', 'Room 304', '08:30', '10:00', 'Wednesday', 'indigo']);
  await pool.query(insertTimetable, ['AP Physics C', 'Dr. Robert Chen', 'Science Lab B', '10:30', '12:00', 'Wednesday', 'teal']);
  await pool.query(insertTimetable, ['Physical Education', 'Coach Miller', 'Main Gymnasium', '13:00', '14:30', 'Wednesday', 'orange']);

  // Thursday
  await pool.query(insertTimetable, ['Chemistry Honors', 'Dr. Emily Watson', 'Chemistry Lab', '09:00', '10:30', 'Thursday', 'emerald']);
  await pool.query(insertTimetable, ['World History', 'Mr. Charles Thompson', 'Room 205', '11:00', '12:30', 'Thursday', 'rose']);
  await pool.query(insertTimetable, ['French Language', 'Mme. Dupont', 'Room 108', '13:30', '15:00', 'Thursday', 'violet']);

  // Friday
  await pool.query(insertTimetable, ['Advanced Mathematics', 'Mrs. Sarah Smith', 'Room 304', '08:30', '10:00', 'Friday', 'indigo']);
  await pool.query(insertTimetable, ['AP Physics C', 'Dr. Robert Chen', 'Science Lab B', '10:30', '12:00', 'Friday', 'teal']);
  await pool.query(insertTimetable, ['Art & Design', 'Ms. Clara Bow', 'Art Studio 3', '13:00', '15:00', 'Friday', 'pink']);

  
  // 3. Seed Homework
  await pool.query(`DELETE FROM homework`);
  const insertHomework = `INSERT INTO homework (title, subject, due_date, completed, priority, description) VALUES ($1, $2, $3, $4, $5, $6)`;
  await pool.query(insertHomework, ['Calculus Problem Set 7', 'Advanced Mathematics', '2026-06-22', 0, 'High', 'Complete exercises 1-15 on pages 142-143. Show all working steps.']);
  await pool.query(insertHomework, ['Lab Report: Electromagnetic Induction', 'AP Physics C', '2026-06-24', 0, 'Medium', 'Draft the abstract, methods, and analysis sections for last week\'s induction lab experiment.']);
  await pool.query(insertHomework, ['Macbeth Character Essay', 'English Literature', '2026-06-26', 0, 'Medium', 'Write a 1000-word analysis on Lady Macbeth\'s descent into guilt and madness.']);
  await pool.query(insertHomework, ['Algorithm Implementation (Binary Trees)', 'Computer Science', '2026-06-21', 1, 'High', 'Write a Java program that creates and traverses a binary search tree in-order and post-order.']);
  await pool.query(insertHomework, ['Vocabulary Worksheet 12', 'French Language', '2026-06-25', 0, 'Low', 'Complete the worksheet covering past tense verb conjugations.']);
  
  // 4. Seed Grades
  await pool.query(`DELETE FROM grades`);
  const insertGrades = `INSERT INTO grades (subject, grade, score, feedback, teacher, term) VALUES ($1, $2, $3, $4, $5, $6)`;
  await pool.query(insertGrades, ['Advanced Mathematics', 'A', 94.5, 'Excellent problem-solving skills shown in the mid-term exam. Keep up the thorough logical proofs.', 'Mrs. Sarah Smith', 'Term 2']);
  await pool.query(insertGrades, ['AP Physics C', 'A-', 91.2, 'Strong conceptual grasp of classical mechanics. Ensure your laboratory reports include thorough error propagation analyses.', 'Dr. Robert Chen', 'Term 2']);
  await pool.query(insertGrades, ['English Literature', 'B+', 88.0, 'Very descriptive essay writing. Work on structuring your thesis statements to be more concise and focused.', 'Mr. David Vance', 'Term 2']);
  await pool.query(insertGrades, ['Computer Science', 'A+', 98.0, 'Outstanding project work. The modular design of your algorithms is exemplary.', 'Mr. Alan Turing', 'Term 2']);
  await pool.query(insertGrades, ['Chemistry Honors', 'A', 93.0, 'Solid performance in stoichiometry. Lab safety and methodology are flawless.', 'Dr. Emily Watson', 'Term 2']);
  
  // 5. Seed Notices
  await pool.query(`DELETE FROM notices`);
  const insertNotices = `INSERT INTO notices (title, content, category, date, is_pinned, author) VALUES ($1, $2, $3, $4, $5, $6)`;
  await pool.query(insertNotices, [
    'Annual Science & Technology Fair 2026', 
    'Registration is now open for the annual Science & Technology Fair! Students can present individual or team projects in engineering, biology, chemistry, and computer science. Outstanding submissions will win cash awards and academy medals. Submission deadline: July 10th.', 
    'Academics', 
    '2026-06-18', 
    1, 
    'Principal Sterling'
  ]);
  await pool.query(insertNotices, [
    'Inter-School Track & Field Championship', 
    'The district athletics championship will take place this Saturday, June 21st, starting at 9:00 AM at the municipal stadium. Come out and support our Hillcrest Falcons! Admission is free for students presenting school ID cards.', 
    'Athletics', 
    '2026-06-19', 
    0, 
    'Athletic Dept.'
  ]);
  await pool.query(insertNotices, [
    'Academy Library Hours Extended during Exams', 
    'To support your exam preparations, the Main Library will extend its operating hours from next week. New hours: Monday - Friday: 7:30 AM - 9:00 PM; Saturday - Sunday: 9:00 AM - 5:00 PM. Group study rooms must be reserved online.', 
    'General', 
    '2026-06-17', 
    1, 
    'Library Services'
  ]);
  await pool.query(insertNotices, [
    'Volunteering Opportunity: Local Community Clean-up', 
    'Earn extra service-learning hours! Hillcrest Academy is partnering with the city parks commission for a green clean-up this Sunday. Meet at the front gates at 8:30 AM. Gloves, bags, and refreshments will be provided.', 
    'Events', 
    '2026-06-16', 
    0, 
    'Student Council'
  ]);
  
  // 6. Seed Threads and Messages
  await pool.query(`DELETE FROM threads`);
  await pool.query(`DELETE FROM messages`);

  const insertThread = `INSERT INTO threads (thread_id, participant_name, participant_role, participant_avatar, last_message, last_timestamp, unread) VALUES ($1, $2, $3, $4, $5, $6, $7)`;
  const insertMessage = `INSERT INTO messages (thread_id, sender_id, sender_name, sender_avatar, content, timestamp) VALUES ($1, $2, $3, $4, $5, $6)`;

  // Thread 1: Mrs. Sarah Smith
  await pool.query(insertThread, [
    't_smith', 
    'Mrs. Sarah Smith', 
    'Mathematics Teacher', 
    'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150', 
    'The solution key for Worksheet 5 is now uploaded. Please check it.', 
    '09:45 AM', 
    1
  ]);
  await pool.query(insertMessage, ['t_smith', 'stu_123', 'Alex Mercer', 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150', 'Hello Mrs. Smith, I was having trouble with Question 8 on the trigonometry homework.', 'Yesterday, 4:30 PM']);
  await pool.query(insertMessage, ['t_smith', 'tch_smith', 'Mrs. Sarah Smith', 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150', 'Hi Alex. For Question 8, try using the double-angle identity for sine first. That will help simplify the equation.', 'Yesterday, 5:15 PM']);
  await pool.query(insertMessage, ['t_smith', 'stu_123', 'Alex Mercer', 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150', 'Ah, got it! That worked perfectly. Thank you.', 'Yesterday, 5:30 PM']);
  await pool.query(insertMessage, ['t_smith', 'tch_smith', 'Mrs. Sarah Smith', 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150', 'The solution key for Worksheet 5 is now uploaded. Please check it.', '09:45 AM']);

  // Thread 2: Dr. Robert Chen
  await pool.query(insertThread, [
    't_chen', 
    'Dr. Robert Chen', 
    'Physics Teacher', 
    'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150', 
    'Don\'t forget to format the physics equations properly.', 
    'Wednesday', 
    0
  ]);
  await pool.query(insertMessage, ['t_chen', 'tch_chen', 'Dr. Robert Chen', 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150', 'Hello Alex, I wanted to remind you that your lab report submission is due next Wednesday.', 'Wednesday, 11:15 AM']);
  await pool.query(insertMessage, ['t_chen', 'stu_123', 'Alex Mercer', 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150', 'Understood Dr. Chen. I am working on the data analysis graphs today.', 'Wednesday, 1:40 PM']);
  await pool.query(insertMessage, ['t_chen', 'tch_chen', 'Dr. Robert Chen', 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150', 'Don\'t forget to format the physics equations properly.', 'Wednesday, 2:10 PM']);

  // Thread 3: Coach Miller
  await pool.query(insertThread, [
    't_miller', 
    'Coach Miller', 
    'Athletics Coordinator', 
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150', 
    'Practice is rescheduled to 3:30 PM due to field maintenance.', 
    'Monday', 
    0
  ]);
  await pool.query(insertMessage, ['t_miller', 'tch_miller', 'Coach Miller', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150', 'Practice is rescheduled to 3:30 PM due to field maintenance.', 'Monday, 8:15 AM']);

    
        } catch (err) {
    console.error('Error seeding database:', err);
  } finally {
    await pool.end();
  }
})();
