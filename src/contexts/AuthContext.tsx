'use client';

import React, { createContext, useState, useEffect, ReactNode } from 'react';
import { 
  getAuth, 
  onAuthStateChanged, 
  User as FirebaseUser, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  GoogleAuthProvider, 
  signInWithPopup,
  deleteUser
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';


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

// MOCK DATA (to be replaced with Firestore interactions)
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


export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [friends, setFriends] = useState<Friend[]>([]);
  const [requests, setRequests] = useState<FriendRequest[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        // User is signed in, see if we have their profile in Firestore
        const userRef = doc(db, "users", firebaseUser.uid);
        const docSnap = await getDoc(userRef);
        if (docSnap.exists()) {
          setUser({ uid: firebaseUser.uid, ...docSnap.data() } as UserProfile);
        } else {
          // New user, create a basic profile
          const newUserProfile: UserProfile = {
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            username: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'New User',
            profile_pic: firebaseUser.photoURL || `https://picsum.photos/100/100?random=${Math.floor(Math.random() * 100)}`,
            status: 'Welcome to ChirpChat!'
          };
          await setDoc(userRef, newUserProfile);
          setUser(newUserProfile);
        }
        // Load mock data for now
        setFriends(getMockData<Friend[]>('mockFriends', initialFriends));
        setRequests(getMockData<FriendRequest[]>('mockRequests', initialRequests));
        setPosts(getMockData<Post[]>('mockPosts', initialPosts));
      } else {
        // User is signed out
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const login = async (email: string, pass: string) => {
    await signInWithEmailAndPassword(auth, email, pass);
  };

  const signup = async (email: string, pass: string) => {
    await createUserWithEmailAndPassword(auth, email, pass);
  };

  const signInWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    await signInWithPopup(auth, provider);
  };

  const logout = async () => {
    await signOut(auth);
  };
  
  const deleteAccount = async () => {
    const currentUser = auth.currentUser;
    if (currentUser) {
        await deleteUser(currentUser);
    }
  };
  
  const updateUserProfile = async (profileData: Partial<UserProfile>) => {
    if (!user) throw new Error("User not authenticated");
    const userRef = doc(db, "users", user.uid);
    await setDoc(userRef, profileData, { merge: true });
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
