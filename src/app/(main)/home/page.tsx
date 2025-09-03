
'use client';

import { useAuth } from '@/hooks/useAuth';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardFooter } from '@/components/ui/card';
import { Heart, MessageCircle, Send, MoreHorizontal, Trash2 } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

export default function HomePage() {
  const { user, posts, updatePost, deletePost } = useAuth();
  const [likedPosts, setLikedPosts] = useState<Set<string>>(new Set());
  const { toast } = useToast();

  useEffect(() => {
    // In a real app, you'd fetch which posts the user has already liked.
    // For now, we just start with an empty set.
  }, []);

  const handleLikeClick = (postId: string) => {
    const post = posts.find(p => p.id === postId);
    if (!post) return;

    const newLikedPosts = new Set(likedPosts);
    let newLikesCount;

    if (newLikedPosts.has(postId)) {
      newLikedPosts.delete(postId);
      newLikesCount = post.likes - 1;
    } else {
      newLikedPosts.add(postId);
      newLikesCount = post.likes + 1;
    }
    
    setLikedPosts(newLikedPosts);
    updatePost(postId, { likes: newLikesCount });
  };
  
  const handleCommentClick = () => {
    toast({
        title: 'Feature not available',
        description: 'Commenting will be implemented in a future update.',
    });
  };

  const handleSendClick = () => {
      toast({
        title: 'Feature not available',
        description: 'Sending posts will be implemented in a future update.',
    });
  };

  const handleDeletePost = async (postId: string) => {
    try {
      await deletePost(postId);
      toast({
        title: 'Post Deleted',
        description: 'Your post has been successfully deleted.',
      });
    } catch (error) {
      console.error(error);
      toast({
        title: 'Error',
        description: 'Could not delete the post.',
        variant: 'destructive',
      });
    }
  };


  return (
    <div className="theme-home flex flex-1 justify-center bg-background md:bg-muted/20 py-4 md:py-8">
      <div className="w-full max-w-lg space-y-8">
        {posts.length > 0 ? (
          posts.map((post) => (
            <Card key={post.id} className="shadow-none md:shadow-lg border-0 md:border md:rounded-xl">
              <CardHeader className="flex flex-row items-center justify-between gap-3 p-3">
                 <Link href={post.user.uid === user?.uid ? `/profile` : `/profile/${post.user.uid}`} className="flex items-center gap-3">
                    <Avatar className="h-8 w-8">
                    <AvatarImage src={post.user.avatar} alt={post.user.name} />
                    <AvatarFallback>{post.user.name[0]}</AvatarFallback>
                    </Avatar>
                    <span className="font-semibold text-sm">{post.user.name}</span>
                </Link>
                {post.user.uid === user?.uid && (
                   <AlertDialog>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreHorizontal />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <AlertDialogTrigger asChild>
                            <DropdownMenuItem className="text-destructive focus:bg-destructive/10 focus:text-destructive">
                                <Trash2 className="mr-2 h-4 w-4" />
                                <span>Delete</span>
                            </DropdownMenuItem>
                        </AlertDialogTrigger>
                      </DropdownMenuContent>
                    </DropdownMenu>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete your post.
                        </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={() => handleDeletePost(post.id)} className="bg-destructive hover:bg-destructive/90">
                            Delete
                        </AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                   </AlertDialog>
                )}
              </CardHeader>
              <CardContent className="p-0">
                <div className="relative aspect-square">
                  <Image 
                    src={post.image} 
                    alt={`Post by ${post.user.name}`} 
                    fill 
                    className="object-cover"
                    data-ai-hint={post.dataAiHint}
                  />
                </div>
              </CardContent>
              <CardFooter className="flex flex-col items-start gap-2 p-3">
                <div className="flex w-full items-center gap-1">
                  <Button variant="ghost" size="icon" onClick={() => handleLikeClick(post.id)}>
                    <Heart className={cn("h-6 w-6", likedPosts.has(post.id) && "fill-red-500 text-red-500")} />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={handleCommentClick}>
                    <MessageCircle className="h-6 w-6" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={handleSendClick}>
                    <Send className="h-6 w-6" />
                  </Button>
                </div>
                <div className="px-1 space-y-1">
                  <p className="text-sm font-semibold">{post.likes.toLocaleString()} likes</p>
                  <p className="text-sm">
                    <span className="font-semibold">{post.user.name}</span>{' '}
                    {post.caption}
                  </p>
                  <Link href="#" className="text-sm text-muted-foreground" onClick={(e) => { e.preventDefault(); handleCommentClick(); }}>
                    View all {post.comments} comments
                  </Link>
                </div>
              </CardFooter>
            </Card>
          ))
        ) : (
          <Card className="text-center shadow-lg">
            <CardContent className="p-10">
              <h2 className="text-xl font-semibold">Welcome to ChirpChat!</h2>
              <p className="text-muted-foreground mt-2">
                It looks like there are no posts yet. Be the first to share something!
              </p>
              <Button asChild className="mt-4">
                <Link href="/upload">Create Post</Link>
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
