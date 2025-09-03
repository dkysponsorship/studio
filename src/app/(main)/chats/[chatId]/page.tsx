
'use client';

import { useState, useRef, useEffect, use } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { ArrowLeft, Paperclip, SendHorizonal, Check, CheckCheck } from 'lucide-react';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';

// This is the mock data for user profiles, which we'll keep for now to get avatars and names.
const chatUsers = [
  { id: '1', name: 'Alice', avatar: 'https://picsum.photos/100/100?random=1' },
  { id: '2', name: 'Bob', avatar: 'https://picsum.photos/100/100?random=2' },
  { id: '3', name: 'Charlie', avatar: 'https://picsum.photos/100/100?random=3' },
  { id: '4', name: 'Diana', avatar: 'https://picsum.photos/100/100?random=4' },
];


export default function ChatPage({ params }: { params: { chatId: string } }) {
  const { chatId } = use(Promise.resolve(params));
  const { chats, addMessage, markChatAsRead } = useAuth();
  
  const chatInfo = chatUsers.find(c => c.id === chatId);
  const currentChat = chats[chatId];
  const messages = currentChat ? currentChat.messages : [];

  const [newMessage, setNewMessage] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  
  useEffect(() => {
    // When the component mounts, mark the chat as read.
    markChatAsRead(chatId);
  }, [chatId, markChatAsRead]);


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
      // Reset the input value so the same file can be selected again
      e.target.value = '';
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
            <p className="text-xs text-muted-foreground">Online</p>
          </div>
        </div>
      </header>
      <div className="flex-1 overflow-y-auto bg-muted/20">
        <ScrollArea className="h-full p-4">
          <div className="space-y-4">
              {messages.map(message => (
                  <div key={message.id} className={cn("flex w-max max-w-[75%] flex-col gap-2 rounded-lg px-3 py-2 text-sm", message.self ? "ml-auto bg-primary text-primary-foreground" : "bg-muted")}>
                      {!message.self && <p className="font-bold">{message.sender}</p>}
                      <p>{message.content}</p>
                      <div className={cn("flex items-center gap-2 self-end", message.self ? "text-primary-foreground/80" : "text-muted-foreground")}>
                        <span className="text-xs">{message.timestamp}</span>
                        {message.self && (
                           message.read ? <CheckCheck className="h-4 w-4" /> : <Check className="h-4 w-4" />
                        )}
                      </div>
                  </div>
              ))}
          </div>
        </ScrollArea>
      </div>
      <footer className="p-3 border-t shrink-0 bg-background">
        <form onSubmit={handleSendMessage} className="relative">
          <Input 
            placeholder="Type a message..." 
            className="pr-24"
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
