
'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ArrowLeft, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import { FirebaseError } from 'firebase/app';

export default function EditProfilePage() {
  const { user, updateUserProfile, changePassword } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const [username, setUsername] = useState('');
  const [status, setStatus] = useState('');
  const [profilePic, setProfilePic] = useState<string | undefined>(undefined);
  
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [updateLoading, setUpdateLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);

  const [updateError, setUpdateError] = useState('');
  const [passwordError, setPasswordError] = useState('');


  useEffect(() => {
    if (user) {
      setUsername(user.username || '');
      setStatus(user.status || '');
      setProfilePic(user.profile_pic);
    } else {
        router.push('/login');
    }
  }, [user, router]);

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setUpdateError('User not found. Please log in again.');
      return;
    }
    setUpdateLoading(true);
    setUpdateError('');
    try {
      await updateUserProfile({ username, status });
      toast({
        title: 'Profile Updated',
        description: 'Your profile has been successfully updated.',
      });
      // We don't redirect here anymore to allow password change
    } catch (err) {
      setUpdateError('Failed to update profile. Please try again.');
      console.error(err);
    } finally {
      setUpdateLoading(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError('');

    if (newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters long.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError('New passwords do not match.');
      return;
    }
    
    setPasswordLoading(true);
    try {
      await changePassword(currentPassword, newPassword);
      toast({
        title: 'Password Changed',
        description: 'Your password has been successfully updated.',
      });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
        if (err instanceof FirebaseError && (err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential')) {
            setPasswordError('The current password you entered is incorrect.');
        } else {
            setPasswordError('Failed to change password. Please try again.');
        }
      console.error(err);
    } finally {
      setPasswordLoading(false);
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
      <div className="w-full max-w-2xl space-y-8">
        <div className="absolute left-6 top-6">
            <Button variant="ghost" size="icon" asChild>
                <Link href="/profile">
                    <ArrowLeft />
                </Link>
            </Button>
        </div>

        <Card className="w-full shadow-xl">
            <CardHeader className="text-center">
            <CardTitle className="font-headline text-3xl pt-8">Edit Profile</CardTitle>
            <CardDescription>Update your profile information.</CardDescription>
            </CardHeader>
            <form onSubmit={handleProfileUpdate}>
            <CardContent className="space-y-6">
                <div className="flex justify-center">
                    <div className="relative">
                        <Avatar className="h-28 w-28 border-4 border-muted">
                            {profilePic && <AvatarImage src={profilePic} alt="Profile picture" />}
                            <AvatarFallback className="text-4xl">{username ? username[0].toUpperCase() : '?'}</AvatarFallback>
                        </Avatar>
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
                        disabled={updateLoading}
                    />
                </div>
                <div className="space-y-2 px-4 md:px-8">
                    <Label htmlFor="status">Status</Label>
                    <Input
                        id="status"
                        placeholder="What's on your mind?"
                        value={status}
                        onChange={(e) => setStatus(e.target.value)}
                        disabled={updateLoading}
                    />
                </div>
                {updateError && <p className="text-sm text-center text-destructive">{updateError}</p>}
            </CardContent>
            <CardFooter className="px-4 md:px-8">
                <Button type="submit" className="w-full" disabled={updateLoading}>
                {updateLoading ? (
                    <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Saving...
                    </>
                ) : 'Save Changes'}
                </Button>
            </CardFooter>
            </form>
        </Card>

        <Card className="w-full shadow-xl">
            <CardHeader className="text-center">
                <CardTitle className="font-headline text-2xl">Change Password</CardTitle>
                <CardDescription>Update your login password.</CardDescription>
            </CardHeader>
            <form onSubmit={handlePasswordChange}>
                <CardContent className="space-y-4 px-4 md:px-8">
                    <div className="space-y-2">
                        <Label htmlFor="current-password">Current Password</Label>
                        <Input
                            id="current-password"
                            type="password"
                            placeholder="••••••••"
                            value={currentPassword}
                            onChange={(e) => setCurrentPassword(e.target.value)}
                            required
                            disabled={passwordLoading}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="new-password">New Password</Label>
                        <Input
                            id="new-password"
                            type="password"
                            placeholder="••••••••"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            required
                            disabled={passwordLoading}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="confirm-password">Confirm New Password</Label>
                        <Input
                            id="confirm-password"
                            type="password"
                            placeholder="••••••••"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            required
                            disabled={passwordLoading}
                        />
                    </div>
                    {passwordError && <p className="text-sm text-center text-destructive">{passwordError}</p>}
                </CardContent>
                <CardFooter className="px-4 md:px-8">
                    <Button type="submit" className="w-full" disabled={passwordLoading}>
                        {passwordLoading ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Changing Password...
                            </>
                        ) : 'Change Password'}
                    </Button>
                </CardFooter>
            </form>
        </Card>
      </div>
    </div>
  );
}
