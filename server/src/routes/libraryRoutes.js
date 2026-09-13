import express from 'express';
import {
  getBooks,
  getBookById,
  createBook,
  updateBook,
  deleteBook,
  aiBookRecommendations,
  issueBook,
  returnBook,
  getMyBooks,
  reserveBook,
  getLibraryStats
} from '../controllers/libraryController.js';
import { authenticateToken } from '../middleware/auth.js';
import { requireRole } from '../middleware/role.js';

const router = express.Router();

router.use(authenticateToken);

// Student & general endpoints
router.get('/books', getBooks);
router.get('/books/:id', getBookById);
router.post('/books/ai-recommend', aiBookRecommendations);
router.get('/my-books', getMyBooks);
router.post('/reserve', reserveBook);

// Librarian management endpoints
router.post('/books', requireRole('LIBRARIAN', 'ADMIN'), createBook);
router.put('/books/:id', requireRole('LIBRARIAN', 'ADMIN'), updateBook);
router.delete('/books/:id', requireRole('LIBRARIAN', 'ADMIN'), deleteBook);
router.post('/issue', requireRole('LIBRARIAN', 'ADMIN'), issueBook);
router.post('/return', requireRole('LIBRARIAN', 'ADMIN'), returnBook);
router.get('/stats', requireRole('LIBRARIAN', 'ADMIN'), getLibraryStats);

export default router;
