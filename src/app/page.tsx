
'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';

export default function RootPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // Don't do anything while auth state is loading
    if (loading) {
      return;
    }

    // Once loading is complete, decide where to route the user
    if (user) {
      // If user has not set up their profile, go to welcome page
      if (!user.status) {
         router.replace('/welcome');
      } else {
         router.replace('/home');
      }
    } else {
      router.replace('/login');
    }
  }, [user, loading, router]);

  return (
    <div className="flex h-screen w-full items-center justify-center bg-background">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
    </div>
  );
}
