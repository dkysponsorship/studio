
'use client';

import { useState } from 'react';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { Search, Loader2, UserPlus, CheckCircle } from 'lucide-react';
import { suggestContacts, SuggestContactsOutput } from '@/ai/flows/contact-suggestions';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import Link from 'next/link';

export function UserSearch() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SuggestContactsOutput>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const { toast } = useToast();
  const { sendFriendRequest, user } = useAuth();
  const [sentRequests, setSentRequests] = useState<Set<string>>(new Set());

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query) return;

    setLoading(true);
    setSearched(true);
    try {
      const suggestions = await suggestContacts({ partialUsername: query });
      // Filter out the current user from search results
      const filteredSuggestions = suggestions.filter(u => u.id !== user?.uid);
      setResults(filteredSuggestions);
    } catch (error) {
      console.error('Failed to fetch suggestions:', error);
      toast({
        title: 'Error',
        description: 'Could not fetch user suggestions.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };
  
  const handleAddFriend = async (userId: string, username: string) => {
    try {
      await sendFriendRequest(userId);
      toast({
        title: 'Friend Request Sent',
        description: `Your friend request to ${username} has been sent.`,
      });
      setSentRequests(prev => new Set(prev).add(userId));
    } catch(error: any) {
        console.error(error);
        toast({
            title: 'Could not send request',
            description: error.message || 'An unexpected error occurred.',
            variant: 'destructive'
        });
    }
  };

  return (
    <div className="space-y-4">
      <form onSubmit={handleSearch} className="flex gap-2">
        <div className="relative flex-grow">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input
            placeholder="Search by username..."
            className="pl-10"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <Button type="submit" disabled={loading}>
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Search'}
        </Button>
      </form>
      {loading && (
        <div className="flex justify-center p-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      )}
      {!loading && searched && (
        <div className="space-y-2 pt-4">
          <h4 className="font-semibold text-foreground">
            {results.length > 0 ? `Results for "${query}"` : 'No results found'}
          </h4>
          {results.length > 0 ? (
            <ul className="divide-y divide-border rounded-md border">
              {results.map((foundUser) => (
                <li key={foundUser.id} className="flex items-center justify-between p-3">
                  <div className="flex items-center gap-3">
                    <Link href={`/profile/${foundUser.id}`} className="flex items-center gap-3 hover:underline">
                      <Avatar>
                        <AvatarImage src={foundUser.profile_pic} alt={foundUser.username} />
                        <AvatarFallback>{foundUser.username[0].toUpperCase()}</AvatarFallback>
                      </Avatar>
                      <span className="font-medium">{foundUser.username}</span>
                    </Link>
                  </div>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={() => handleAddFriend(foundUser.id, foundUser.username)}
                    disabled={sentRequests.has(foundUser.id)}
                  >
                    {sentRequests.has(foundUser.id) ? (
                        <>
                            <CheckCircle className="mr-2 h-4 w-4" />
                            Sent
                        </>
                    ) : (
                        <>
                            <UserPlus className="mr-2 h-4 w-4" />
                            Add Friend
                        </>
                    )}
                  </Button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-center text-sm text-muted-foreground py-4">
              Try a different username.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

    