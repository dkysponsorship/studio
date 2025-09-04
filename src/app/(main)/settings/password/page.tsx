
'use client';

import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ArrowLeft, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import { FirebaseError } from 'firebase/app';

export default function ChangePasswordPage() {
  const { changePassword } = useAuth();
  const { toast } = useToast();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordError, setPasswordError] = useState('');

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

  return (
    <div className="flex flex-1 items-center justify-center bg-muted/20 p-4 md:p-6">
      <div className="w-full max-w-lg space-y-8">
         <div className="absolute left-6 top-6">
            <Button variant="ghost" size="icon" asChild>
                <Link href="/profile">
                    <ArrowLeft />
                </Link>
            </Button>
        </div>

        <Card className="w-full shadow-xl">
            <CardHeader className="text-center">
                <CardTitle className="font-headline text-2xl pt-8">Change Password</CardTitle>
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
