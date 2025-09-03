'use client';

import React, { createContext, useState, useEffect, ReactNode } from 'react';

// This is a placeholder for a real Firebase User object.
// In a real app, you would import this from the `firebase/auth` package.
interface FirebaseUser {
  uid: string;
  email: string | null;
}

// Our custom user profile stored in Firestore
export interface UserProfile {
  uid: string;
  email: string | null;
  username?: string;
  profile_pic?: string;
  status?: string;
}

interface AuthContextType {
  user: UserProfile | null;
  loading: boolean;
  login: (email: string, pass: string) => Promise<void>;
  signup: (email: string, pass: string) => Promise<void>;
  logout: () => Promise<void>;
  updateUserProfile: (profileData: Partial<UserProfile>) => Promise<void>;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

// MOCK AUTH FUNCTIONS
// In a real app, these would interact with Firebase Auth and Firestore.
const MOCK_USER_ID = 'mock-user-123';

const getMockUser = (): UserProfile | null => {
  if (typeof window === 'undefined') return null;
  const userJson = sessionStorage.getItem('mockUser');
  return userJson ? JSON.parse(userJson) : null;
};

const setMockUser = (user: UserProfile | null) => {
  if (typeof window === 'undefined') return;
  if (user) {
    sessionStorage.setItem('mockUser', JSON.stringify(user));
  } else {
    sessionStorage.removeItem('mockUser');
  }
};


const mockLogin = async (email: string, pass: string): Promise<UserProfile> => {
  console.log('Mock login for:', email);
  await new Promise(res => setTimeout(res, 500));
  if (pass === 'error') throw new Error('Invalid password');
  const user: UserProfile = {
    uid: MOCK_USER_ID,
    email,
    username: 'DemoUser',
    status: 'Ready to chat!',
    profile_pic: 'https://picsum.photos/100/100?random=0',
  };
  setMockUser(user);
  return user;
};

const mockSignup = async (email: string, pass: string): Promise<UserProfile> => {
  console.log('Mock signup for:', email);
  await new Promise(res => setTimeout(res, 500));
  if (pass.length < 6) throw new Error('Password too short');
  const user: UserProfile = {
    uid: MOCK_USER_ID,
    email,
  };
  setMockUser(user);
  return user;
};

const mockLogout = async () => {
  console.log('Mock logout');
  await new Promise(res => setTimeout(res, 300));
  setMockUser(null);
};

const mockUpdateProfile = async (data: Partial<UserProfile>) => {
  console.log('Mock profile update with:', data);
  await new Promise(res => setTimeout(res, 500));
  const currentUser = getMockUser();
  if (currentUser) {
    const updatedUser = { ...currentUser, ...data };
    setMockUser(updatedUser);
  }
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate checking auth state on mount
    const checkAuthState = async () => {
      await new Promise(res => setTimeout(res, 500)); // Simulate latency
      setUser(getMockUser());
      setLoading(false);
    };

    checkAuthState();
  }, []);

  const login = async (email: string, pass: string) => {
    const loggedInUser = await mockLogin(email, pass);
    setUser(loggedInUser);
  };

  const signup = async (email: string, pass: string) => {
    const signedUpUser = await mockSignup(email, pass);
    setUser(signedUpUser);
  };

  const logout = async () => {
    await mockLogout();
    setUser(null);
  };
  
  const updateUserProfile = async (profileData: Partial<UserProfile>) => {
    await mockUpdateProfile(profileData);
    setUser(prevUser => prevUser ? {...prevUser, ...profileData} : null);
  };

  const value = {
    user,
    loading,
    login,
    signup,
    logout,
    updateUserProfile
  };

  return <AuthContext.Provider value={value}>{!loading && children}</AuthContext.Provider>;
};
