
'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { useParams } from 'next/navigation';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { ArrowLeft, Paperclip, SendHorizonal, Check, CheckCheck } from 'lucide-react';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { formatDistanceToNow } from 'date-fns';

export default function ChatPage() {
  const params = useParams();
  const chatId = params.chatId as string;

  const { chats, friends, addMessage, markChatAsRead } = useAuth();

  const chatInfo = friends.find(f => f.id.toString() === chatId);
  const currentChat = chats[chatId];
  const messages = currentChat ? currentChat.messages : [];

  const [newMessage, setNewMessage] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  
  const stableMarkChatAsRead = useCallback(markChatAsRead, [markChatAsRead]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (chatId) {
      stableMarkChatAsRead(chatId);
    }
  }, [chatId, stableMarkChatAsRead]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);


  if (!chatInfo) {
    return <div className="flex-1 flex items-center justify-center">Chat not found.</div>;
  }

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (newMessage.trim() === '') return;
    addMessage(chatId, newMessage);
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
  
  const formatLastSeen = (timestamp: any) => {
    if (!timestamp?.toDate) return null;
    try {
      const date = timestamp.toDate();
      // Check if date is valid
      if (isNaN(date.getTime())) return null;
      return `last seen ${formatDistanceToNow(date, { addSuffix: true })}`;
    } catch(e) {
      return null;
    }
  };

  return (
    <div className="flex flex-col flex-1 bg-background h-full">
      <header className="flex items-center justify-between p-3 border-b shrink-0">
        <div className="flex items-center gap-3">
          <Button asChild variant="ghost" size="icon" className="md:hidden">
            <Link href="/chats">
              <ArrowLeft />
            </Link>
          </Button>
          <Avatar>
            <AvatarImage src={chatInfo.avatar} alt={chatInfo.name} />
            <AvatarFallback>{chatInfo.name[0]}</AvatarFallback>
          </Avatar>
          <div>
            <h2 className="font-semibold text-lg">{chatInfo.name}</h2>
            <p className="text-xs text-muted-foreground">
              {chatInfo.online ? 'Online' : formatLastSeen(chatInfo.last_seen) || 'Offline'}
            </p>
          </div>
        </div>
      </header>
      <div className="flex-1 overflow-y-auto bg-muted/20">
        <ScrollArea className="h-full p-4">
          <div className="space-y-2">
              {messages.map(message => (
                  <div key={message.id} className={cn("flex w-max max-w-[75%] flex-col gap-1 rounded-2xl px-3 py-2 text-sm", message.self ? "ml-auto bg-primary text-primary-foreground instagram-gradient" : "bg-muted")}>
                      <p>{message.content}</p>
                      <div className={cn("flex items-center gap-2 self-end text-[10px]", message.self ? "text-primary-foreground/80" : "text-muted-foreground")}>
                        <span>{formatTimestamp(message.timestamp)}</span>
                        {message.self && (
                           message.read ? <CheckCheck className="h-4 w-4" /> : <Check className="h-4 w-4" />
                        )}
                      </div>
                  </div>
              ))}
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
