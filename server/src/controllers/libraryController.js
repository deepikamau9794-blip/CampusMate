import { query } from '../config/db.js';
import { recommendBooksAI } from '../services/geminiService.js';

export async function getBooks(req, res, next) {
  try {
    const { search, category, availableOnly } = req.query;

    let sql = 'SELECT * FROM books WHERE 1=1';
    const params = [];

    if (search) {
      params.push(`%${search.toLowerCase()}%`);
      sql += ` AND (LOWER(title) LIKE $${params.length} OR LOWER(author) LIKE $${params.length} OR LOWER(isbn) LIKE $${params.length})`;
    }

    if (category && category !== 'All') {
      params.push(category);
      sql += ` AND category = $${params.length}`;
    }

    if (availableOnly === 'true') {
      sql += ' AND available_copies > 0';
    }

    sql += ' ORDER BY title ASC';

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

export async function getBookById(req, res, next) {
  try {
    const { id } = req.params;
    const result = await query('SELECT * FROM books WHERE id = $1', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Book not found.'
      });
    }

    return res.json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
}

export async function createBook(req, res, next) {
  try {
    const { isbn, title, author, category, publisher, publicationYear, totalCopies, shelfLocation, description } = req.body;

    if (!isbn || !title || !author || !category) {
      return res.status(400).json({
        success: false,
        message: 'ISBN, Title, Author, and Category are required.'
      });
    }

    const copies = parseInt(totalCopies || '1', 10);

    const result = await query(
      `INSERT INTO books 
       (isbn, title, author, category, publisher, publication_year, total_copies, available_copies, shelf_location, description)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $7, $8, $9)
       RETURNING *`,
      [isbn.trim(), title.trim(), author.trim(), category.trim(), publisher || '', publicationYear || 2024, copies, shelfLocation || 'Main Stack', description || '']
    );

    return res.status(201).json({
      success: true,
      message: 'Book added to catalog successfully.',
      data: result.rows[0]
    });
  } catch (error) {
    if (error.code === '23505') {
      return res.status(409).json({
        success: false,
        message: 'A book with this ISBN already exists.'
      });
    }
    next(error);
  }
}

export async function updateBook(req, res, next) {
  try {
    const { id } = req.params;
    const { title, author, category, publisher, publicationYear, totalCopies, availableCopies, shelfLocation, description } = req.body;

    const existing = await query('SELECT * FROM books WHERE id = $1', [id]);
    if (existing.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Book not found.' });
    }

    const current = existing.rows[0];

    const result = await query(
      `UPDATE books 
       SET title = $1, author = $2, category = $3, publisher = $4, publication_year = $5,
           total_copies = $6, available_copies = $7, shelf_location = $8, description = $9,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $10
       RETURNING *`,
      [
        title || current.title,
        author || current.author,
        category || current.category,
        publisher || current.publisher,
        publicationYear || current.publication_year,
        totalCopies !== undefined ? totalCopies : current.total_copies,
        availableCopies !== undefined ? availableCopies : current.available_copies,
        shelfLocation || current.shelf_location,
        description !== undefined ? description : current.description,
        id
      ]
    );

    return res.json({
      success: true,
      message: 'Book updated successfully.',
      data: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteBook(req, res, next) {
  try {
    const { id } = req.params;

    // Check for active issues
    const activeIssues = await query("SELECT id FROM book_issues WHERE book_id = $1 AND status = 'ISSUED'", [id]);
    if (activeIssues.rows.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete book: Copies are currently issued to students.'
      });
    }

    await query('DELETE FROM books WHERE id = $1', [id]);
    return res.json({
      success: true,
      message: 'Book deleted from catalog successfully.'
    });
  } catch (error) {
    next(error);
  }
}

export async function aiBookRecommendations(req, res, next) {
  try {
    const { query: userQuery } = req.body;
    if (!userQuery) {
      return res.status(400).json({
        success: false,
        message: 'Query is required for book recommendations.'
      });
    }

    // Fetch all books in the database
    const booksRes = await query('SELECT * FROM books ORDER BY id ASC');
    const result = await recommendBooksAI(userQuery, booksRes.rows);

    return res.json({
      success: true,
      data: result
    });
  } catch (error) {
    next(error);
  }
}

export async function issueBook(req, res, next) {
  try {
    const librarianId = req.user.id;
    const { bookId, studentEmail, studentId, dueDays = 14, remarks } = req.body;

    // Resolve student
    let targetStudentId = studentId;
    if (!targetStudentId && studentEmail) {
      const sRes = await query("SELECT id FROM users WHERE LOWER(email) = LOWER($1) AND role = 'STUDENT'", [studentEmail.trim()]);
      if (sRes.rows.length === 0) {
        return res.status(404).json({
          success: false,
          message: `No student found with email: ${studentEmail}`
        });
      }
      targetStudentId = sRes.rows[0].id;
    }

    if (!targetStudentId || !bookId) {
      return res.status(400).json({
        success: false,
        message: 'Student and Book are required to issue a book.'
      });
    }

    // Check book availability
    const bRes = await query('SELECT * FROM books WHERE id = $1', [bookId]);
    if (bRes.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Book not found.' });
    }

    const book = bRes.rows[0];
    if (book.available_copies <= 0) {
      return res.status(400).json({
        success: false,
        message: 'No available copies of this book currently in stock.'
      });
    }

    // Compute due date
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + parseInt(dueDays, 10));

    // Record issue
    const issueRes = await query(
      `INSERT INTO book_issues (student_id, book_id, issue_date, due_date, status, issued_by_id, remarks)
       VALUES ($1, $2, CURRENT_TIMESTAMP, $3, 'ISSUED', $4, $5)
       RETURNING *`,
      [targetStudentId, bookId, dueDate.toISOString(), librarianId, remarks || '']
    );

    // Decrement available copies
    await query('UPDATE books SET available_copies = available_copies - 1 WHERE id = $1', [bookId]);

    return res.status(201).json({
      success: true,
      message: `Book "${book.title}" successfully issued to student. Due on ${dueDate.toLocaleDateString()}.`,
      data: issueRes.rows[0]
    });
  } catch (error) {
    next(error);
  }
}

export async function returnBook(req, res, next) {
  try {
    const librarianId = req.user.id;
    const { issueId, remarks } = req.body;

    const issueRes = await query(
      `SELECT bi.*, b.title, b.id AS book_id 
       FROM book_issues bi 
       JOIN books b ON bi.book_id = b.id 
       WHERE bi.id = $1`,
      [issueId]
    );

    if (issueRes.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Book issue record not found.' });
    }

    const issue = issueRes.rows[0];
    if (issue.status === 'RETURNED') {
      return res.status(400).json({ success: false, message: 'This book has already been marked as returned.' });
    }

    // Calculate fine if overdue (₹10 per day)
    const now = new Date();
    const dueDate = new Date(issue.due_date);
    let fine = 0.00;

    if (now > dueDate) {
      const diffTime = Math.abs(now - dueDate);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      fine = diffDays * 10.00;
    }

    // Update book issue
    await query(
      `UPDATE book_issues 
       SET status = 'RETURNED', return_date = CURRENT_TIMESTAMP, fine_amount = $1, 
           returned_by_id = $2, remarks = $3, updated_at = CURRENT_TIMESTAMP
       WHERE id = $4`,
      [fine, librarianId, remarks || issue.remarks, issueId]
    );

    // Increment available copies
    await query('UPDATE books SET available_copies = available_copies + 1 WHERE id = $1', [issue.book_id]);

    return res.json({
      success: true,
      message: `Book "${issue.title}" returned successfully.${fine > 0 ? ` Overdue fine calculated: ₹${fine}.` : ''}`,
      fineAmount: fine
    });
  } catch (error) {
    next(error);
  }
}

export async function getMyBooks(req, res, next) {
  try {
    const studentId = req.user.id;

    const issues = await query(
      `SELECT bi.*, b.isbn, b.title, b.author, b.category, b.shelf_location,
              u.full_name AS librarian_name
       FROM book_issues bi
       JOIN books b ON bi.book_id = b.id
       LEFT JOIN users u ON bi.issued_by_id = u.id
       WHERE bi.student_id = $1
       ORDER BY bi.issue_date DESC`,
      [studentId]
    );

    // Annotate with live overdue calculations
    const now = new Date();
    const enriched = issues.rows.map(item => {
      const due = new Date(item.due_date);
      const isOverdue = item.status === 'ISSUED' && now > due;
      let liveFine = parseFloat(item.fine_amount || 0);

      if (isOverdue) {
        const diffTime = Math.abs(now - due);
        const overdueDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        liveFine = overdueDays * 10.00;
      }

      return {
        ...item,
        isOverdue,
        liveFine
      };
    });

    return res.json({
      success: true,
      data: enriched
    });
  } catch (error) {
    next(error);
  }
}

export async function reserveBook(req, res, next) {
  try {
    const studentId = req.user.id;
    const { bookId } = req.body;

    // Verify book exists
    const bRes = await query('SELECT title FROM books WHERE id = $1', [bookId]);
    if (bRes.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Book not found.' });
    }

    // Check if already reserved
    const existing = await query(
      "SELECT id FROM book_reservations WHERE student_id = $1 AND book_id = $2 AND status = 'PENDING'",
      [studentId, bookId]
    );

    if (existing.rows.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'You already have an active pending reservation for this book.'
      });
    }

    await query(
      `INSERT INTO book_reservations (student_id, book_id, status)
       VALUES ($1, $2, 'PENDING')`,
      [studentId, bookId]
    );

    return res.status(201).json({
      success: true,
      message: `Reservation placed for "${bRes.rows[0].title}". You will be notified when available.`
    });
  } catch (error) {
    next(error);
  }
}

export async function getLibraryStats(req, res, next) {
  try {
    const totalTitlesRes = await query('SELECT COUNT(*) AS count FROM books');
    const totalCopiesRes = await query('SELECT COALESCE(SUM(total_copies), 0) AS count FROM books');
    const issuedRes = await query("SELECT COUNT(*) AS count FROM book_issues WHERE status = 'ISSUED'");
    const overdueRes = await query("SELECT COUNT(*) AS count FROM book_issues WHERE status = 'ISSUED' AND due_date < CURRENT_TIMESTAMP");
    const finesRes = await query("SELECT COALESCE(SUM(fine_amount), 0) AS total FROM book_issues WHERE status = 'RETURNED'");

    return res.json({
      success: true,
      stats: {
        totalTitles: parseInt(totalTitlesRes.rows[0].count, 10),
        totalCopies: parseInt(totalCopiesRes.rows[0].count, 10),
        activeIssues: parseInt(issuedRes.rows[0].count, 10),
        overdueIssues: parseInt(overdueRes.rows[0].count, 10),
        totalFinesCollected: parseFloat(finesRes.rows[0].total)
      }
    });
  } catch (error) {
    next(error);
  }
}
