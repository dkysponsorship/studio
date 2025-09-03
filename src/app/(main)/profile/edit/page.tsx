'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Pen, ArrowLeft, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';

export default function EditProfilePage() {
  const { user, updateUserProfile } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const [username, setUsername] = useState('');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) {
      setUsername(user.username || '');
      setStatus(user.status || '');
    } else {
        // Redirect if no user, e.g. after a refresh
        router.push('/login');
    }
  }, [user, router]);

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setError('User not found. Please log in again.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await updateUserProfile({ username, status });
      toast({
        title: 'Profile Updated',
        description: 'Your profile has been successfully updated.',
      });
      router.push('/profile');
    } catch (err) {
      setError('Failed to update profile. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };
  
  if (!user) {
    return (
        <div className="flex h-screen w-full items-center justify-center bg-background">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
        </div>
    );
  }

  return (
    <div className="flex flex-1 items-center justify-center bg-muted/20 p-4 md:p-6">
        <Card className="w-full max-w-2xl shadow-xl relative">
            <div className="absolute left-4 top-4">
                <Button variant="ghost" size="icon" asChild>
                    <Link href="/profile">
                        <ArrowLeft />
                    </Link>
                </Button>
            </div>
            <CardHeader className="text-center">
            <CardTitle className="font-headline text-3xl pt-8">Edit Profile</CardTitle>
            <CardDescription>Update your profile information.</CardDescription>
            </CardHeader>
            <form onSubmit={handleProfileUpdate}>
            <CardContent className="space-y-6">
                <div className="flex justify-center">
                    <div className="relative">
                        <Avatar className="h-28 w-28 border-4 border-muted">
                        <AvatarImage src={user?.profile_pic} alt="Profile picture" />
                        <AvatarFallback className="text-4xl">{username ? username[0].toUpperCase() : '?'}</AvatarFallback>
                        </Avatar>
                        <Button type="button" size="icon" className="absolute bottom-0 right-0 rounded-full" onClick={() => toast({ title: 'Feature coming soon!'})}>
                        <Pen className="h-4 w-4" />
                        </Button>
                    </div>
                </div>
                <div className="space-y-2 px-4 md:px-8">
                    <Label htmlFor="username">Username</Label>
                    <Input
                        id="username"
                        placeholder="Your unique username"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        required
                        disabled={loading}
                    />
                </div>
                <div className="space-y-2 px-4 md:px-8">
                    <Label htmlFor="status">Status</Label>
                    <Input
                        id="status"
                        placeholder="What's on your mind?"
                        value={status}
                        onChange={(e) => setStatus(e.target.value)}
                        disabled={loading}
                    />
                </div>
                {error && <p className="text-sm text-center text-destructive">{error}</p>}
            </CardContent>
            <CardFooter className="px-4 md:px-8">
                <Button type="submit" className="w-full" disabled={loading}>
                {loading ? (
                    <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Saving...
                    </>
                ) : 'Save Changes'}
                </Button>
            </CardFooter>
            </form>
        </Card>
    </div>
  );
}
