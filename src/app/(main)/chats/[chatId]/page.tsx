
'use client';

import { useState, use, useRef } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { ArrowLeft, Paperclip, SendHorizonal } from 'lucide-react';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';


// Mock data, in a real app this would come from an API
const chats = [
  { id: 1, name: 'Alice', avatar: 'https://picsum.photos/100/100?random=1' },
  { id: 2, name: 'Bob', avatar: 'https://picsum.photos/100/100?random=2' },
  { id: 3, name: 'Charlie', avatar: 'https://picsum.photos/100/100?random=3' },
  { id: 4, name: 'Diana', avatar: 'https://picsum.photos/100/100?random=4' },
];

const initialMessages = [
    { id: 1, sender: 'Alice', content: 'Hey, how are you?', timestamp: '10:30 AM', self: false },
    { id: 2, sender: 'Self', content: 'I am good, thanks for asking! How about you?', timestamp: '10:31 AM', self: true },
    { id: 3, sender: 'Alice', content: 'Doing great! Just working on the new project.', timestamp: '10:32 AM', self: false },
    { id: 4, sender: 'Self', content: 'That sounds exciting! I saw the designs, they look amazing.', timestamp: '10:33 AM', self: true },
    { id: 5, sender: 'Alice', content: 'Thanks! I am glad you like them.', timestamp: '10:34 AM', self: false },
    { id: 6, sender: 'Alice', content: 'See you tomorrow!', timestamp: '10:42 AM', self: false },
];


export default function ChatPage({ params }: { params: { chatId: string } }) {
  const { chatId } = use(Promise.resolve(params));
  const chat = chats.find(c => c.id.toString() === chatId);
  const [messages, setMessages] = useState(initialMessages);
  const [newMessage, setNewMessage] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  if (!chat) {
    return <div className="flex-1 flex items-center justify-center">Chat not found.</div>;
  }

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (newMessage.trim() === '') return;

    const newMsg = {
        id: messages.length + 1,
        sender: 'Self',
        content: newMessage.trim(),
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        self: true,
    };

    setMessages([...messages, newMsg]);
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
            <AvatarImage src={chat.avatar} alt={chat.name} />
            <AvatarFallback>{chat.name[0]}</AvatarFallback>
          </Avatar>
          <div>
            <h2 className="font-semibold text-lg">{chat.name}</h2>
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
                      <p className={cn("text-xs self-end", message.self ? "text-primary-foreground/80" : "text-muted-foreground")}>{message.timestamp}</p>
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
