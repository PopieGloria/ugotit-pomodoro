import { useEffect, useState, type ReactNode } from 'react';
import type { User } from 'firebase/auth';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { AuthContext, type AuthContextValue } from '../contexts/AuthContext';
import type { UserProfile } from '../types/user';

interface AuthProviderProps {
  children: ReactNode;
}

const createDefaultProfile = (user: User, displayName?: string): UserProfile => ({
  uid: user.uid,
  email: user.email ?? '',
  displayName: displayName?.trim() || undefined,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  settings: {
    theme: 'light',
    notifications: true,
  },
  tree: {
    id: 'default-tree',
    title: displayName ? `${displayName.split(' ')[0]}'s First Tree` : 'My First Tree',
    nodes: [
      {
        id: 'root-node',
        label: 'Getting Started',
        children: [],
      },
    ],
  },
});

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);

      if (firebaseUser) {
        const userDocRef = doc(db, 'users', firebaseUser.uid);
        const userDoc = await getDoc(userDocRef);

        if (userDoc.exists()) {
          setUserProfile(userDoc.data() as UserProfile);
        } else {
          // Ensure a profile document exists in case signup was interrupted
          const profile = createDefaultProfile(firebaseUser);
          await setDoc(userDocRef, profile);
          setUserProfile(profile);
        }
      } else {
        setUserProfile(null);
      }

      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const signup = async (email: string, password: string, displayName?: string) => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const newUser = userCredential.user;
    const profile = createDefaultProfile(newUser, displayName);

    await setDoc(doc(db, 'users', newUser.uid), profile);
    setUserProfile(profile);
  };

  const login = async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email, password);
  };

  const logout = async () => {
    await firebaseSignOut(auth);
    setUserProfile(null);
  };

  const value: AuthContextValue = {
    user,
    userProfile,
    loading,
    signup,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
