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

        <button className="profile-btn" onClick={() => navigate('/profiles')} title="Switch profile">
          <span className="nav-avatar">{profile.name[0].toUpperCase()}</span>
          <span>{profile.name}</span>
        </button>

        <button
  className="logout-switch"
  role="switch"
  aria-checked="true"
  aria-label="Log out"
  title="Log out"
  onClick={logout}
>
  <span className="switch-track">
    <span className="switch-knob" />
  </span>
</button>
      </nav>
      <main><Outlet /></main>
    </>
  );
}