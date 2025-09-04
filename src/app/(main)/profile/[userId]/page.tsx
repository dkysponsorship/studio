
'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Grid3x3, UserPlus, UserCheck, Loader2 } from 'lucide-react';
import Image from 'next/image';
import { doc, getDoc, collection, query, where, getDocs, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { UserProfile, Post } from '@/contexts/AuthContext';


export default function UserProfilePage() {
  const { user: currentUser, followUser, unfollowUser } = useAuth();
  const params = useParams();
  const userId = params.userId as string;
  const router = useRouter();

  const [profileUser, setProfileUser] = useState<UserProfile | null>(null);
  const [userPosts, setUserPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  const isFollowing = currentUser?.following?.includes(userId);
  const isOwnProfile = currentUser?.uid === userId;

  useEffect(() => {
    if (!userId) return;

    if (isOwnProfile) {
        router.replace('/profile');
        return;
    }

    const fetchUserData = async () => {
      // Fetch profile data
      const userRef = doc(db, 'users', userId);
      const userSnap = await getDoc(userRef);

      if (userSnap.exists()) {
        setProfileUser({ uid: userSnap.id, ...userSnap.data() } as UserProfile);
      } else {
        // Handle user not found
        console.error("User not found");
      }
    };
    
    const fetchUserPosts = async () => {
        // Fetch posts
        const postsQuery = query(collection(db, 'posts'), where('userId', '==', userId));
        const postsSnapshot = await getDocs(postsQuery);
        const postsData = await Promise.all(postsSnapshot.docs.map(async (docData) => {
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
        setUserPosts(postsData.sort((a, b) => b.createdAt.seconds - a.createdAt.seconds));
    };

    const loadPageData = async () => {
        setLoading(true);
        await Promise.all([fetchUserData(), fetchUserPosts()]);
        setLoading(false);
    }

    loadPageData();

    // Optional: Real-time updates for profile user (e.g., follower count)
    const unsubscribe = onSnapshot(doc(db, "users", userId), (doc) => {
      if (doc.exists()) {
        setProfileUser({ uid: doc.id, ...doc.data() } as UserProfile);
      }
    });

    return () => unsubscribe();

  }, [userId, isOwnProfile, router]);


  if (loading || !profileUser) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }
  
  const handleFollowToggle = async () => {
      if (isFollowing) {
          await unfollowUser(userId);
      } else {
          await followUser(userId);
      }
  }

  const followersCount = profileUser?.followers?.length || 0;
  const followingCount = profileUser?.following?.length || 0;

  return (
    <div className="flex flex-1 flex-col bg-background">
      <div className="mx-auto w-full max-w-4xl">
        {/* Profile Header */}
        <header className="px-4 py-6 md:px-6">
          <div className="flex items-center gap-4 md:gap-8">
            <div className="flex-shrink-0 w-20 h-20 md:w-36 md:h-36">
              <Avatar className="h-full w-full border-4 border-background ring-2 ring-primary/50">
                <AvatarImage src={profileUser.profile_pic} alt={profileUser.username} />
                <AvatarFallback className="text-4xl">{profileUser.username?.[0].toUpperCase()}</AvatarFallback>
              </Avatar>
            </div>
            <div className="flex-grow space-y-4">
              <div className="flex flex-wrap items-center gap-4">
                <h1 className="text-xl md:text-2xl font-light text-foreground">{profileUser.username}</h1>
                 {!isOwnProfile && (
                     <Button variant={isFollowing ? "secondary" : "default"} size="sm" onClick={handleFollowToggle}>
                         {isFollowing ? (
                             <>
                                <UserCheck className="mr-2 h-4 w-4" /> Following
                             </>
                         ) : (
                             <>
                                <UserPlus className="mr-2 h-4 w-4" /> Follow
                             </>
                         )}
                     </Button>
                 )}
              </div>
              
              <div className="hidden md:flex items-center gap-6 text-sm">
                <p><span className="font-semibold">{userPosts.length}</span> posts</p>
                <p><span className="font-semibold">{followersCount}</span> followers</p>
                <p><span className="font-semibold">{followingCount}</span> following</p>
              </div>
              
              <div className="hidden md:block">
                <p className="font-semibold text-sm">{profileUser.username}</p>
                 <p className="text-sm text-muted-foreground">{profileUser.status}</p>
              </div>
            </div>
          </div>
           <div className="md:hidden mt-4">
              <p className="font-semibold text-sm">{profileUser.username}</p>
              <p className="text-sm text-muted-foreground">{profileUser.status}</p>
           </div>
        </header>

        {/* Mobile Stats */}
        <div className="flex justify-around border-t border-b border-border p-3 md:hidden">
            <div className="text-center">
                <p className="font-semibold">{userPosts.length}</p>
                <p className="text-xs text-muted-foreground">posts</p>
            </div>
            <div className="text-center">
                <p className="font-semibold">{followersCount}</p>
                <p className="text-xs text-muted-foreground">followers</p>
            </div>
             <div className="text-center">
                <p className="font-semibold">{followingCount}</p>
                <p className="text-xs text-muted-foreground">following</p>
            </div>
        </div>

        {/* Post Grid */}
        <main>
            <div className="border-t border-border flex justify-center p-2">
                <Button variant="ghost" size="sm" className="flex items-center gap-2 text-primary border-t-2 border-primary -mt-px rounded-none">
                    <Grid3x3 className="h-4 w-4" />
                    <span className="font-semibold text-xs">POSTS</span>
                </Button>
            </div>
            {userPosts.length > 0 ? (
                <div className="grid grid-cols-3 gap-1">
                    {userPosts.map((post) => (
                    <div key={post.id} className="relative aspect-square">
                        <Image
                            src={post.image}
                            alt={post.caption || 'User post'}
                            fill
                            className="object-cover"
                            data-ai-hint={post.dataAiHint}
                        />
                    </div>
                    ))}
                </div>
            ) : (
                 <div className="text-center py-20">
                    <h2 className="text-xl font-semibold">No Posts Yet</h2>
                 </div>
            )}
        </main>
      </div>
    </div>
  );
}

