import { query } from '../config/db.js';
import { analyzeComplaintAI } from '../services/geminiService.js';

export async function aiAssistComplaint(req, res, next) {
  try {
    const { title, description } = req.body;
    if (!title || !description) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both title and description for AI analysis.'
      });
    }

    const aiResult = await analyzeComplaintAI(title, description);
    return res.json({
      success: true,
      data: aiResult
    });
  } catch (error) {
    next(error);
  }
}

export async function createComplaint(req, res, next) {
  try {
    const studentId = req.user.id;
    const { title, description, category, location, priority, aiCategory, aiPriority, aiDepartment, aiSummary } = req.body;

    if (!title || !description || !category || !location) {
      return res.status(400).json({
        success: false,
        message: 'Title, description, category, and location are required.'
      });
    }

    const imageUrl = req.file ? `/uploads/complaints/${req.file.filename}` : '';

    // Match department if aiDepartment or category given
    let departmentId = null;
    if (aiDepartment) {
      const deptRes = await query('SELECT id FROM departments WHERE LOWER(name) = LOWER($1)', [aiDepartment]);
      if (deptRes.rows.length > 0) {
        departmentId = deptRes.rows[0].id;
      }
    }

    const result = await query(
      `INSERT INTO complaints 
       (student_id, title, description, category, location, priority, status, department_id, image_url, ai_category, ai_priority, ai_department, ai_summary)
       VALUES ($1, $2, $3, $4, $5, $6, 'SUBMITTED', $7, $8, $9, $10, $11, $12)
       RETURNING *`,
      [
        studentId,
        title.trim(),
        description.trim(),
        category,
        location.trim(),
        priority || 'MEDIUM',
        departmentId,
        imageUrl,
        aiCategory || category,
        aiPriority || priority || 'MEDIUM',
        aiDepartment || '',
        aiSummary || ''
      ]
    );

    const complaint = result.rows[0];

    // Record initial timeline entry
    await query(
      `INSERT INTO complaint_updates (complaint_id, updated_by, status_from, status_to, remarks)
       VALUES ($1, $2, NULL, 'SUBMITTED', 'Complaint submitted by student and queued for review.')`,
      [complaint.id, studentId]
    );

    return res.status(201).json({
      success: true,
      message: 'Complaint submitted successfully.',
      data: complaint
    });
  } catch (error) {
    next(error);
  }
}

export async function getComplaints(req, res, next) {
  try {
    const { role, id: userId } = req.user;
    const { status, category, priority, departmentId, search } = req.query;

    let baseSql = `
      SELECT c.*, 
             u.full_name AS student_name, u.email AS student_email,
             d.name AS department_name, d.code AS department_code
      FROM complaints c
      JOIN users u ON c.student_id = u.id
      LEFT JOIN departments d ON c.department_id = d.id
      WHERE 1=1
    `;
    const params = [];

    if (role === 'STUDENT') {
      params.push(userId);
      baseSql += ` AND c.student_id = $${params.length}`;
    }

    if (status) {
      params.push(status);
      baseSql += ` AND c.status = $${params.length}`;
    }

    if (category) {
      params.push(category);
      baseSql += ` AND c.category = $${params.length}`;
    }

    if (priority) {
      params.push(priority);
      baseSql += ` AND c.priority = $${params.length}`;
    }

    if (departmentId) {
      params.push(departmentId);
      baseSql += ` AND c.department_id = $${params.length}`;
    }

    if (search) {
      params.push(`%${search.toLowerCase()}%`);
      baseSql += ` AND (LOWER(c.title) LIKE $${params.length} OR LOWER(c.description) LIKE $${params.length} OR LOWER(c.location) LIKE $${params.length})`;
    }

    baseSql += ' ORDER BY c.created_at DESC';

    const result = await query(baseSql, params);
    return res.json({
      success: true,
      count: result.rows.length,
      data: result.rows
    });
  } catch (error) {
    next(error);
  }
}

export async function getComplaintById(req, res, next) {
  try {
    const { id } = req.params;
    const { role, id: userId } = req.user;

    const result = await query(
      `SELECT c.*, 
              u.full_name AS student_name, u.email AS student_email,
              sp.branch AS student_branch, sp.roll_number AS student_roll,
              d.name AS department_name, d.code AS department_code, d.contact_email AS department_email
       FROM complaints c
       JOIN users u ON c.student_id = u.id
       LEFT JOIN student_profiles sp ON u.id = sp.user_id
       LEFT JOIN departments d ON c.department_id = d.id
       WHERE c.id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found.'
      });
    }

    const complaint = result.rows[0];

    // Authorization check
    if (role === 'STUDENT' && complaint.student_id !== userId) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to view this complaint.'
      });
    }

    // Fetch timeline updates
    const updatesRes = await query(
      `SELECT cu.*, u.full_name AS updater_name, u.role AS updater_role
       FROM complaint_updates cu
       LEFT JOIN users u ON cu.updated_by = u.id
       WHERE cu.complaint_id = $1
       ORDER BY cu.created_at ASC`,
      [id]
    );

    return res.json({
      success: true,
      data: {
        ...complaint,
        timeline: updatesRes.rows
      }
    });
  } catch (error) {
    next(error);
  }
}

export async function updateComplaintStatus(req, res, next) {
  try {
    const { id } = req.params;
    const adminId = req.user.id;
    const { status, departmentId, remarks, priority } = req.body;

    const currentRes = await query('SELECT * FROM complaints WHERE id = $1', [id]);
    if (currentRes.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found.'
      });
    }

    const current = currentRes.rows[0];
    const newStatus = status || current.status;
    const newDeptId = departmentId !== undefined ? departmentId : current.department_id;
    const newPriority = priority || current.priority;

    await query(
      `UPDATE complaints 
       SET status = $1, department_id = $2, priority = $3, updated_at = CURRENT_TIMESTAMP
       WHERE id = $4`,
      [newStatus, newDeptId, newPriority, id]
    );

    // Record timeline entry if status changed or remarks provided
    if (remarks || newStatus !== current.status) {
      await query(
        `INSERT INTO complaint_updates (complaint_id, updated_by, status_from, status_to, remarks)
         VALUES ($1, $2, $3, $4, $5)`,
        [id, adminId, current.status, newStatus, remarks || `Status updated from ${current.status} to ${newStatus}.`]
      );
    }

    return res.json({
      success: true,
      message: 'Complaint updated successfully.'
    });
  } catch (error) {
    next(error);
  }
}

export async function getComplaintStats(req, res, next) {
  try {
    const totalRes = await query('SELECT COUNT(*) AS count FROM complaints');
    const submittedRes = await query("SELECT COUNT(*) AS count FROM complaints WHERE status = 'SUBMITTED'");
    const assignedRes = await query("SELECT COUNT(*) AS count FROM complaints WHERE status = 'ASSIGNED'");
    const inProgressRes = await query("SELECT COUNT(*) AS count FROM complaints WHERE status = 'IN_PROGRESS'");
    const resolvedRes = await query("SELECT COUNT(*) AS count FROM complaints WHERE status = 'RESOLVED'");
    const highPriorityRes = await query("SELECT COUNT(*) AS count FROM complaints WHERE priority = 'HIGH' AND status != 'RESOLVED'");

    const categoryBreakdown = await query(`
      SELECT category, COUNT(*) AS count 
      FROM complaints 
      GROUP BY category 
      ORDER BY count DESC
    `);

    return res.json({
      success: true,
      stats: {
        total: parseInt(totalRes.rows[0].count, 10),
        pending: parseInt(submittedRes.rows[0].count, 10) + parseInt(assignedRes.rows[0].count, 10),
        inProgress: parseInt(inProgressRes.rows[0].count, 10),
        resolved: parseInt(resolvedRes.rows[0].count, 10),
        highPriority: parseInt(highPriorityRes.rows[0].count, 10),
        byCategory: categoryBreakdown.rows
      }
    });
  } catch (error) {
    next(error);
  }
}
