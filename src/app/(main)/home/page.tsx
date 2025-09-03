'use client';

import { useAuth } from '@/hooks/useAuth';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Heart, MessageCircle, Send } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

export default function HomePage() {
  const { posts } = useAuth();

  return (
    <div className="flex flex-1 justify-center bg-muted/20 p-4 md:p-6 lg:p-8">
      <div className="w-full max-w-2xl space-y-8">
        {posts.length > 0 ? (
          posts.map((post) => (
            <Card key={post.id} className="shadow-lg">
              <CardHeader className="flex flex-row items-center gap-3 p-4">
                <Avatar>
                  <AvatarImage src={post.user.avatar} alt={post.user.name} />
                  <AvatarFallback>{post.user.name[0]}</AvatarFallback>
                </Avatar>
                <span className="font-semibold">{post.user.name}</span>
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
              <CardFooter className="flex flex-col items-start gap-3 p-4">
                <div className="flex w-full items-center gap-4">
                  <Button variant="ghost" size="icon">
                    <Heart className="h-6 w-6" />
                  </Button>
                  <Button variant="ghost" size="icon">
                    <MessageCircle className="h-6 w-6" />
                  </Button>
                  <Button variant="ghost" size="icon">
                    <Send className="h-6 w-6" />
                  </Button>
                </div>
                <div>
                  <p className="font-semibold">{post.likes.toLocaleString()} likes</p>
                  <p className="text-sm">
                    <span className="font-semibold">{post.user.name}</span>{' '}
                    {post.caption}
                  </p>
                  <Link href="#" className="text-sm text-muted-foreground">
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
