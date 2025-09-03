'use client';

import { useAuth } from '@/hooks/useAuth';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Pen, MessageSquare, Users, Group } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function HomePage() {
  const { user } = useAuth();
  const router = useRouter();

  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;

  if (isMobile) {
    router.replace('/profile');
    return null;
  }

  return (
    <div className="flex flex-1 flex-col bg-background p-4 md:p-6 lg:p-8">
      <div className="mx-auto w-full max-w-4xl">
        <header className="mb-8">
          <h1 className="font-headline text-3xl font-bold text-foreground">Home</h1>
          <p className="text-muted-foreground">Your personal dashboard.</p>
        </header>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="lg:col-span-1">
            <Card className="shadow-lg">
              <CardHeader className="items-center text-center">
                <Avatar className="h-24 w-24 border-4 border-primary/50">
                  <AvatarImage src={user?.profile_pic} alt={user?.username} />
                  <AvatarFallback className="text-3xl">{user?.username?.[0].toUpperCase()}</AvatarFallback>
                </Avatar>
                <CardTitle className="pt-4 text-2xl">{user?.username}</CardTitle>
                <CardDescription className="relative group">
                  {user?.status || 'No status yet.'}
                  <Button variant="ghost" size="icon" className="absolute -right-8 top-1/2 -translate-y-1/2 h-7 w-7 opacity-0 group-hover:opacity-100">
                    <Pen className="h-4 w-4" />
                  </Button>
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button className="w-full" variant="outline">
                  <Pen className="mr-2 h-4 w-4" /> Edit Profile
                </Button>
              </CardContent>
            </Card>
          </div>
          <div className="lg:col-span-2">
            <div className="grid grid-cols-1 gap-6">
              <Card className="shadow-md">
                <CardHeader>
                  <CardTitle>Quick Navigation</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <Button asChild variant="secondary" className="h-20 flex-col gap-1">
                    <Link href="/chats">
                      <MessageSquare />
                      <span>Chats</span>
                    </Link>
                  </Button>
                  <Button asChild variant="secondary" className="h-20 flex-col gap-1">
                    <Link href="/friends">
                      <Users />
                      <span>Friends</span>
                    </Link>
                  </Button>
                  <Button asChild variant="secondary" className="h-20 flex-col gap-1">
                    <Link href="/groups">
                      <Group />
                      <span>Groups</span>
                    </Link>
                  </Button>
                </CardContent>
              </Card>

              <Card className="shadow-md">
                <CardHeader>
                  <CardTitle>Privacy Settings</CardTitle>
                  <CardDescription>Control your visibility on ChirpChat.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-center justify-between rounded-lg border p-4">
                    <div className="space-y-0.5">
                      <Label htmlFor="last-seen" className="text-base">Last Seen</Label>
                      <p className="text-sm text-muted-foreground">Allow others to see when you were last active.</p>
                    </div>
                    <Switch id="last-seen" defaultChecked />
                  </div>
                  <div className="flex items-center justify-between rounded-lg border p-4">
                    <div className="space-y-0.5">
                      <Label htmlFor="online-visibility" className="text-base">Online Visibility</Label>
                      <p className="text-sm text-muted-foreground">Show when you are currently online.</p>
                    </div>
                    <Switch id="online-visibility" defaultChecked />
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
