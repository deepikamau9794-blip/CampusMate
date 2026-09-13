import { query } from '../config/db.js';
import { explainStudyTopicAI } from '../services/geminiService.js';

export const ENGINEERING_SUBJECTS = [
  'DBMS',
  'Operating Systems',
  'Data Structures',
  'Computer Networks',
  'C/C++',
  'Python',
  'Object-Oriented Programming',
  'Software Engineering',
  'Computer Organization and Architecture',
  'Artificial Intelligence',
  'Machine Learning',
  'Engineering Mathematics',
  'Engineering Physics',
  'Engineering Chemistry',
  'Digital Electronics'
];

export async function getSubjects(req, res) {
  return res.json({
    success: true,
    data: ENGINEERING_SUBJECTS
  });
}

export async function getSessions(req, res, next) {
  try {
    const studentId = req.user.id;
    const { subject } = req.query;

    let sql = 'SELECT * FROM study_sessions WHERE student_id = $1';
    const params = [studentId];

    if (subject) {
      params.push(subject);
      sql += ` AND subject = $${params.length}`;
    }

    sql += ' ORDER BY updated_at DESC';

    const result = await query(sql, params);
    return res.json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    next(error);
  }
}

export async function createSession(req, res, next) {
  try {
    const studentId = req.user.id;
    const { subject, title } = req.body;

    if (!subject) {
      return res.status(400).json({ success: false, message: 'Subject is required.' });
    }

    const sessionTitle = title || `${subject} Study Session - ${new Date().toLocaleDateString()}`;

    const result = await query(
      `INSERT INTO study_sessions (student_id, subject, title)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [studentId, subject, sessionTitle]
    );

    return res.status(201).json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
}

export async function getSessionMessages(req, res, next) {
  try {
    const { sessionId } = req.params;
    const studentId = req.user.id;

    // Verify session ownership
    const sRes = await query('SELECT * FROM study_sessions WHERE id = $1 AND student_id = $2', [sessionId, studentId]);
    if (sRes.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Study session not found.' });
    }

    const messagesRes = await query(
      `SELECT * FROM study_messages 
       WHERE session_id = $1 
       ORDER BY created_at ASC`,
      [sessionId]
    );

    const parsedMessages = messagesRes.rows.map(m => ({
      ...m,
      structuredExplanation: m.structured_data ? JSON.parse(m.structured_data) : null
    }));

    return res.json({
      success: true,
      session: sRes.rows[0],
      data: parsedMessages
    });
  } catch (error) {
    next(error);
  }
}

export async function sendStudyMessage(req, res, next) {
  try {
    const { sessionId } = req.params;
    const studentId = req.user.id;
    const { message } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({ success: false, message: 'Message content is required.' });
    }

    // Verify session
    const sRes = await query('SELECT * FROM study_sessions WHERE id = $1 AND student_id = $2', [sessionId, studentId]);
    if (sRes.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Study session not found.' });
    }
    const session = sRes.rows[0];

    // 1. Insert user message
    await query(
      `INSERT INTO study_messages (session_id, role, content)
       VALUES ($1, 'user', $2)`,
      [sessionId, message.trim()]
    );

    // 2. Fetch recent conversation context
    const historyRes = await query(
      `SELECT role, content FROM study_messages 
       WHERE session_id = $1 
       ORDER BY created_at ASC 
       LIMIT 10`,
      [sessionId]
    );

    // 3. Generate structured 6-section explanation via Gemini / Academic engine
    const explanation = await explainStudyTopicAI(session.subject, message.trim(), historyRes.rows);

    // 4. Save assistant response
    const assistantMsgRes = await query(
      `INSERT INTO study_messages (session_id, role, content, structured_data)
       VALUES ($1, 'assistant', $2, $3)
       RETURNING *`,
      [
        sessionId,
        explanation.simpleExplanation,
        JSON.stringify(explanation)
      ]
    );

    // Update session timestamp
    await query('UPDATE study_sessions SET updated_at = CURRENT_TIMESTAMP WHERE id = $1', [sessionId]);

    return res.json({
      success: true,
      data: {
        ...assistantMsgRes.rows[0],
        structuredExplanation: explanation
      }
    });
  } catch (error) {
    next(error);
  }
}
