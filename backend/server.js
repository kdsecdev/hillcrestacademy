const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;

// PostgreSQL connection pool
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false
  }
});

app.use(cors());
app.use(express.json());

// Serve static UI files
app.use(express.static(path.join(__dirname, 'public')));

// Helper function to query DB (returns promise)
const dbQueryAll = async (query, params = []) => {
  const result = await pool.query(query, params);
  return result.rows;
};

const dbQueryGet = async (query, params = []) => {
  const result = await pool.query(query, params);
  return result.rows[0];
};

const dbRun = async (query, params = []) => {
  const result = await pool.query(query, params);
  return result;
};

// 1. Auth Endpoint
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await dbQueryGet('SELECT id, name, email, role, avatar, grade_level, student_id FROM users WHERE email = $1 AND password = $2', [email, password]);
    if (user) {
      res.json({ success: true, user });
    } else {
      res.status(401).json({ success: false, message: 'Invalid email or password' });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Database error' });
  }
});

// 2. Timetable Endpoints
app.get('/api/timetable', async (req, res) => {
  try {
    const timetable = await dbQueryAll('SELECT * FROM timetable ORDER BY start_time ASC');
    res.json(timetable);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Database error' });
  }
});

// 3. Homework Endpoints
app.get('/api/homework', async (req, res) => {
  try {
    const homework = await dbQueryAll('SELECT * FROM homework ORDER BY due_date ASC');
    res.json(homework);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Database error' });
  }
});

app.put('/api/homework/:id', async (req, res) => {
  const { id } = req.params;
  const { completed } = req.body; // should be 0 or 1
  try {
    await dbRun('UPDATE homework SET completed = $1 WHERE id = $2', [completed ? 1 : 0, id]);
    const updatedTask = await dbQueryGet('SELECT * FROM homework WHERE id = $1', [id]);
    res.json(updatedTask);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Database error' });
  }
});

// 4. Grades Endpoints
app.get('/api/grades', async (req, res) => {
  try {
    const grades = await dbQueryAll('SELECT * FROM grades ORDER BY score DESC');
    res.json(grades);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Database error' });
  }
});

// 5. Notices Endpoints
app.get('/api/notices', async (req, res) => {
  try {
    const notices = await dbQueryAll('SELECT * FROM notices ORDER BY is_pinned DESC, date DESC');
    res.json(notices);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Database error' });
  }
});

// 6. Messages & Threads Endpoints
app.get('/api/messages', async (req, res) => {
  try {
    const threads = await dbQueryAll('SELECT * FROM threads ORDER BY last_timestamp DESC');
    res.json(threads);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Database error' });
  }
});

app.get('/api/messages/:threadId', async (req, res) => {
  const { threadId } = req.params;
  try {
    // Clear unread count when reading
    await dbRun('UPDATE threads SET unread = 0 WHERE thread_id = $1', [threadId]);
    const messages = await dbQueryAll('SELECT * FROM messages WHERE thread_id = $1 ORDER BY id ASC', [threadId]);
    res.json(messages);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Database error' });
  }
});

app.post('/api/messages', async (req, res) => {
  const { threadId, senderId, senderName, senderAvatar, content } = req.body;
  const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  try {
    // Insert new message
    await dbRun(
      'INSERT INTO messages (thread_id, sender_id, sender_name, sender_avatar, content, timestamp) VALUES ($1, $2, $3, $4, $5, $6)',
      [threadId, senderId, senderName, senderAvatar, content, timestamp]
    );
    // Update thread's last message details
    await dbRun(
      'UPDATE threads SET last_message = $1, last_timestamp = $2, unread = 0 WHERE thread_id = $3',
      [content, timestamp, threadId]
    );
    const messages = await dbQueryAll('SELECT * FROM messages WHERE thread_id = $1 ORDER BY id ASC', [threadId]);
    res.json(messages);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Database error' });
  }
});

// 7. Profile Endpoints
app.get('/api/profile/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const user = await dbQueryGet('SELECT id, name, email, role, avatar, grade_level, student_id FROM users WHERE id = $1', [id]);
    if (user) {
      res.json(user);
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Database error' });
  }
});

app.put('/api/profile/:id', async (req, res) => {
  const { id } = req.params;
  const { name, email, avatar } = req.body;
  try {
    await dbRun('UPDATE users SET name = $1, email = $2, avatar = $3 WHERE id = $4', [name, email, avatar, id]);
    const updatedUser = await dbQueryGet('SELECT id, name, email, role, avatar, grade_level, student_id FROM users WHERE id = $1', [id]);
    res.json(updatedUser);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Database error' });
  }
});

app.listen(PORT, () => {
  console.log(`Backend server running on port ${PORT}`);
});
