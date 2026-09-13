import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import AppLayout from '../components/layout/AppLayout';

// Auth Pages
import Login from '../pages/auth/Login';
import Register from '../pages/auth/Register';

// Student Pages
import StudentDashboard from '../pages/student/StudentDashboard';
import ComplaintReport from '../pages/student/ComplaintReport';
import ComplaintList from '../pages/student/ComplaintList';
import ComplaintDetail from '../pages/student/ComplaintDetail';
import LibraryCatalog from '../pages/student/LibraryCatalog';
import MyBooks from '../pages/student/MyBooks';
import ResumeAnalyzer from '../pages/student/ResumeAnalyzer';
import StudyAssistant from '../pages/student/StudyAssistant';
import PracticeMode from '../pages/student/PracticeMode';
import Profile from '../pages/student/Profile';

// Admin Pages
import AdminDashboard from '../pages/admin/AdminDashboard';
import ComplaintManagement from '../pages/admin/ComplaintManagement';
import StudentManagement from '../pages/admin/StudentManagement';
import DepartmentManagement from '../pages/admin/DepartmentManagement';

// Librarian Pages
import LibrarianDashboard from '../pages/librarian/LibrarianDashboard';
import BookManagement from '../pages/librarian/BookManagement';
import IssueReturnManagement from '../pages/librarian/IssueReturnManagement';

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public Authentication Routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Authenticated Application Shell */}
      <Route
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        {/* Student Routes */}
        <Route
          path="/"
          element={
            <ProtectedRoute allowedRoles={['STUDENT']}>
              <StudentDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/complaints/new"
          element={
            <ProtectedRoute allowedRoles={['STUDENT']}>
              <ComplaintReport />
            </ProtectedRoute>
          }
        />
        <Route
          path="/complaints"
          element={
            <ProtectedRoute allowedRoles={['STUDENT', 'ADMIN']}>
              <ComplaintList />
            </ProtectedRoute>
          }
        />
        <Route
          path="/complaints/:id"
          element={
            <ProtectedRoute allowedRoles={['STUDENT', 'ADMIN']}>
              <ComplaintDetail />
            </ProtectedRoute>
          }
        />
        <Route
          path="/library"
          element={
            <ProtectedRoute allowedRoles={['STUDENT', 'LIBRARIAN', 'ADMIN']}>
              <LibraryCatalog />
            </ProtectedRoute>
          }
        />
        <Route
          path="/library/my-books"
          element={
            <ProtectedRoute allowedRoles={['STUDENT', 'LIBRARIAN', 'ADMIN']}>
              <MyBooks />
            </ProtectedRoute>
          }
        />
        <Route
          path="/resume"
          element={
            <ProtectedRoute allowedRoles={['STUDENT']}>
              <ResumeAnalyzer />
            </ProtectedRoute>
          }
        />
        <Route
          path="/study"
          element={
            <ProtectedRoute allowedRoles={['STUDENT']}>
              <StudyAssistant />
            </ProtectedRoute>
          }
        />
        <Route
          path="/practice"
          element={
            <ProtectedRoute allowedRoles={['STUDENT']}>
              <PracticeMode />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute allowedRoles={['STUDENT']}>
              <Profile />
            </ProtectedRoute>
          }
        />

        {/* Admin Routes */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/complaints"
          element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <ComplaintManagement />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/students"
          element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <StudentManagement />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/departments"
          element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <DepartmentManagement />
            </ProtectedRoute>
          }
        />

        {/* Librarian Routes */}
        <Route
          path="/librarian"
          element={
            <ProtectedRoute allowedRoles={['LIBRARIAN']}>
              <LibrarianDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/librarian/books"
          element={
            <ProtectedRoute allowedRoles={['LIBRARIAN']}>
              <BookManagement />
            </ProtectedRoute>
          }
        />
        <Route
          path="/librarian/operations"
          element={
            <ProtectedRoute allowedRoles={['LIBRARIAN']}>
              <IssueReturnManagement />
            </ProtectedRoute>
          }
        />
      </Route>

      {/* Fallback Catch-All */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
