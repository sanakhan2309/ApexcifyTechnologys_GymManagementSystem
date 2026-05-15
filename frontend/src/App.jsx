import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Sessions from './pages/Sessions';
import Plans from './pages/Plans';
import AdminUsers from './pages/AdminUsers';
import PaymentSuccess from './pages/PaymentSuccess';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';

function App() {
  const { user, loading } = useAuth();

  if (loading) return <div>Loading...</div>;

  return (
    <div className="min-h-screen bg-gray-100">
      {user && <Navbar />}
      <Routes>
        <Route path="/login" element={!user ? <Login /> : <Navigate to="/dashboard" />} />
        <Route path="/register" element={!user ? <Register /> : <Navigate to="/dashboard" />} />
        
        {/* Common Dashboard */}
        <Route path="/dashboard" element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        } />

        {/* Admin Only Routes */}
        <Route path="/admin/users" element={
          <ProtectedRoute allowedRoles={['Admin']}>
            <AdminUsers />
          </ProtectedRoute>
        } />

        {/* Trainer & Admin Routes */}
        <Route path="/plans" element={
          <ProtectedRoute allowedRoles={['Admin', 'Trainer', 'Member']}>
            <Plans />
          </ProtectedRoute>
        } />

        {/* Session Routes - Accessible by all roles but with different views */}
        <Route path="/sessions" element={
          <ProtectedRoute allowedRoles={['Member', 'Admin', 'Trainer']}>
            <Sessions />
          </ProtectedRoute>
        } />
        <Route path="/payment-success" element={
          <ProtectedRoute allowedRoles={['Member']}>
            <PaymentSuccess />
          </ProtectedRoute>
        } />

        <Route path="/" element={<Navigate to="/dashboard" />} />
      </Routes>
    </div>
  );
}

export default App;
