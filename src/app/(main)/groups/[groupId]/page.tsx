
'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { useParams } from 'next/navigation';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { ArrowLeft, Paperclip, SendHorizonal, Users, UserPlus } from 'lucide-react';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import type { Group, Message } from '@/contexts/AuthContext';
import { AddGroupMembersDialog } from '@/components/AddGroupMembersDialog';

export default function GroupChatPage() {
  const params = useParams();
  const groupId = params.groupId as string;

  const { groups, addGroupMessage, markGroupChatAsRead, friends } = useAuth();
  
  const [groupInfo, setGroupInfo] = useState<Group | undefined>(undefined);
  const [messages, setMessages] = useState<Message[]>([]);

  const [newMessage, setNewMessage] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const stableMarkGroupChatAsRead = useCallback(markGroupChatAsRead, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    const currentGroup = groups.find(g => g.id === groupId);
    setGroupInfo(currentGroup);
    if (currentGroup?.messages) {
      setMessages(currentGroup.messages);
    } else {
        setMessages([]);
    }
  }, [groups, groupId]);

  useEffect(() => {
    if (groupId) {
      stableMarkGroupChatAsRead(groupId);
    }
  }, [groupId, stableMarkGroupChatAsRead]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);


  if (!groupInfo) {
    return <div className="flex-1 flex items-center justify-center">Group chat not found.</div>;
  }
  
  const getSenderInfo = (senderId: string) => {
    return friends.find(f => f.id === senderId);
  }

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (newMessage.trim() === '') return;
    addGroupMessage(groupId, newMessage);
    setNewMessage('');
  };
  
  const handleAttachmentClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      toast({
        title: 'Feature coming soon!',
        description: `File attachment for "${file.name}" is not yet implemented.`,
      });
      e.target.value = '';
    }
  };

  const formatTimestamp = (timestamp: any) => {
    if (!timestamp) return 'now';
    if (typeof timestamp === 'string') return timestamp;
    if (timestamp?.toDate && typeof timestamp.toDate === 'function') {
      return timestamp.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
    return '...';
  };
  
  return (
    <div className="flex flex-col flex-1 bg-background h-full">
      <header className="flex items-center justify-between p-3 border-b shrink-0">
        <div className="flex items-center gap-3">
          <Button asChild variant="ghost" size="icon" className="md:hidden">
            <Link href="/groups">
              <ArrowLeft />
            </Link>
          </Button>
          <Avatar>
            <AvatarImage src={groupInfo.photo} alt={groupInfo.name} />
            <AvatarFallback><Users /></AvatarFallback>
          </Avatar>
          <div>
            <h2 className="font-semibold text-lg">{groupInfo.name}</h2>
            <p className="text-xs text-muted-foreground">{groupInfo.members.length} members</p>
          </div>
        </div>
         <AddGroupMembersDialog group={groupInfo}>
            <Button variant="ghost" size="icon">
                <UserPlus className="h-5 w-5" />
            </Button>
         </AddGroupMembersDialog>
      </header>
      <div className="flex-1 overflow-y-auto bg-muted/20">
        <ScrollArea className="h-full p-4">
          <div className="space-y-4">
              {messages.map(message => {
                  const sender = getSenderInfo(message.senderId);
                  return (
                  <div key={message.id} className={cn("flex items-end gap-2", message.self ? "flex-row-reverse" : "")}>
                     {!message.self && (
                        <Avatar className="h-8 w-8">
                            <AvatarImage src={sender?.avatar} />
                            <AvatarFallback>{sender?.name[0]}</AvatarFallback>
                        </Avatar>
                     )}
                      <div className={cn("flex w-max max-w-[75%] flex-col gap-1 rounded-2xl px-3 py-2 text-sm", message.self ? "ml-auto bg-primary text-primary-foreground instagram-gradient" : "bg-muted")}>
                          {!message.self && <p className="text-xs font-semibold text-primary">{sender?.name}</p>}
                          <p>{message.content}</p>
                          <div className={cn("flex items-center gap-2 self-end text-[10px]", message.self ? "text-primary-foreground/80" : "text-muted-foreground")}>
                            <span>{formatTimestamp(message.timestamp)}</span>
                          </div>
                      </div>
                  </div>
              )})}
              <div ref={messagesEndRef} />
          </div>
        </ScrollArea>
      </div>
      <footer className="p-3 border-t shrink-0 bg-background">
        <form onSubmit={handleSendMessage} className="relative">
          <Input 
            placeholder="Type a message..." 
            className="pr-24 rounded-full"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
          />
          <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
          <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center">
            <Button variant="ghost" size="icon" type="button" onClick={handleAttachmentClick}>
              <Paperclip className="h-5 w-5" />
            </Button>
            <Button variant="ghost" size="icon" type="submit">
              <SendHorizonal className="h-5 w-5" />
            </Button>
          </div>
        </form>
      </footer>
    </div>
  );
}
