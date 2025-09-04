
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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Checkbox } from '@/components/ui/checkbox';
import { Loader2 } from 'lucide-react';

export function CreateGroupDialog({ children }: { children: React.ReactNode }) {
  const { user, friends, createGroup } = useAuth();
  const { toast } = useToast();
  
  const [open, setOpen] = useState(false);
  const [groupName, setGroupName] = useState('');
  const [selectedFriends, setSelectedFriends] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSelectFriend = (friendId: string) => {
    setSelectedFriends(prev =>
      prev.includes(friendId)
        ? prev.filter(id => id !== friendId)
        : [...prev, friendId]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!groupName.trim()) {
      setError('Group name is required.');
      return;
    }
     if (selectedFriends.length === 0) {
      setError('You must select at least one friend to create a group.');
      return;
    }
    setLoading(true);
    setError('');

    try {
      await createGroup(groupName, selectedFriends);
      toast({
        title: 'Group Created!',
        description: `The group "${groupName}" has been successfully created.`,
      });
      // Reset form and close dialog
      setGroupName('');
      setSelectedFriends([]);
      setOpen(false);
    } catch (err) {
      console.error(err);
      setError('Failed to create group. Please try again.');
      toast({
        title: 'Error creating group',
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
        setGroupName('');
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
          <DialogTitle>Create a New Group</DialogTitle>
          <DialogDescription>
            Name your group and invite friends to start chatting.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
            <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="name" className="text-right">
                Group Name
                </Label>
                <Input
                id="name"
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                className="col-span-3"
                placeholder="E.g., Weekend Gamers"
                />
            </div>
            <div className="flex flex-col space-y-2">
                <Label>Select Friends</Label>
                 <ScrollArea className="h-48 rounded-md border">
                    <div className="p-4 space-y-2">
                    {friends.map(friend => (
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
                    ))}
                    </div>
                </ScrollArea>
            </div>
            {error && <p className="text-sm text-center text-destructive">{error}</p>}
            </div>
            <DialogFooter>
            <Button type="submit" disabled={loading}>
                {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : 'Create Group'}
            </Button>
            </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
