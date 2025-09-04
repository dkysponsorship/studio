
'use client';

import { useAuth } from '@/hooks/useAuth';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Settings, LogOut, Trash2, Moon, Sun, Grid3x3 } from 'lucide-react';
import { useTheme } from 'next-themes';
import { useRouter } from 'next/navigation';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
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
import Image from 'next/image';
import Link from 'next/link';

export default function ProfilePage() {
  const { user, posts, logout, deleteAccount } = useAuth();
  const { theme, setTheme } = useTheme();
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  const handleDeleteAccount = async () => {
    await deleteAccount();
    router.push('/signup');
  };

  if (!user) {
     return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
      </div>
    );
  }

  const userPosts = posts.filter(p => p.user.uid === user?.uid);
  const followersCount = user?.followers?.length || 0;
  const followingCount = user?.following?.length || 0;

  return (
    <div className="flex flex-1 flex-col bg-background">
      <div className="mx-auto w-full max-w-4xl">
        {/* Profile Header */}
        <header className="px-4 py-6 md:px-6">
          <div className="flex items-center gap-4 md:gap-8">
            <div className="flex-shrink-0 w-20 h-20 md:w-36 md:h-36">
              <Avatar className="h-full w-full border-4 border-background ring-2 ring-primary/50">
                <AvatarImage src={user?.profile_pic} alt={user?.username} />
                <AvatarFallback className="text-4xl">{user?.username?.[0].toUpperCase()}</AvatarFallback>
              </Avatar>
            </div>
            <div className="flex-grow space-y-4">
              <div className="flex items-center gap-4">
                <h1 className="text-xl md:text-2xl font-light text-foreground">{user?.username}</h1>
                 <Button variant="secondary" size="sm" className="hidden md:inline-flex" asChild>
                  <Link href="/profile/edit">Edit Profile</Link>
                 </Button>
                <div className="hidden md:block">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <Settings className="h-5 w-5" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48">
                      <DropdownMenuItem onClick={() => router.push('/settings/password')}>
                          <Settings className="mr-2 h-4 w-4" />
                          <span>Change Password</span>
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
                        {theme === 'dark' ? <Sun className="mr-2 h-4 w-4" /> : <Moon className="mr-2 h-4 w-4" />}
                        <span>Toggle Theme</span>
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={handleLogout}>
                        <LogOut className="mr-2 h-4 w-4" />
                        <span>Log out</span>
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <AlertDialog>
                          <AlertDialogTrigger asChild>
                              <DropdownMenuItem onSelect={(e) => e.preventDefault()} className="text-destructive focus:bg-destructive/10 focus:text-destructive">
                                <Trash2 className="mr-2 h-4 w-4" />
                                <span>Delete Account</span>
                              </DropdownMenuItem>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                              <AlertDialogDescription>
                                This action cannot be undone. This will permanently delete your
                                account and remove your data from our servers.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction onClick={handleDeleteAccount} className="bg-destructive hover:bg-destructive/90">
                                Delete
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
              
              <div className="hidden md:flex items-center gap-6 text-sm">
                <p><span className="font-semibold">{userPosts.length}</span> posts</p>
                <p><span className="font-semibold">{followersCount}</span> followers</p>
                <p><span className="font-semibold">{followingCount}</span> following</p>
              </div>
              
              <div className="hidden md:block">
                <p className="font-semibold text-sm">{user?.username}</p>
                 <p className="text-sm text-muted-foreground">{user?.status}</p>
              </div>
            </div>
             <div className="md:hidden">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <Settings className="h-5 w-5" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48">
                      <DropdownMenuItem onClick={() => router.push('/settings/password')}>
                          <Settings className="mr-2 h-4 w-4" />
                          <span>Change Password</span>
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
                        {theme === 'dark' ? <Sun className="mr-2 h-4 w-4" /> : <Moon className="mr-2 h-4 w-4" />}
                        <span>Toggle Theme</span>
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={handleLogout}>
                        <LogOut className="mr-2 h-4 w-4" />
                        <span>Log out</span>
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <AlertDialog>
                          <AlertDialogTrigger asChild>
                              <DropdownMenuItem onSelect={(e) => e.preventDefault()} className="text-destructive focus:bg-destructive/10 focus:text-destructive">
                                <Trash2 className="mr-2 h-4 w-4" />
                                <span>Delete Account</span>
                              </DropdownMenuItem>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                              <AlertDialogDescription>
                                This action cannot be undone. This will permanently delete your
                                account and remove your data from our servers.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction onClick={handleDeleteAccount} className="bg-destructive hover:bg-destructive/90">
                                Delete
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
          </div>
           <Button variant="secondary" size="sm" className="w-full mt-4 md:hidden" asChild>
             <Link href="/profile/edit">Edit Profile</Link>
           </Button>
           <div className="md:hidden mt-4">
              <p className="font-semibold text-sm">{user?.username}</p>
              <p className="text-sm text-muted-foreground">{user?.status}</p>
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
                    <p className="text-muted-foreground">Upload your first photo!</p>
                </div>
            )}
        </main>
      </div>
    </div>
  );
}

