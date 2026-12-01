import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useProfile } from '../context/ProfileContext';

export default function Layout() {
  const { logout } = useAuth();
  const { profile } = useProfile();
  const navigate = useNavigate();

  return (
    <>
      <nav className="nav">
        <h1 className="logo">STREAMLITE</h1>
        <NavLink to="/" end>Home</NavLink>
        <NavLink to="/search">Search</NavLink>
        <NavLink to="/my-list">My List</NavLink>
        <span className="spacer" />
        <button className="link" onClick={() => navigate('/profiles')}>{profile.name}</button>
        <button className="link" onClick={logout}>Log out</button>
      </nav>
      <main><Outlet /></main>
    </>
  );
}