
'use client';

import React, { createContext, useState, useEffect, ReactNode } from 'react';
import { 
  onAuthStateChanged, 
  User as FirebaseUser, 
  signOut,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  ConfirmationResult,
  deleteUser,
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';


// Our custom user profile stored in Firestore
export interface UserProfile {
  uid: string;
  phoneNumber: string | null;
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

export interface Message {
  id: number;
  sender: string;
  content: string;
  timestamp: string;
  self: boolean;
  read: boolean;
}

export interface Chat {
  id: string;
  messages: Message[];
}


interface AuthContextType {
  user: UserProfile | null;
  loading: boolean;
  friends: Friend[];
  requests: FriendRequest[];
  posts: Post[];
  chats: Record<string, Chat>;
  sendOtp: (phoneNumber: string) => Promise<void>;
  confirmOtp: (otp: string) => Promise<void>;
  logout: () => Promise<void>;
  updateUserProfile: (profileData: Partial<UserProfile>) => Promise<void>;
  acceptFriendRequest: (request: FriendRequest) => void;
  declineFriendRequest: (request: FriendRequest) => void;
  addPost: (postData: { caption: string; image: string; dataAiHint: string }) => void;
  updatePost: (postId: number, postData: Partial<Post>) => void;
  deleteAccount: () => Promise<void>;
  addMessage: (chatId: string, content: string) => void;
  markChatAsRead: (chatId: string) => void;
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

const initialChats: Record<string, Chat> = {
  '1': {
    id: '1',
    messages: [
      { id: 1, sender: 'Alice', content: 'Hey, how are you?', timestamp: '10:30 AM', self: false, read: true },
      { id: 2, sender: 'Self', content: 'I am good, thanks for asking! How about you?', timestamp: '10:31 AM', self: true, read: true },
      { id: 3, sender: 'Alice', content: 'Doing great! Just working on the new project.', timestamp: '10:32 AM', self: false, read: true },
      { id: 4, sender: 'Self', content: 'That sounds exciting! I saw the designs, they look amazing.', timestamp: '10:33 AM', self: true, read: true },
      { id: 5, sender: 'Alice', content: 'Thanks! I am glad you like them.', timestamp: '10:34 AM', self: false, read: false },
      { id: 6, sender: 'Alice', content: 'See you tomorrow!', timestamp: '10:42 AM', self: false, read: false },
    ]
  },
  '2': {
      id: '2',
      messages: [
        { id: 1, sender: 'Bob', content: 'Hey, did you get the files?', timestamp: '9:25 AM', self: false, read: true },
        { id: 2, sender: 'Self', content: 'Yes, I got them. Thanks!', timestamp: '9:26 AM', self: true, read: true },
        { id: 3, sender: 'Bob', content: 'Sounds good!', timestamp: '9:30 AM', self: false, read: true },
      ]
  },
  '3': {
      id: '3',
      messages: [
        { id: 1, sender: 'Charlie', content: 'Lunch today?', timestamp: 'Yesterday', self: false, read: false },
        { id: 2, sender: 'Self', content: 'Can\'t today, sorry! Raincheck?', timestamp: 'Yesterday', self: true, read: true },
        { id: 3, sender: 'Charlie', content: 'Okay, thanks for the update.', timestamp: 'Yesterday', self: false, read: false },
      ]
  },
  '4': {
      id: '4',
      messages: [
        { id: 1, sender: 'Self', content: 'Here is that photo you asked for.', timestamp: 'Yesterday', self: true, read: false },
      ]
  }
};

declare global {
    interface Window {
        recaptchaVerifier?: RecaptchaVerifier;
        confirmationResult?: ConfirmationResult;
    }
}

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [friends, setFriends] = useState<Friend[]>([]);
  const [requests, setRequests] = useState<FriendRequest[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [chats, setChats] = useState<Record<string, Chat>>({});
  const [loading, setLoading] = useState(true);

  const setupRecaptcha = () => {
    if (!window.recaptchaVerifier) {
      window.recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
        'size': 'invisible',
        'callback': (response: any) => {
          // reCAPTCHA solved, allow signInWithPhoneNumber.
        },
        'expired-callback': () => {
          // Response expired. Ask user to solve reCAPTCHA again.
        }
      });
    }
    return window.recaptchaVerifier;
  };

  const handleUserProfile = async (firebaseUser: FirebaseUser) => {
    if (!firebaseUser) {
      setUser(null);
      return;
    }
    const userRef = doc(db, "users", firebaseUser.uid);
    const docSnap = await getDoc(userRef);
    let userProfile: UserProfile;

    if (docSnap.exists()) {
      userProfile = { uid: firebaseUser.uid, ...docSnap.data() } as UserProfile;
    } else {
      // Create profile if it doesn't exist (new user)
      userProfile = {
        uid: firebaseUser.uid,
        phoneNumber: firebaseUser.phoneNumber,
        username: `user_${firebaseUser.uid.substring(0, 6)}`,
        profile_pic: `https://picsum.photos/100/100?random=${Math.floor(Math.random() * 100)}`,
        status: 'Welcome to ChirpChat!'
      };
      await setDoc(userRef, userProfile, { merge: true });
    }

    setUser(userProfile);

    // Load mock data
    setFriends(getMockData<Friend[]>('mockFriends', initialFriends));
    setRequests(getMockData<FriendRequest[]>('mockRequests', initialRequests));
    setPosts(getMockData<Post[]>('mockPosts', initialPosts));
    setChats(getMockData<Record<string, Chat>>('mockChats', initialChats));
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        setLoading(true);
        await handleUserProfile(firebaseUser);
        setLoading(false);
      } else {
        setUser(null);
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);


  const sendOtp = async (phoneNumber: string) => {
    const recaptchaVerifier = setupRecaptcha();
    const confirmationResult = await signInWithPhoneNumber(auth, phoneNumber, recaptchaVerifier);
    window.confirmationResult = confirmationResult;
  };

  const confirmOtp = async (otp: string) => {
    if (window.confirmationResult) {
      await window.confirmationResult.confirm(otp);
      // onAuthStateChanged will handle the rest
    } else {
      throw new Error("No OTP confirmation result found. Please send the OTP first.");
    }
  };

  const logout = async () => {
    await signOut(auth);
  };
  
  const deleteAccount = async () => {
    const currentUser = auth.currentUser;
    if (currentUser) {
        try {
            await deleteUser(currentUser);
        } catch (error) {
            console.error("Error deleting user:", error);
            throw error;
        }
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

  const addMessage = (chatId: string, content: string) => {
    const newMsg: Message = {
      id: Date.now(),
      sender: 'Self',
      content: content.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      self: true,
      read: false, // Sent messages are initially unread by the other party
    };

    const newChats = { ...chats };
    if (!newChats[chatId]) {
      newChats[chatId] = { id: chatId, messages: [] };
    }
    newChats[chatId].messages.push(newMsg);

    setChats(newChats);
    setMockData('mockChats', newChats);
  };
  
  const markChatAsRead = (chatId: string) => {
    const newChats = { ...chats };
    if (newChats[chatId]) {
      newChats[chatId].messages = newChats[chatId].messages.map(msg => 
        !msg.self ? { ...msg, read: true } : msg
      );
      setChats(newChats);
      setMockData('mockChats', newChats);

      // Also mark the other person's sent messages as read by us
      // This is a mock for showing double ticks
      setTimeout(() => {
        const finalChats = { ...newChats };
        if (finalChats[chatId]) {
            finalChats[chatId].messages = finalChats[chatId].messages.map(msg =>
               msg.self ? { ...msg, read: true } : msg
            );
            setChats(finalChats);
            setMockData('mockChats', finalChats);
        }
      }, 1000); // Simulate delay
    }
  };


  const value = {
    user,
    loading,
    friends,
    requests,
    posts,
    chats,
    sendOtp,
    confirmOtp,
    logout,
    updateUserProfile,
    acceptFriendRequest,
    declineFriendRequest,
    addPost,
    updatePost,
    deleteAccount,
    addMessage,
    markChatAsRead,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
