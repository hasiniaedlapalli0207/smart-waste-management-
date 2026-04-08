import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import './i18n/config';
import { NotificationProvider } from './context/NotificationContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import LoadingSpinner from './components/LoadingSpinner';

// Pages
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import WasteMap from './pages/WasteMap';

// User pages
import UserDashboard from './pages/user/Dashboard';
import ReportWaste from './pages/user/ReportWaste';
import MyReports from './pages/user/MyReports';
import Profile from './pages/user/Profile';

// Admin pages
import AdminDashboard from './pages/admin/Dashboard';
import ManageReports from './pages/admin/ManageReports';
import ManageUsers from './pages/admin/ManageUsers';

// Municipal pages
import MunicipalDashboard from './pages/municipal/Dashboard';
import Analytics from './pages/municipal/Analytics';
import Teams from './pages/municipal/Teams';

// NGO pages
import NGODashboard from './pages/ngo/Dashboard';
import AvailableWaste from './pages/ngo/AvailableWaste';
import MyPickups from './pages/ngo/MyPickups';

import './index.css';

// Dashboard router based on role
const DashboardRouter = () => {
  const { user } = useAuth();
  const dashboardMap = {
    user: <UserDashboard />,
    admin: <AdminDashboard />,
    municipal: <MunicipalDashboard />,
    ngo: <NGODashboard />,
  };
  return dashboardMap[user?.role] || <UserDashboard />;
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <NotificationProvider>
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: '#1E293B',
                color: '#F1F5F9',
                border: '1px solid rgba(148, 163, 184, 0.15)',
                borderRadius: '12px',
                fontSize: '14px',
              },
              success: { iconTheme: { primary: '#10B981', secondary: '#F1F5F9' } },
              error: { iconTheme: { primary: '#EF4444', secondary: '#F1F5F9' } },
            }}
          />

          <Routes>
            {/* Public routes */}
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Protected routes (all authenticated users) */}
            <Route element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }>
              {/* Shared */}
              <Route path="/dashboard" element={<DashboardRouter />} />
              <Route path="/map" element={<WasteMap />} />
              <Route path="/profile" element={<Profile />} />

              {/* User routes */}
              <Route path="/report-waste" element={
                <ProtectedRoute roles={['user']}><ReportWaste /></ProtectedRoute>
              } />
              <Route path="/my-reports" element={
                <ProtectedRoute roles={['user']}><MyReports /></ProtectedRoute>
              } />

              {/* Admin routes */}
              <Route path="/admin/reports" element={
                <ProtectedRoute roles={['admin']}><ManageReports /></ProtectedRoute>
              } />
              <Route path="/admin/users" element={
                <ProtectedRoute roles={['admin']}><ManageUsers /></ProtectedRoute>
              } />

              {/* Municipal routes */}
              <Route path="/municipal/reports" element={
                <ProtectedRoute roles={['municipal', 'admin']}><ManageReports /></ProtectedRoute>
              } />
              <Route path="/municipal/analytics" element={
                <ProtectedRoute roles={['municipal', 'admin']}><Analytics /></ProtectedRoute>
              } />
              <Route path="/municipal/teams" element={
                <ProtectedRoute roles={['municipal', 'admin']}><Teams /></ProtectedRoute>
              } />

              {/* NGO routes */}
              <Route path="/ngo/available" element={
                <ProtectedRoute roles={['ngo', 'admin']}><AvailableWaste /></ProtectedRoute>
              } />
              <Route path="/ngo/pickups" element={
                <ProtectedRoute roles={['ngo', 'admin']}><MyPickups /></ProtectedRoute>
              } />
            </Route>

            {/* Catch all */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </NotificationProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
