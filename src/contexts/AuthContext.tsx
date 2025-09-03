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

export interface Friend {
  id: number;
  name: string;
  avatar: string;
  dataAiHint: string;
}

export interface FriendRequest extends Friend {}

export interface Post {
    id: number;
    user: {
      uid: string;
      name: string;
      avatar: string;
    };
    image: string;
    dataAiHint: string;
    caption: string;
    likes: number;
    comments: number;
}

interface AuthContextType {
  user: UserProfile | null;
  loading: boolean;
  friends: Friend[];
  requests: FriendRequest[];
  posts: Post[];
  login: (email: string, pass: string) => Promise<void>;
  signup: (email: string, pass: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  updateUserProfile: (profileData: Partial<UserProfile>) => Promise<void>;
  acceptFriendRequest: (request: FriendRequest) => void;
  declineFriendRequest: (request: FriendRequest) => void;
  addPost: (postData: { caption: string; image: string; dataAiHint: string }) => void;
  updatePost: (postId: number, postData: Partial<Post>) => void;
  deleteAccount: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

// MOCK AUTH FUNCTIONS
// In a real app, these would interact with Firebase Auth and Firestore.
const MOCK_USER_ID = 'mock-user-123';

const getMockData = <T>(key: string, defaultValue: T): T => {
  if (typeof window === 'undefined') return defaultValue;
  const dataJson = sessionStorage.getItem(key);
  return dataJson ? JSON.parse(dataJson) : defaultValue;
};

const setMockData = <T>(key: string, data: T) => {
  if (typeof window === 'undefined') return;
  if (data) {
    sessionStorage.setItem(key, JSON.stringify(data));
  } else {
    sessionStorage.removeItem(key);
  }
};

const initialFriends: Friend[] = [
    { id: 1, name: 'Alice', avatar: 'https://picsum.photos/100/100?random=1', dataAiHint: 'woman portrait' },
    { id: 2, name: 'Bob', avatar: 'https://picsum.photos/100/100?random=2', dataAiHint: 'man portrait' },
];

const initialRequests: FriendRequest[] = [
    { id: 3, name: 'Charlie', avatar: 'https://picsum.photos/100/100?random=3', dataAiHint: 'person smiling' },
    { id: 4, name: 'Diana', avatar: 'https://picsum.photos/100/100?random=4', dataAiHint: 'woman happy' },
];

const initialPosts: Post[] = [
  {
    id: 1,
    user: {
      uid: 'other-user-1',
      name: 'Alice',
      avatar: 'https://picsum.photos/100/100?random=1',
    },
    image: 'https://picsum.photos/600/600?random=15',
    dataAiHint: 'woman smiling',
    caption: 'Beautiful day at the beach! ☀️',
    likes: 124,
    comments: 12,
  },
  {
    id: 2,
    user: {
       uid: 'other-user-2',
      name: 'Bob',
      avatar: 'https://picsum.photos/100/100?random=2',
    },
    image: 'https://picsum.photos/600/600?random=16',
    dataAiHint: 'mountain landscape',
    caption: 'Exploring the mountains. The view is breathtaking!',
    likes: 256,
    comments: 34,
  },
];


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
  setMockData('mockUser', user);
  // Also set initial data on login if not present
  if (!sessionStorage.getItem('mockFriends')) setMockData('mockFriends', initialFriends);
  if (!sessionStorage.getItem('mockRequests')) setMockData('mockRequests', initialRequests);
  if (!sessionStorage.getItem('mockPosts')) setMockData('mockPosts', initialPosts);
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
  setMockData('mockUser', user);
  setMockData('mockFriends', []);
  setMockData('mockRequests', []);
  setMockData('mockPosts', []);
  return user;
};

const mockSignInWithGoogle = async (): Promise<UserProfile> => {
  console.log('Mock Google Sign In');
  await new Promise(res => setTimeout(res, 500));
  const user: UserProfile = {
    uid: MOCK_USER_ID,
    email: 'google.user@example.com',
    username: 'GoogleUser',
    status: 'Ready to chat!',
    profile_pic: 'https://picsum.photos/100/100?random=99',
  };
  setMockData('mockUser', user);
  if (!sessionStorage.getItem('mockFriends')) setMockData('mockFriends', initialFriends);
  if (!sessionStorage.getItem('mockRequests')) setMockData('mockRequests', initialRequests);
  if (!sessionStorage.getItem('mockPosts')) setMockData('mockPosts', initialPosts);
  return user;
};


const mockLogout = async () => {
  console.log('Mock logout');
  await new Promise(res => setTimeout(res, 300));
  sessionStorage.removeItem('mockUser');
  sessionStorage.removeItem('mockFriends');
  sessionStorage.removeItem('mockRequests');
  sessionStorage.removeItem('mockPosts');
};

const mockDeleteAccount = async () => {
    console.log('Mock account deletion');
    await new Promise(res => setTimeout(res, 500));
    // In a real app, you'd also delete from the backend.
    mockLogout(); 
};

const mockUpdateProfile = async (data: Partial<UserProfile>) => {
  console.log('Mock profile update with:', data);
  await new Promise(res => setTimeout(res, 500));
  const currentUser = getMockData<UserProfile | null>('mockUser', null);
  if (currentUser) {
    const updatedUser = { ...currentUser, ...data };
    setMockData('mockUser', updatedUser);
  }
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [friends, setFriends] = useState<Friend[]>([]);
  const [requests, setRequests] = useState<FriendRequest[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuthState = async () => {
      await new Promise(res => setTimeout(res, 500)); // Simulate latency
      setUser(getMockData<UserProfile | null>('mockUser', null));
      setFriends(getMockData<Friend[]>('mockFriends', initialFriends));
      setRequests(getMockData<FriendRequest[]>('mockRequests', initialRequests));
      setPosts(getMockData<Post[]>('mockPosts', initialPosts));
      setLoading(false);
    };

    checkAuthState();
  }, []);

  const login = async (email: string, pass: string) => {
    const loggedInUser = await mockLogin(email, pass);
    setUser(loggedInUser);
    setFriends(getMockData<Friend[]>('mockFriends', initialFriends));
    setRequests(getMockData<FriendRequest[]>('mockRequests', initialRequests));
    setPosts(getMockData<Post[]>('mockPosts', initialPosts));
  };

  const signup = async (email: string, pass: string) => {
    const signedUpUser = await mockSignup(email, pass);
    setUser(signedUpUser);
    setFriends([]);
    setRequests([]);
    setPosts([]);
  };

  const signInWithGoogle = async () => {
    const googleUser = await mockSignInWithGoogle();
    setUser(googleUser);
    setFriends(getMockData<Friend[]>('mockFriends', initialFriends));
    setRequests(getMockData<FriendRequest[]>('mockRequests', initialRequests));
    setPosts(getMockData<Post[]>('mockPosts', initialPosts));
  };

  const logout = async () => {
    await mockLogout();
    setUser(null);
    setFriends([]);
    setRequests([]);
    setPosts([]);
  };
  
  const deleteAccount = async () => {
      await mockDeleteAccount();
      setUser(null);
      setFriends([]);
      setRequests([]);
      setPosts([]);
  };
  
  const updateUserProfile = async (profileData: Partial<UserProfile>) => {
    await mockUpdateProfile(profileData);
    setUser(prevUser => prevUser ? {...prevUser, ...profileData} : null);
  };
  
  const addPost = (postData: { caption: string; image: string; dataAiHint: string }) => {
    if (!user) return;
    const newPost: Post = {
        id: Date.now(),
        user: {
            uid: user.uid,
            name: user.username || 'User',
            avatar: user.profile_pic || '',
        },
        likes: 0,
        comments: 0,
        ...postData,
    };
    const newPosts = [newPost, ...posts];
    setPosts(newPosts);
    setMockData('mockPosts', newPosts);
  };
  
  const updatePost = (postId: number, postData: Partial<Post>) => {
      const newPosts = posts.map(p => p.id === postId ? { ...p, ...postData } : p);
      setPosts(newPosts);
      setMockData('mockPosts', newPosts);
  }

  const acceptFriendRequest = (request: FriendRequest) => {
    const newRequests = requests.filter(r => r.id !== request.id);
    const newFriends = [...friends, { id: request.id, name: request.name, avatar: request.avatar, dataAiHint: request.dataAiHint }];
    setRequests(newRequests);
    setFriends(newFriends);
    setMockData('mockRequests', newRequests);
    setMockData('mockFriends', newFriends);
  };

  const declineFriendRequest = (request: FriendRequest) => {
    const newRequests = requests.filter(r => r.id !== request.id);
    setRequests(newRequests);
    setMockData('mockRequests', newRequests);
  };

  const value = {
    user,
    loading,
    friends,
    requests,
    posts,
    login,
    signup,
    signInWithGoogle,
    logout,
    updateUserProfile,
    acceptFriendRequest,
    declineFriendRequest,
    addPost,
    updatePost,
    deleteAccount,
  };

  return <AuthContext.Provider value={value}>{!loading && children}</AuthContext.Provider>;
};
