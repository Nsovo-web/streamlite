import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api from '../api/client';
import { useAuth } from './AuthContext';

const ProfileContext = createContext(null);
export const useProfile = () => useContext(ProfileContext);

export function ProfileProvider({ children }) {
  const { user } = useAuth();
  const [profiles, setProfiles] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loaded, setLoaded] = useState(false);

  const refresh = useCallback(async () => {
    const { data } = await api.get('/profiles');
    setProfiles(data);
    const savedId = localStorage.getItem('profileId');
    setProfile(data.find((p) => p._id === savedId) || null);
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (user) {
      refresh();
    } else {
      setProfiles([]);
      setProfile(null);
      setLoaded(false);
    }
  }, [user, refresh]);

  const select = (p) => {
    localStorage.setItem('profileId', p._id);
    setProfile(p);
  };

  return (
    <ProfileContext.Provider value={{ profiles, profile, loaded, refresh, select }}>
      {children}
    </ProfileContext.Provider>
  );
}