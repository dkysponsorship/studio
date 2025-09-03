
'use client';

import React, { createContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { 
  onAuthStateChanged, 
  User as FirebaseUser, 
  signOut,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  deleteUser,
} from 'firebase/auth';
import { doc, getDoc, setDoc, collection, query, where, getDocs, writeBatch, serverTimestamp, onSnapshot, orderBy, limit, addDoc, arrayUnion, arrayRemove, updateDoc, deleteDoc } from 'firebase/firestore';
import { auth, db, getStorageInstance } from '@/lib/firebase';
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";


// Our custom user profile stored in Firestore
export interface UserProfile {
  uid: string;
  email: string | null;
  username?: string;
  profile_pic?: string;
  status?: string;
  friends?: string[]; // Array of friend UIDs for chatting
  followers?: string[];
  following?: string[];
}

export interface Friend {
  id: string; // UID
  name: string;
  avatar: string;
  dataAiHint: string;
}

export interface FriendRequest {
  id: string; // document ID
  from: string; // UID of sender
  name: string;
  avatar: string;
  dataAiHint: string;
}

export interface Post {
    id: string; // Document ID
    user: {
      uid: string;
      name:string;
      avatar: string;
    };
    image: string;
    dataAiHint: string;
    caption: string;
    likes: number;
    comments: number;
    createdAt: any;
}

export interface Message {
  id: string; // Document ID
  senderId: string;
  content: string;
  timestamp: any;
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
  login: (email: string, pass: string) => Promise<void>;
  signup: (email: string, pass: string) => Promise<void>;
  logout: () => Promise<void>;
  updateUserProfile: (profileData: Partial<UserProfile>) => Promise<void>;
  updateUserProfilePicture: (file: File) => Promise<string>;
  acceptFriendRequest: (request: FriendRequest) => Promise<void>;
  declineFriendRequest: (request: FriendRequest) => Promise<void>;
  addPost: (postData: { caption: string; image: string; dataAiHint: string }) => Promise<void>;
  updatePost: (postId: string, postData: Partial<Post>) => Promise<void>;
  deletePost: (postId: string) => Promise<void>;
  deleteAccount: () => Promise<void>;
  addMessage: (chatId: string, content: string) => Promise<void>;
  markChatAsRead: (chatId: string) => Promise<void>;
  sendFriendRequest: (userId: string) => Promise<void>;
  followUser: (targetUserId: string) => Promise<void>;
  unfollowUser: (targetUserId: string) => Promise<void>;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [friends, setFriends] = useState<Friend[]>([]);
  const [requests, setRequests] = useState<FriendRequest[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [chats, setChats] = useState<Record<string, Chat>>({});
  const [loading, setLoading] = useState(true);

  // Fetch user profile and create if it doesn't exist
  const handleUserProfile = async (firebaseUser: FirebaseUser): Promise<UserProfile> => {
    const userRef = doc(db, "users", firebaseUser.uid);
    const docSnap = await getDoc(userRef);
    let userProfile: UserProfile;

    if (docSnap.exists()) {
      userProfile = { uid: firebaseUser.uid, ...docSnap.data() } as UserProfile;
    } else {
      userProfile = {
        uid: firebaseUser.uid,
        email: firebaseUser.email,
        username: firebaseUser.email?.split('@')[0] || `user_${firebaseUser.uid.substring(0, 6)}`,
        profile_pic: `https://picsum.photos/100/100?random=${Math.floor(Math.random() * 100)}`,
        status: 'Welcome to ChirpChat!',
        friends: [],
        followers: [],
        following: [],
      };
      await setDoc(userRef, userProfile);
    }
    setUser(userProfile);
    return userProfile;
  };
  
  const fetchFriends = useCallback(async (userProfile: UserProfile) => {
    if (!userProfile.friends || userProfile.friends.length === 0) {
      setFriends([]);
      return;
    }
    const friendsQuery = query(collection(db, 'users'), where('uid', 'in', userProfile.friends));
    const friendsSnapshot = await getDocs(friendsQuery);
    const friendsList = friendsSnapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: data.uid,
        name: data.username || 'Unknown',
        avatar: data.profile_pic || '',
        dataAiHint: 'person portrait'
      }
    });
    setFriends(friendsList);
  }, []);
  
  const sendFriendRequest = async (userId: string) => {
    if (!user) throw new Error("Not authenticated");
    
    // Check if already friends
    if(user.friends?.includes(userId)) {
        throw new Error("You are already friends with this user.");
    }
    
    // Check if a request already exists from you
    const requestQuery = query(
        collection(db, 'friendRequests'),
        where('from', '==', user.uid),
        where('to', '==', userId)
    );
    const existingRequest = await getDocs(requestQuery);
    if (!existingRequest.empty) {
        throw new Error("Friend request already sent.");
    }
    
    // Check if a request already exists from them
    const incomingRequestQuery = query(
        collection(db, 'friendRequests'),
        where('from', '==', userId),
        where('to', '==', user.uid)
    );
    const existingIncomingRequest = await getDocs(incomingRequestQuery);
    if (!existingIncomingRequest.empty) {
        throw new Error("This user has already sent you a friend request.");
    }


    await addDoc(collection(db, 'friendRequests'), {
        from: user.uid,
        to: userId,
        status: 'pending',
        createdAt: serverTimestamp()
    });
  };

  useEffect(() => {
    let postsUnsubscribe: () => void;
    let requestsUnsubscribe: () => void;
    let chatsUnsubscribers: (() => void)[] = [];
    let userUnsubscribe: () => void;

    const setupSubscriptions = (currentUser: UserProfile) => {
      // Subscribe to user profile changes (for followers/following/profile pic)
      userUnsubscribe = onSnapshot(doc(db, "users", currentUser.uid), (doc) => {
        if (doc.exists()) {
          const updatedUserProfile = { uid: currentUser.uid, ...doc.data() } as UserProfile;
          setUser(updatedUserProfile);
          // Re-fetch friends if the friends list has changed
          if (JSON.stringify(user?.friends) !== JSON.stringify(updatedUserProfile.friends)) {
            fetchFriends(updatedUserProfile);
          }
        }
      });

      // Subscribe to posts
      const postsQuery = query(collection(db, 'posts'), orderBy('createdAt', 'desc'), limit(50));
      postsUnsubscribe = onSnapshot(postsQuery, async (snapshot) => {
        const postsData: Post[] = await Promise.all(snapshot.docs.map(async (docData) => {
            const post = docData.data();
            const userSnap = await getDoc(doc(db, 'users', post.userId));
            const userData = userSnap.data();
            return {
                id: docData.id,
                user: {
                    uid: post.userId,
                    name: userData?.username || 'Unknown',
                    avatar: userData?.profile_pic || ''
                },
                image: post.image,
                dataAiHint: post.dataAiHint,
                caption: post.caption,
                likes: post.likes || 0,
                comments: post.comments || 0,
                createdAt: post.createdAt,
            } as Post;
        }));
        setPosts(postsData);
      });

      // Subscribe to friend requests
      const requestsQuery = query(collection(db, 'friendRequests'), where('to', '==', currentUser.uid), where('status', '==', 'pending'));
      requestsUnsubscribe = onSnapshot(requestsQuery, async (snapshot) => {
        const requestsList = await Promise.all(snapshot.docs.map(async (docData) => {
          const request = docData.data();
          const fromUserSnap = await getDoc(doc(db, 'users', request.from));
          const fromUserData = fromUserSnap.data();
          return {
            id: docData.id,
            from: request.from,
            name: fromUserData?.username || 'Unknown',
            avatar: fromUserData?.profile_pic || '',
            dataAiHint: 'person portrait'
          } as FriendRequest;
        }));
        setRequests(requestsList);
      });

      // Subscribe to chats
      if (currentUser.friends) {
          chatsUnsubscribers.forEach(unsub => unsub()); // Clear old chat listeners
          chatsUnsubscribers = currentUser.friends.map(friendId => {
              const chatId = [currentUser.uid, friendId].sort().join('_');
              const messagesQuery = query(collection(db, 'chats', chatId, 'messages'), orderBy('timestamp', 'asc'));
              return onSnapshot(messagesQuery, (snapshot) => {
                  const messages = snapshot.docs.map(doc => ({
                      id: doc.id,
                      self: doc.data().senderId === currentUser.uid,
                      ...doc.data()
                  })) as Message[];
                  
                  setChats(prev => ({
                      ...prev,
                      [friendId]: { id: friendId, messages }
                  }));
              });
          });
      }
    };

    const unsubscribeAuth = onAuthStateChanged(auth, async (firebaseUser) => {
      setLoading(true);
      if (firebaseUser) {
        const userProfile = await handleUserProfile(firebaseUser);
        await fetchFriends(userProfile);
        setupSubscriptions(userProfile);
      } else {
        setUser(null);
        setFriends([]);
        setPosts([]);
        setRequests([]);
        setChats({});
        if (userUnsubscribe) userUnsubscribe();
        if (postsUnsubscribe) postsUnsubscribe();
        if (requestsUnsubscribe) requestsUnsubscribe();
        chatsUnsubscribers.forEach(unsub => unsub());
      }
      setLoading(false);
    });

    return () => {
      unsubscribeAuth();
      if (userUnsubscribe) userUnsubscribe();
      if (postsUnsubscribe) postsUnsubscribe();
      if (requestsUnsubscribe) requestsUnsubscribe();
      chatsUnsubscribers.forEach(unsub => unsub());
    };
  }, [fetchFriends, user?.friends]);

  const login = async (email: string, pass: string) => {
    await signInWithEmailAndPassword(auth, email, pass);
  };

  const signup = async (email: string, pass: string) => {
    await createUserWithEmailAndPassword(auth, email, pass);
  };

  const logout = async () => {
    await signOut(auth);
  };
  
  const deleteAccount = async () => {
    const currentUser = auth.currentUser;
    if (currentUser) {
        try {
            await deleteDoc(doc(db, "users", currentUser.uid));
            // Note: Also need to delete user's posts, comments, etc. This is a basic delete.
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
    await updateDoc(userRef, profileData);
  };

  const updateUserProfilePicture = async (file: File): Promise<string> => {
    if (!user) throw new Error("User not authenticated");
    const storage = getStorageInstance();
    const storageRef = ref(storage, `profile_pictures/${user.uid}`);
    
    // Upload file
    await uploadBytes(storageRef, file);
    
    // Get download URL
    const downloadURL = await getDownloadURL(storageRef);
    
    // Update user profile in Firestore
    const userRef = doc(db, "users", user.uid);
    await updateDoc(userRef, { profile_pic: downloadURL });

    setUser(prevUser => prevUser ? { ...prevUser, profile_pic: downloadURL } : null);

    return downloadURL;
  };
  
  const addPost = async (postData: { caption: string; image: string; dataAiHint: string }) => {
    if (!user) throw new Error("User not authenticated");
    await addDoc(collection(db, 'posts'), {
        userId: user.uid,
        caption: postData.caption,
        image: postData.image,
        dataAiHint: postData.dataAiHint,
        likes: 0,
        comments: 0,
        createdAt: serverTimestamp()
    });
  };
  
  const updatePost = async (postId: string, postData: Partial<Post>) => {
      const postRef = doc(db, 'posts', postId);
      await updateDoc(postRef, postData);
  };
  
  const deletePost = async (postId: string) => {
    if (!user) throw new Error("User not authenticated");
    const postRef = doc(db, 'posts', postId);
    const postSnap = await getDoc(postRef);
    if (!postSnap.exists() || postSnap.data().userId !== user.uid) {
        throw new Error("Post not found or you don't have permission to delete it.");
    }
    await deleteDoc(postRef);
  };

  const acceptFriendRequest = async (request: FriendRequest) => {
    if (!user) throw new Error("Not authenticated");
    const batch = writeBatch(db);

    const requestRef = doc(db, 'friendRequests', request.id);
    batch.delete(requestRef);

    const currentUserRef = doc(db, 'users', user.uid);
    batch.update(currentUserRef, {
        friends: arrayUnion(request.from)
    });
    
    const friendUserRef = doc(db, 'users', request.from);
    batch.update(friendUserRef, {
        friends: arrayUnion(user.uid)
    });

    await batch.commit();
    // The onSnapshot for the user document will trigger a friend list refresh.
  };

  const declineFriendRequest = async (request: FriendRequest) => {
    await deleteDoc(doc(db, 'friendRequests', request.id));
  };

  const addMessage = async (friendId: string, content: string) => {
    if (!user) throw new Error("Not authenticated");
    const chatId = [user.uid, friendId].sort().join('_');
    
    await addDoc(collection(db, 'chats', chatId, 'messages'), {
        senderId: user.uid,
        content: content.trim(),
        timestamp: serverTimestamp(),
        read: false
    });
  };
  
  const markChatAsRead = async (friendId: string) => {
    if (!user) throw new Error("Not authenticated");
    const chatId = [user.uid, friendId].sort().join('_');
    const messagesRef = collection(db, 'chats', chatId, 'messages');
    const q = query(messagesRef, where('senderId', '==', friendId), where('read', '==', false));
    
    const unreadSnapshot = await getDocs(q);
    if (unreadSnapshot.empty) return;

    const batch = writeBatch(db);
    unreadSnapshot.docs.forEach(doc => {
        batch.update(doc.ref, { read: true });
    });
    await batch.commit();
  };

  const followUser = async (targetUserId: string) => {
    if (!user || user.uid === targetUserId) return;
    const batch = writeBatch(db);
    const currentUserRef = doc(db, "users", user.uid);
    const targetUserRef = doc(db, "users", targetUserId);

    batch.update(currentUserRef, { following: arrayUnion(targetUserId) });
    batch.update(targetUserRef, { followers: arrayUnion(user.uid) });

    await batch.commit();
  };

  const unfollowUser = async (targetUserId: string) => {
    if (!user) return;
    const batch = writeBatch(db);
    const currentUserRef = doc(db, "users", user.uid);
    const targetUserRef = doc(db, "users", targetUserId);

    batch.update(currentUserRef, { following: arrayRemove(targetUserId) });
    batch.update(targetUserRef, { followers: arrayRemove(user.uid) });

    await batch.commit();
  };

  const value = {
    user,
    loading,
    friends,
    requests,
    posts,
    chats,
    login,
    signup,
    logout,
    updateUserProfile,
    updateUserProfilePicture,
    acceptFriendRequest,
    declineFriendRequest,
    addPost,
    updatePost,
    deletePost,
    deleteAccount,
    addMessage,
    markChatAsRead,
    sendFriendRequest,
    followUser,
    unfollowUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
