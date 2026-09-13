import { query } from '../config/db.js';
import { evaluatePracticeAnswerAI } from '../services/geminiService.js';

export async function getPracticeQuestions(req, res, next) {
  try {
    const { subject, difficulty } = req.query;

    let sql = 'SELECT id, subject, topic, difficulty, question_type, question_text, options, explanation FROM practice_questions WHERE 1=1';
    const params = [];

    if (subject && subject !== 'All') {
      params.push(subject);
      sql += ` AND subject = $${params.length}`;
    }

    if (difficulty && difficulty !== 'All') {
      params.push(difficulty);
      sql += ` AND difficulty = $${params.length}`;
    }

    sql += ' ORDER BY RANDOM() LIMIT 10';

    const result = await query(sql, params);

    const questions = result.rows.map(q => ({
      ...q,
      options: q.options ? JSON.parse(q.options) : []
    }));

    return res.json({
      success: true,
      count: questions.length,
      data: questions
    });
  } catch (error) {
    next(error);
  }
}

export async function submitPracticeAttempt(req, res, next) {
  try {
    const studentId = req.user.id;
    const { questionId, studentAnswer } = req.body;

    if (!questionId || studentAnswer === undefined) {
      return res.status(400).json({ success: false, message: 'Question ID and student answer are required.' });
    }

    const qRes = await query('SELECT * FROM practice_questions WHERE id = $1', [questionId]);
    if (qRes.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Question not found.' });
    }

    const question = qRes.rows[0];

    // Evaluate using AI evaluator
    const evalResult = await evaluatePracticeAnswerAI(question, studentAnswer);

    const attemptRes = await query(
      `INSERT INTO practice_attempts (student_id, question_id, student_answer, is_correct, score, feedback, improvement_tip)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [
        studentId,
        questionId,
        studentAnswer,
        evalResult.isCorrect,
        evalResult.score,
        evalResult.feedback,
        evalResult.improvementTip || ''
      ]
    );

    return res.status(201).json({
      success: true,
      data: {
        ...attemptRes.rows[0],
        correctAnswer: question.correct_answer,
        explanation: question.explanation
      }
    });
  } catch (error) {
    next(error);
  }
}

export async function getStudentPracticeStats(req, res, next) {
  try {
    const studentId = req.user.id;

    const totalAttemptedRes = await query('SELECT COUNT(*) AS count FROM practice_attempts WHERE student_id = $1', [studentId]);
    const correctRes = await query('SELECT COUNT(*) AS count FROM practice_attempts WHERE student_id = $1 AND is_correct = true', [studentId]);
    
    const subjectBreakdownRes = await query(`
      SELECT pq.subject, COUNT(pa.id) AS attempts, 
             SUM(CASE WHEN pa.is_correct THEN 1 ELSE 0 END) AS correct
      FROM practice_attempts pa
      JOIN practice_questions pq ON pa.question_id = pq.id
      WHERE pa.student_id = $1
      GROUP BY pq.subject
    `, [studentId]);

    const recentAttemptsRes = await query(`
      SELECT pa.*, pq.subject, pq.topic, pq.question_text
      FROM practice_attempts pa
      JOIN practice_questions pq ON pa.question_id = pq.id
      WHERE pa.student_id = $1
      ORDER BY pa.created_at DESC
      LIMIT 10
    `, [studentId]);

    const attempted = parseInt(totalAttemptedRes.rows[0].count, 10);
    const correct = parseInt(correctRes.rows[0].count, 10);
    const accuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;

    return res.json({
      success: true,
      stats: {
        attempted,
        correct,
        accuracy,
        subjectBreakdown: subjectBreakdownRes.rows,
        recentAttempts: recentAttemptsRes.rows
      }
    });
  } catch (error) {
    next(error);
  }
}
