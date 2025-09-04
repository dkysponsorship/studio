
'use client';

import React, { createContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { 
  onAuthStateChanged, 
  User as FirebaseUser, 
  signOut,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  deleteUser,
  reauthenticateWithCredential,
  EmailAuthProvider,
  updatePassword
} from 'firebase/auth';
import { doc, getDoc, setDoc, collection, query, where, getDocs, writeBatch, serverTimestamp, onSnapshot, orderBy, limit, addDoc, arrayUnion, arrayRemove, updateDoc, deleteDoc } from 'firebase/firestore';
import { ref, set, serverTimestamp as rtdbServerTimestamp, onDisconnect, goOffline, goOnline, onValue } from 'firebase/database';
import { auth, db, rtdb } from '@/lib/firebase';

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
  groups?: string[]; // Array of group IDs
  online?: boolean;
  last_seen?: any;
}

export interface Friend {
  id: string; // UID
  name: string;
  avatar: string;
  dataAiHint: string;
  online?: boolean;
  last_seen?: any;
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
    image: string; // This will now be a URL from Firebase Storage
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

export interface Group {
    id: string;
    name: string;
    photo: string;
    dataAiHint: string;
    members: string[]; // array of UIDs
    messages: Message[];
    lastMessage?: Message;
}

interface AuthContextType {
  user: UserProfile | null;
  loading: boolean;
  friends: Friend[];
  requests: FriendRequest[];
  posts: Post[];
  chats: Record<string, Chat>;
  groups: Group[];
  login: (email: string, pass: string) => Promise<void>;
  signup: (email: string, pass: string) => Promise<void>;
  logout: () => Promise<void>;
  updateUserProfile: (profileData: Partial<UserProfile>) => Promise<void>;
  acceptFriendRequest: (request: FriendRequest) => Promise<void>;
  declineFriendRequest: (request: FriendRequest) => Promise<void>;
  updatePost: (postId: string, postData: Partial<Post>) => Promise<void>;
  deletePost: (postId: string) => Promise<void>;
  deleteAccount: () => Promise<void>;
  addMessage: (chatId: string, content: string) => Promise<void>;
  markChatAsRead: (chatId: string) => Promise<void>;
  sendFriendRequest: (userId: string) => Promise<void>;
  followUser: (targetUserId: string) => Promise<void>;
  unfollowUser: (targetUserId: string) => Promise<void>;
  createGroup: (name: string, memberIds: string[]) => Promise<void>;
  addGroupMessage: (groupId: string, content: string) => Promise<void>;
  markGroupChatAsRead: (groupId: string) => Promise<void>;
  addMembersToGroup: (groupId: string, memberIds: string[]) => Promise<void>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [friends, setFriends] = useState<Friend[]>([]);
  const [requests, setRequests] = useState<FriendRequest[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [chats, setChats] = useState<Record<string, Chat>>({});
  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(true);

  // Effect for handling auth state changes and presence
  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        const userRef = doc(db, "users", firebaseUser.uid);
        const presenceRef = ref(rtdb, `/status/${firebaseUser.uid}`);
        
        const unsubscribeUser = onSnapshot(userRef, (docSnap) => {
          if (docSnap.exists()) {
            const userData = docSnap.data();
            const currentUser = { uid: firebaseUser.uid, ...userData } as UserProfile;
            setUser(currentUser);
            
            // Set up presence management after user profile is loaded
            goOnline(rtdb);
            set(presenceRef, { online: true, last_seen: rtdbServerTimestamp() });
            updateDoc(userRef, { online: true });

            onDisconnect(presenceRef).set({ online: false, last_seen: rtdbServerTimestamp() }).then(() => {
                // The onDisconnect is set up. Now, also ensure Firestore is updated when RTDB is updated.
            });
            
          } else {
             const newUserProfile: UserProfile = {
                uid: firebaseUser.uid,
                email: firebaseUser.email,
                username: firebaseUser.email?.split('@')[0] || `user_${firebaseUser.uid.substring(0, 6)}`,
                profile_pic: `https://picsum.photos/100/100?random=${Math.floor(Math.random() * 100)}`,
                friends: [],
                followers: [],
                following: [],
                groups: [],
                online: true,
              };
              setDoc(userRef, newUserProfile).then(() => setUser(newUserProfile));
          }
           setLoading(false);
        });

        return () => {
            unsubscribeUser();
        }
      } else {
        setUser(null);
        setFriends([]);
        setPosts([]);
        setRequests([]);
        setChats({});
        setGroups([]);
        setLoading(false);
        goOffline(rtdb);
      }
    });

    return () => unsubscribeAuth();
  }, []);
  
  // Effect for user-dependent data subscriptions (posts, requests, chats, friends, groups)
  useEffect(() => {
    if (!user?.uid) {
      setPosts([]);
      setRequests([]);
      setChats({});
      setFriends([]);
      setGroups([]);
      return;
    }

    // --- Friends Subscription ---
    const allFriendIds = Array.from(new Set([...(user.friends || []), ...(user.following || [])]));
    let friendUnsubscribers: (() => void)[] = [];
    if (allFriendIds.length > 0) {
        const chunkedFriendIds = [];
        for (let i = 0; i < allFriendIds.length; i += 30) {
            chunkedFriendIds.push(allFriendIds.slice(i, i + 30));
        }

        chunkedFriendIds.forEach(chunk => {
            const friendsQuery = query(collection(db, 'users'), where('__name__', 'in', chunk));
            const unsubscribe = onSnapshot(friendsQuery, (snapshot) => {
                const friendsList: Friend[] = snapshot.docs.map(doc => {
                    const data = doc.data();
                    return {
                        id: doc.id,
                        name: data.username || 'Unknown',
                        avatar: data.profile_pic || '',
                        dataAiHint: 'person portrait',
                        online: data.online,
                        last_seen: data.last_seen,
                    };
                });

                setFriends(prev => {
                    const friendMap = new Map(prev.map(f => [f.id, f]));
                    friendsList.forEach(f => friendMap.set(f.id, f));
                    return Array.from(friendMap.values());
                });
            });
            friendUnsubscribers.push(unsubscribe);
        });
    } else {
      setFriends([]);
    }

    // Listen to friend statuses in RTDB and update Firestore
    allFriendIds.forEach(friendId => {
        const presenceRef = ref(rtdb, `/status/${friendId}`);
        const unsubscribe = onValue(presenceRef, (snap) => {
            const status = snap.val();
            if (status) {
                const friendRef = doc(db, 'users', friendId);
                // Convert RTDB timestamp to Firestore timestamp if needed
                const firestoreLastSeen = status.last_seen ? new Date(status.last_seen) : null;
                updateDoc(friendRef, {
                    online: status.online,
                    last_seen: status.online ? serverTimestamp() : firestoreLastSeen,
                });
            }
        });
        friendUnsubscribers.push(unsubscribe);
    });


    // --- Posts Subscription ---
    const postsQuery = query(collection(db, 'posts'), orderBy('createdAt', 'desc'), limit(50));
    const postsUnsubscribe = onSnapshot(postsQuery, async (snapshot) => {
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

    // --- Friend Requests Subscription ---
    const requestsQuery = query(collection(db, 'friendRequests'), where('to', '==', user.uid), where('status', '==', 'pending'));
    const requestsUnsubscribe = onSnapshot(requestsQuery, async (snapshot) => {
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

    // --- Chat Subscriptions ---
    const friendIds = user.friends || [];
    const chatUnsubscribers = friendIds.map(friendId => {
        const chatId = [user.uid, friendId].sort().join('_');
        const messagesQuery = query(collection(db, 'chats', chatId, 'messages'), orderBy('timestamp', 'asc'));
        
        return onSnapshot(messagesQuery, (snapshot) => {
            const messages = snapshot.docs.map(doc => ({
                id: doc.id,
                self: doc.data().senderId === user.uid,
                ...doc.data()
            })) as Message[];
            
            setChats(prev => ({
                ...prev,
                [friendId]: { id: friendId, messages }
            }));
        });
    });

    // --- Group Subscriptions ---
    let groupsUnsubscribe = () => {};
    if (user.groups && user.groups.length > 0) {
        const groupsQuery = query(collection(db, 'groups'), where('__name__', 'in', user.groups));
        groupsUnsubscribe = onSnapshot(groupsQuery, (snapshot) => {
            const groupList: Group[] = snapshot.docs.map(docData => ({
                id: docData.id,
                messages: [], // Initially empty, will be filled by message listeners
                ...docData.data()
            } as Group));
            setGroups(groupList);
        });
    } else {
        setGroups([]);
    }
    
    // --- Group Message Subscriptions ---
    const groupMessageUnsubscribers = (user.groups || []).map(groupId => {
        const messagesQuery = query(collection(db, 'groups', groupId, 'messages'), orderBy('timestamp', 'asc'));
        return onSnapshot(messagesQuery, (snapshot) => {
            const messages = snapshot.docs.map(doc => ({
                id: doc.id,
                self: doc.data().senderId === user.uid,
                ...doc.data()
            })) as Message[];

            setGroups(prevGroups => prevGroups.map(g => g.id === groupId ? { ...g, messages } : g));
        });
    });


    return () => {
      postsUnsubscribe();
      requestsUnsubscribe();
      groupsUnsubscribe();
      friendUnsubscribers.forEach(unsub => unsub());
      chatUnsubscribers.forEach(unsub => unsub());
      groupMessageUnsubscribers.forEach(unsub => unsub());
    };
  }, [user?.uid, user?.friends, user?.following, user?.groups]);


  const login = async (email: string, pass: string) => {
    await signInWithEmailAndPassword(auth, email, pass);
  };

  const signup = async (email: string, pass: string) => {
    await createUserWithEmailAndPassword(auth, email, pass);
  };

  const logout = async () => {
    if(user) {
        const userRef = doc(db, 'users', user.uid);
        const presenceRef = ref(rtdb, `/status/${user.uid}`);
        // Set offline in both DBs on explicit logout
        await set(presenceRef, { online: false, last_seen: rtdbServerTimestamp() });
        await updateDoc(userRef, { online: false, last_seen: serverTimestamp() });
    }
    await signOut(auth);
  };
  
  const deleteAccount = async () => {
    const currentUser = auth.currentUser;
    if (currentUser) {
        try {
            await deleteDoc(doc(db, "users", currentUser.uid));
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
  };
  
  const sendFriendRequest = async (userId: string) => {
    if (!user) throw new Error("Not authenticated");
    
    if(user.friends?.includes(userId)) {
        throw new Error("You are already friends with this user.");
    }
    
    const requestQuery = query(
        collection(db, 'friendRequests'),
        where('from', '==', user.uid),
        where('to', '==', userId)
    );
    const existingRequest = await getDocs(requestQuery);
    if (!existingRequest.empty) {
        throw new Error("Friend request already sent.");
    }
    
    const incomingRequestQuery = query(
        collection(db, 'friendRequests'),
        where('from', '==', userId),
        where('to', '==', user.uid)
    );
    const existingIncomingRequest = await getDocs(incomingIncomingRequestQuery);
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

  const createGroup = async (name: string, memberIds: string[]) => {
    if (!user) throw new Error("Not authenticated");
    const allMemberIds = Array.from(new Set([user.uid, ...memberIds]));

    const newGroupRef = doc(collection(db, 'groups'));
    
    const newGroup: Omit<Group, 'id' | 'messages'> = {
        name,
        photo: `https://picsum.photos/400/300?random=${Math.floor(Math.random() * 50)}`,
        dataAiHint: 'team group',
        members: allMemberIds,
    };
    
    const batch = writeBatch(db);
    
    batch.set(newGroupRef, newGroup);
    
    allMemberIds.forEach(memberId => {
        const userRef = doc(db, 'users', memberId);
        batch.update(userRef, {
            groups: arrayUnion(newGroupRef.id)
        });
    });

    await batch.commit();
  };
  
  const addMembersToGroup = async (groupId: string, memberIds: string[]) => {
    if (!user) throw new Error("Not authenticated");
    if (memberIds.length === 0) return;
    
    const batch = writeBatch(db);
    const groupRef = doc(db, 'groups', groupId);
    
    batch.update(groupRef, {
        members: arrayUnion(...memberIds)
    });
    
    memberIds.forEach(memberId => {
        const userRef = doc(db, 'users', memberId);
        batch.update(userRef, {
            groups: arrayUnion(groupId)
        });
    });

    await batch.commit();
  }

  const addGroupMessage = async (groupId: string, content: string) => {
    if (!user) throw new Error("Not authenticated");
    await addDoc(collection(db, 'groups', groupId, 'messages'), {
        senderId: user.uid,
        content: content.trim(),
        timestamp: serverTimestamp(),
        read: false // This can be used later to track individual read receipts
    });
  };

  const markGroupChatAsRead = async (groupId: string) => {
    // For simplicity, we are not implementing per-user read receipts for groups in this version.
    // This function can be extended in the future.
    return Promise.resolve();
  };

  const changePassword = async (currentPassword: string, newPassword: string) => {
    const firebaseUser = auth.currentUser;
    if (!firebaseUser || !firebaseUser.email) {
      throw new Error("User not authenticated or email is missing.");
    }
    const credential = EmailAuthProvider.credential(firebaseUser.email, currentPassword);
    await reauthenticateWithCredential(firebaseUser, credential);
    await updatePassword(firebaseUser, newPassword);
  };

  const value = {
    user,
    loading,
    friends,
    requests,
    posts,
    chats,
    groups,
    login,
    signup,
    logout,
    updateUserProfile,
    acceptFriendRequest,
    declineFriendRequest,
    updatePost,
    deletePost,
    deleteAccount,
    addMessage,
    markChatAsRead,
    sendFriendRequest,
    followUser,
    unfollowUser,
    createGroup,
    addGroupMessage,
    markGroupChatAsRead,
    addMembersToGroup,
    changePassword,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
