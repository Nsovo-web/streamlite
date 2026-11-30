import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';
import { useProfile } from '../context/ProfileContext';

export default function Profiles() {
  const { profiles, select, refresh } = useProfile();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [isKids, setIsKids] = useState(false);
  const [error, setError] = useState('');

  function choose(p) {
    select(p);
    navigate('/');
  }

  async function add(e) {
    e.preventDefault();
    setError('');
    try {
      await api.post('/profiles', { name, isKids });
      setName('');
      setIsKids(false);
      await refresh();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not create profile');
    }
  }

  async function remove(p) {
    if (!window.confirm(`Delete profile "${p.name}"?`)) return;
    await api.delete(`/profiles/${p._id}`);
    await refresh();
  }

  return (
    <div className="profiles">
      <h1>Who is watching?</h1>
      <div className="profile-grid">
        {profiles.map((p) => (
          <div key={p._id} className="profile">
            <button className="avatar" onClick={() => choose(p)}>{p.name[0].toUpperCase()}</button>
            <span>{p.name}{p.isKids ? ' (Kids)' : ''}</span>
            <button className="link" onClick={() => remove(p)}>Delete</button>
          </div>
        ))}
      </div>
      <form onSubmit={add} className="inline-form">
        <input placeholder="New profile name" value={name} onChange={(e) => setName(e.target.value)} maxLength={20} required />
        <label><input type="checkbox" checked={isKids} onChange={(e) => setIsKids(e.target.checked)} /> Kids</label>
        <button className="primary">Add profile</button>
      </form>
      {error && <p className="error">{error}</p>}
    </div>
  );
}