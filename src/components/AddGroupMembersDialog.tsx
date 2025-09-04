
'use client';

import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Checkbox } from '@/components/ui/checkbox';
import { Loader2 } from 'lucide-react';
import type { Group } from '@/contexts/AuthContext';

export function AddGroupMembersDialog({ children, group }: { children: React.ReactNode, group: Group }) {
  const { friends, addMembersToGroup } = useAuth();
  const { toast } = useToast();
  
  const [open, setOpen] = useState(false);
  const [selectedFriends, setSelectedFriends] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const friendsNotInGroup = friends.filter(friend => !group.members.includes(friend.id));

  const handleSelectFriend = (friendId: string) => {
    setSelectedFriends(prev =>
      prev.includes(friendId)
        ? prev.filter(id => id !== friendId)
        : [...prev, friendId]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
     if (selectedFriends.length === 0) {
      setError('You must select at least one friend to add.');
      return;
    }
    setLoading(true);
    setError('');

    try {
      await addMembersToGroup(group.id, selectedFriends);
      toast({
        title: 'Members Added!',
        description: `New members have been added to "${group.name}".`,
      });
      // Reset form and close dialog
      setSelectedFriends([]);
      setOpen(false);
    } catch (err) {
      console.error(err);
      setError('Failed to add members. Please try again.');
      toast({
        title: 'Error adding members',
        description: 'An unexpected error occurred.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };
  
  // Reset state when dialog is closed
  const onOpenChange = (isOpen: boolean) => {
    if (!isOpen) {
        setSelectedFriends([]);
        setError('');
        setLoading(false);
    }
    setOpen(isOpen);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Add Members to {group.name}</DialogTitle>
          <DialogDescription>
            Select friends to invite to this group.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
            <div className="grid gap-4 py-4">
            <div className="flex flex-col space-y-2">
                <Label>Select Friends</Label>
                 <ScrollArea className="h-48 rounded-md border">
                    <div className="p-4 space-y-2">
                    {friendsNotInGroup.length > 0 ? friendsNotInGroup.map(friend => (
                        <div key={friend.id} className="flex items-center justify-between p-2 rounded-md hover:bg-muted/50">
                            <div className="flex items-center space-x-3">
                                <Avatar className="h-9 w-9">
                                    <AvatarImage src={friend.avatar} alt={friend.name} />
                                    <AvatarFallback>{friend.name[0]}</AvatarFallback>
                                </Avatar>
                                <Label htmlFor={`friend-${friend.id}`}>{friend.name}</Label>
                            </div>
                            <Checkbox
                                id={`friend-${friend.id}`}
                                checked={selectedFriends.includes(friend.id)}
                                onCheckedChange={() => handleSelectFriend(friend.id)}
                            />
                        </div>
                    )) : (
                        <p className="text-sm text-muted-foreground text-center py-4">All your friends are already in this group.</p>
                    )}
                    </div>
                </ScrollArea>
            </div>
            {error && <p className="text-sm text-center text-destructive">{error}</p>}
            </div>
            <DialogFooter>
            <Button type="submit" disabled={loading || friendsNotInGroup.length === 0}>
                {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : 'Add Members'}
            </Button>
            </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
