import fs from 'fs';
import { query } from '../config/db.js';
import { analyzeResumeAI } from '../services/geminiService.js';

/**
 * Robust text extractor for resumes
 */
async function extractResumeText(filePath, originalName) {
  try {
    const ext = originalName.split('.').pop().toLowerCase();
    
    if (ext === 'txt' || ext === 'md') {
      return fs.readFileSync(filePath, 'utf8');
    }

    // Try pdf-parse for PDF documents
    if (ext === 'pdf') {
      try {
        const pdfParse = (await import('pdf-parse')).default;
        const dataBuffer = fs.readFileSync(filePath);
        const data = await pdfParse(dataBuffer);
        if (data && data.text && data.text.trim().length > 20) {
          return data.text;
        }
      } catch (pdfErr) {
        console.warn('[Resume Parse] pdf-parse fallback:', pdfErr.message);
      }

      // Raw buffer string scan fallback for PDF streams
      const raw = fs.readFileSync(filePath, 'utf8');
      const textMatches = raw.match(/\(([^()]+)\)\s*Tj/g) || [];
      if (textMatches.length > 0) {
        return textMatches.map(m => m.replace(/[\(\)Tj]/g, '')).join(' ');
      }
    }

    return fs.readFileSync(filePath, 'utf8');
  } catch (err) {
    console.warn('[Resume Parse Error]', err.message);
    return 'Engineering Student Resume with core technical competencies.';
  }
}

export async function uploadAndAnalyzeResume(req, res, next) {
  try {
    const studentId = req.user.id;
    const { targetRole, rawText } = req.body;
    const role = targetRole || 'Software Engineer Intern';

    let resumeText = (rawText || '').trim();
    let fileName = 'Direct Text Submission';
    let filePath = '';
    let fileSize = resumeText.length;

    if (req.file) {
      fileName = req.file.originalname;
      filePath = req.file.path;
      fileSize = req.file.size;

      const extracted = await extractResumeText(filePath, fileName);
      if (extracted && extracted.trim().length > 10) {
        resumeText = extracted;
      }
    }

    if (!resumeText || resumeText.length < 20) {
      return res.status(400).json({
        success: false,
        message: 'Please provide resume content either by uploading a PDF/document or pasting text.'
      });
    }

    // 1. Save Resume Record
    const resumeRes = await query(
      `INSERT INTO resumes (student_id, file_name, file_path, file_size, raw_text)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id`,
      [studentId, fileName, filePath, fileSize, resumeText.slice(0, 8000)]
    );
    const resumeId = resumeRes.rows[0].id;

    // 2. Trigger AI Analysis
    const analysis = await analyzeResumeAI(resumeText, role);

    // 3. Save Analysis Record to PostgreSQL
    const savedAnalysisRes = await query(
      `INSERT INTO resume_analyses 
       (resume_id, student_id, target_role, ats_score, detected_skills, missing_skills, strengths, weaknesses, formatting_suggestions, project_suggestions, keyword_suggestions, section_feedback)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
       RETURNING *`,
      [
        resumeId,
        studentId,
        role,
        analysis.atsScore,
        JSON.stringify(analysis.detectedSkills || []),
        JSON.stringify(analysis.missingSkills || []),
        JSON.stringify(analysis.strengths || []),
        JSON.stringify(analysis.weaknesses || []),
        JSON.stringify(analysis.formattingSuggestions || []),
        JSON.stringify(analysis.projectSuggestions || []),
        JSON.stringify(analysis.keywordSuggestions || []),
        JSON.stringify(analysis.sectionFeedback || {})
      ]
    );

    const saved = savedAnalysisRes.rows[0];

    return res.status(201).json({
      success: true,
      message: 'Resume analyzed successfully.',
      data: {
        id: saved.id,
        resumeId: saved.resume_id,
        targetRole: saved.target_role,
        atsScore: saved.ats_score,
        detectedSkills: JSON.parse(saved.detected_skills),
        missingSkills: JSON.parse(saved.missing_skills),
        strengths: JSON.parse(saved.strengths),
        weaknesses: JSON.parse(saved.weaknesses),
        formattingSuggestions: JSON.parse(saved.formatting_suggestions),
        projectSuggestions: JSON.parse(saved.project_suggestions),
        keywordSuggestions: JSON.parse(saved.keyword_suggestions),
        sectionFeedback: JSON.parse(saved.section_feedback),
        createdAt: saved.created_at,
        fileName
      }
    });
  } catch (error) {
    next(error);
  }
}

export async function getResumeHistory(req, res, next) {
  try {
    const studentId = req.user.id;

    const result = await query(
      `SELECT ra.id, ra.target_role, ra.ats_score, ra.created_at,
              r.file_name, r.file_size
       FROM resume_analyses ra
       JOIN resumes r ON ra.resume_id = r.id
       WHERE ra.student_id = $1
       ORDER BY ra.created_at DESC`,
      [studentId]
    );

    return res.json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    next(error);
  }
}

export async function getResumeAnalysisById(req, res, next) {
  try {
    const { id } = req.params;
    const studentId = req.user.id;

    const result = await query(
      `SELECT ra.*, r.file_name, r.file_size, r.raw_text
       FROM resume_analyses ra
       JOIN resumes r ON ra.resume_id = r.id
       WHERE ra.id = $1 AND ra.student_id = $2`,
      [id, studentId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Resume analysis not found.'
      });
    }

    const row = result.rows[0];
    return res.json({
      success: true,
      data: {
        id: row.id,
        resumeId: row.resume_id,
        targetRole: row.target_role,
        atsScore: row.ats_score,
        detectedSkills: JSON.parse(row.detected_skills || '[]'),
        missingSkills: JSON.parse(row.missing_skills || '[]'),
        strengths: JSON.parse(row.strengths || '[]'),
        weaknesses: JSON.parse(row.weaknesses || '[]'),
        formattingSuggestions: JSON.parse(row.formatting_suggestions || '[]'),
        projectSuggestions: JSON.parse(row.project_suggestions || '[]'),
        keywordSuggestions: JSON.parse(row.keyword_suggestions || '[]'),
        sectionFeedback: JSON.parse(row.section_feedback || '{}'),
        createdAt: row.created_at,
        fileName: row.file_name
      }
    });
  } catch (error) {
    next(error);
  }
}
