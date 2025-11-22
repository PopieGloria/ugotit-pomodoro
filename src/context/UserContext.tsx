import React, { createContext, useState, useEffect } from 'react';
import { getOrCreateUser } from '../lib/users';
import type { User } from '../types';

export interface UserContextType {
  user: User | null;
  loading: boolean;
  setUser: (user: User | null) => void;
}

export const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUserId = localStorage.getItem('userId');
    const storedUserName = localStorage.getItem('userName');
    const storedUserEmail = localStorage.getItem('userEmail');

    if (storedUserId && storedUserName && storedUserEmail) {
      getOrCreateUser(storedUserId, storedUserName, storedUserEmail)
        .then((userData) => {
          setUser(userData);
          setLoading(false);
        })
        .catch((error) => {
          console.error('Error loading user:', error);
          setLoading(false);
        });
    } else {
      setLoading(false);
    }
  }, []);

  const handleSetUser = (newUser: User | null) => {
    setUser(newUser);
    if (newUser) {
      localStorage.setItem('userId', newUser.id);
      localStorage.setItem('userName', newUser.name);
      localStorage.setItem('userEmail', newUser.email);
    } else {
      localStorage.removeItem('userId');
      localStorage.removeItem('userName');
      localStorage.removeItem('userEmail');
    }
  };

  return (
    <UserContext.Provider value={{ user, loading, setUser: handleSetUser }}>
      {children}
    </UserContext.Provider>
  );
}
