
'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Pen, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function WelcomePage() {
  const [username, setUsername] = useState('');
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { user, updateUserProfile } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    if (user) {
      setUsername(user.username || '');
    }
  }, [user]);

  const handleProfileSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setError('User not found. Please log in again.');
      return;
    }
    if (!username.trim()) {
      setError('Username is required.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await updateUserProfile({ username, status }); // Profile picture is already set from a default
      router.push('/home');
    } catch (err) {
      setError('Failed to update profile. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAvatarClick = () => {
    toast({
        title: 'Feature coming soon!',
        description: 'Avatar customization will be available in a future update.'
    });
  }

  if (!user) {
    // This can happen on a page refresh if auth state is not yet loaded
    return (
        <div className="flex h-screen w-full items-center justify-center bg-background">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
        </div>
    )
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/40 p-4">
      <Card className="w-full max-w-lg shadow-2xl">
        <CardHeader className="text-center">
          <CardTitle className="font-headline text-3xl">Welcome to ChirpChat!</CardTitle>
          <CardDescription>Let's set up your profile.</CardDescription>
        </CardHeader>
        <form onSubmit={handleProfileSetup}>
          <CardContent className="space-y-6">
            <div className="flex justify-center">
              <div className="relative">
                <Avatar className="h-28 w-28 border-4 border-muted">
                  <AvatarImage src={user?.profile_pic} alt="Profile picture" />
                  <AvatarFallback className="text-4xl">{username ? username[0].toUpperCase() : user?.username?.[0].toUpperCase() || '?'}</AvatarFallback>
                </Avatar>
                <Button type="button" size="icon" className="absolute bottom-0 right-0 rounded-full" onClick={handleAvatarClick}>
                  <Pen className="h-4 w-4" />
                </Button>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="username">Username</Label>
              <Input
                id="username"
                placeholder="Choose a unique username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                disabled={loading}
              />
            </div>
            <div className="space-y-2">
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
          <CardFooter>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : 'Save and Continue'}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
