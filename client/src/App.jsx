import { Route, Routes } from 'react-router-dom';
import AuthForm from './pages/AuthForm';
import Profiles from './pages/Profiles';
import Home from './pages/Home';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import Details from './pages/Details';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<AuthForm mode="login" />} />
      <Route path="/register" element={<AuthForm mode="register" />} />
      <Route path="/profiles" element={<ProtectedRoute><Profiles /></ProtectedRoute>} />
      <Route element={<ProtectedRoute requireProfile><Layout /></ProtectedRoute>}>
        <Route path="/" element={<Home />} />
        <Route element={<ProtectedRoute requireProfile><Layout /></ProtectedRoute>}>
          <Route path="/" element={<Home />} />
          <Route path="/title/:id" element={<Details />} />
        </Route>
      </Route>
    </Routes>
  );
}