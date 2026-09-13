import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { query } from '../config/db.js';
import { config } from '../config/env.js';

export async function register(req, res, next) {
  try {
    const { fullName, email, password, college, branch, yearSemester, rollNumber, phone } = req.body;

    if (!fullName || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Full Name, Email, and Password are required.'
      });
    }

    // Check existing email
    const existing = await query('SELECT id FROM users WHERE email = $1', [email.toLowerCase().trim()]);
    if (existing.rows.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email address already exists. Please log in.'
      });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    // Insert user
    const userRes = await query(
      `INSERT INTO users (full_name, email, password_hash, role)
       VALUES ($1, $2, $3, 'STUDENT') RETURNING id, full_name, email, role, created_at`,
      [fullName.trim(), email.toLowerCase().trim(), passwordHash]
    );
    const user = userRes.rows[0];

    // Insert student profile
    await query(
      `INSERT INTO student_profiles (user_id, college, branch, year_semester, roll_number, phone)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        user.id,
        college || 'National Institute of Technology',
        branch || 'Computer Science & Engineering',
        yearSemester || '1st Year',
        rollNumber || '',
        phone || ''
      ]
    );

    // Generate JWT
    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      config.jwtSecret,
      { expiresIn: '7d' }
    );

    return res.status(201).json({
      success: true,
      message: 'Registration successful! Welcome to CampusMate.',
      token,
      user: {
        id: user.id,
        fullName: user.full_name,
        email: user.email,
        role: user.role,
        college: college || 'National Institute of Technology',
        branch: branch || 'Computer Science & Engineering',
        yearSemester: yearSemester || '1st Year',
        rollNumber: rollNumber || '',
        phone: phone || ''
      }
    });
  } catch (error) {
    next(error);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password.'
      });
    }

    const userRes = await query(
      `SELECT u.id, u.full_name, u.email, u.password_hash, u.role, u.avatar_url,
              sp.college, sp.branch, sp.year_semester, sp.roll_number, sp.phone, sp.bio
       FROM users u
       LEFT JOIN student_profiles sp ON u.id = sp.user_id
       WHERE LOWER(u.email) = $1`,
      [email.toLowerCase().trim()]
    );

    if (userRes.rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      });
    }

    const user = userRes.rows[0];
    const isMatch = await bcrypt.compare(password, user.password_hash);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      });
    }

    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      config.jwtSecret,
      { expiresIn: '7d' }
    );

    return res.json({
      success: true,
      message: 'Login successful.',
      token,
      user: {
        id: user.id,
        fullName: user.full_name,
        email: user.email,
        role: user.role,
        avatarUrl: user.avatar_url,
        college: user.college,
        branch: user.branch,
        yearSemester: user.year_semester,
        rollNumber: user.roll_number,
        phone: user.phone,
        bio: user.bio
      }
    });
  } catch (error) {
    next(error);
  }
}

export async function getMe(req, res) {
  return res.json({
    success: true,
    user: {
      id: req.user.id,
      fullName: req.user.full_name,
      email: req.user.email,
      role: req.user.role,
      avatarUrl: req.user.avatar_url,
      college: req.user.college,
      branch: req.user.branch,
      yearSemester: req.user.year_semester,
      rollNumber: req.user.roll_number,
      phone: req.user.phone,
      bio: req.user.bio
    }
  });
}

export async function updateProfile(req, res, next) {
  try {
    const userId = req.user.id;
    const { fullName, college, branch, yearSemester, phone, bio } = req.body;

    if (fullName) {
      await query('UPDATE users SET full_name = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2', [fullName.trim(), userId]);
    }

    await query(
      `INSERT INTO student_profiles (user_id, college, branch, year_semester, phone, bio)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (user_id) 
       DO UPDATE SET college = EXCLUDED.college, branch = EXCLUDED.branch, year_semester = EXCLUDED.year_semester,
                     phone = EXCLUDED.phone, bio = EXCLUDED.bio`,
      [userId, college || '', branch || '', yearSemester || '', phone || '', bio || '']
    );

    const updatedUserRes = await query(
      `SELECT u.id, u.full_name, u.email, u.role, u.avatar_url,
              sp.college, sp.branch, sp.year_semester, sp.roll_number, sp.phone, sp.bio
       FROM users u
       LEFT JOIN student_profiles sp ON u.id = sp.user_id
       WHERE u.id = $1`,
      [userId]
    );

    const updated = updatedUserRes.rows[0];

    return res.json({
      success: true,
      message: 'Profile updated successfully.',
      user: {
        id: updated.id,
        fullName: updated.full_name,
        email: updated.email,
        role: updated.role,
        avatarUrl: updated.avatar_url,
        college: updated.college,
        branch: updated.branch,
        yearSemester: updated.year_semester,
        rollNumber: updated.roll_number,
        phone: updated.phone,
        bio: updated.bio
      }
    });
  } catch (error) {
    next(error);
  }
}
