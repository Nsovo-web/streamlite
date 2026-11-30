import { Navigate, Route, Routes } from 'react-router-dom';
import AuthForm from './pages/AuthForm';
import ProtectedRoute from './components/ProtectedRoute';
import { useAuth } from './context/AuthContext';

function Placeholder() {
  const { user, logout } = useAuth();
  return (
    <div>
      <p>Signed in as {user.email}</p>
      <button onClick={logout}>Log out</button>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<AuthForm mode="login" />} />
      <Route path="/register" element={<AuthForm mode="register" />} />
      <Route path="/profiles" element={<ProtectedRoute><Placeholder /></ProtectedRoute>} />
      <Route path="*" element={<Navigate to="/profiles" replace />} />
    </Routes>
  );
}