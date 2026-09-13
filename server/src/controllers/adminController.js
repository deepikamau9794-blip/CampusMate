import { query } from '../config/db.js';

export async function getAdminMetrics(req, res, next) {
  try {
    const totalComplaintsRes = await query('SELECT COUNT(*) AS count FROM complaints');
    const pendingComplaintsRes = await query("SELECT COUNT(*) AS count FROM complaints WHERE status IN ('SUBMITTED', 'ASSIGNED')");
    const inProgressComplaintsRes = await query("SELECT COUNT(*) AS count FROM complaints WHERE status = 'IN_PROGRESS'");
    const resolvedComplaintsRes = await query("SELECT COUNT(*) AS count FROM complaints WHERE status = 'RESOLVED'");
    const highPriorityRes = await query("SELECT COUNT(*) AS count FROM complaints WHERE priority = 'HIGH' AND status != 'RESOLVED'");

    const totalStudentsRes = await query("SELECT COUNT(*) AS count FROM users WHERE role = 'STUDENT'");
    const totalBooksRes = await query('SELECT COUNT(*) AS count FROM books');
    const activeLoansRes = await query("SELECT COUNT(*) AS count FROM book_issues WHERE status = 'ISSUED'");

    const deptStatsRes = await query(`
      SELECT d.name, COUNT(c.id) AS complaint_count
      FROM departments d
      LEFT JOIN complaints c ON d.id = c.department_id
      GROUP BY d.id, d.name
      ORDER BY complaint_count DESC
    `);

    const recentComplaintsRes = await query(`
      SELECT c.id, c.title, c.category, c.priority, c.status, c.created_at,
             u.full_name AS student_name,
             d.name AS department_name
      FROM complaints c
      JOIN users u ON c.student_id = u.id
      LEFT JOIN departments d ON c.department_id = d.id
      ORDER BY c.created_at DESC
      LIMIT 6
    `);

    return res.json({
      success: true,
      metrics: {
        totalComplaints: parseInt(totalComplaintsRes.rows[0].count, 10),
        pendingComplaints: parseInt(pendingComplaintsRes.rows[0].count, 10),
        inProgressComplaints: parseInt(inProgressComplaintsRes.rows[0].count, 10),
        resolvedComplaints: parseInt(resolvedComplaintsRes.rows[0].count, 10),
        highPriorityComplaints: parseInt(highPriorityRes.rows[0].count, 10),
        totalStudents: parseInt(totalStudentsRes.rows[0].count, 10),
        totalBooks: parseInt(totalBooksRes.rows[0].count, 10),
        activeLoans: parseInt(activeLoansRes.rows[0].count, 10),
        departmentBreakdown: deptStatsRes.rows,
        recentComplaints: recentComplaintsRes.rows
      }
    });
  } catch (error) {
    next(error);
  }
}

export async function getStudentsList(req, res, next) {
  try {
    const { search } = req.query;

    let sql = `
      SELECT u.id, u.full_name, u.email, u.created_at,
             sp.college, sp.branch, sp.year_semester, sp.roll_number, sp.phone,
             (SELECT COUNT(*) FROM complaints WHERE student_id = u.id) AS total_complaints,
             (SELECT COUNT(*) FROM book_issues WHERE student_id = u.id AND status = 'ISSUED') AS issued_books_count
      FROM users u
      LEFT JOIN student_profiles sp ON u.id = sp.user_id
      WHERE u.role = 'STUDENT'
    `;
    const params = [];

    if (search) {
      params.push(`%${search.toLowerCase()}%`);
      sql += ` AND (LOWER(u.full_name) LIKE $1 OR LOWER(u.email) LIKE $1 OR LOWER(sp.roll_number) LIKE $1 OR LOWER(sp.branch) LIKE $1)`;
    }

    sql += ' ORDER BY u.created_at DESC';

    const result = await query(sql, params);
    return res.json({
      success: true,
      count: result.rows.length,
      data: result.rows
    });
  } catch (error) {
    next(error);
  }
}
