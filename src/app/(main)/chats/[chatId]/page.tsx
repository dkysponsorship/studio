'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { ArrowLeft, Paperclip, SendHorizonal, Phone, Video } from 'lucide-react';
import Link from 'next/link';

// Mock data, in a real app this would come from an API
const chats = [
  { id: 1, name: 'Alice', avatar: 'https://picsum.photos/100/100?random=1' },
  { id: 2, name: 'Bob', avatar: 'https://picsum.photos/100/100?random=2' },
  { id: 3, name: 'Charlie', avatar: 'https://picsum.photos/100/100?random=3' },
  { id: 4, name: 'Diana', avatar: 'https://picsum.photos/100/100?random=4' },
];

const messages = [
    { id: 1, sender: 'Alice', content: 'Hey, how are you?', timestamp: '10:30 AM', self: false },
    { id: 2, sender: 'Self', content: 'I am good, thanks for asking! How about you?', timestamp: '10:31 AM', self: true },
    { id: 3, sender: 'Alice', content: 'Doing great! Just working on the new project.', timestamp: '10:32 AM', self: false },
    { id: 4, sender: 'Self', content: 'That sounds exciting! I saw the designs, they look amazing.', timestamp: '10:33 AM', self: true },
    { id: 5, sender: 'Alice', content: 'Thanks! I am glad you like them.', timestamp: '10:34 AM', self: false },
    { id: 6, sender: 'Alice', content: 'See you tomorrow!', timestamp: '10:42 AM', self: false },
];


export default function ChatPage({ params }: { params: { chatId: string } }) {
  const chat = chats.find(c => c.id.toString() === params.chatId);

  if (!chat) {
    return <div className="flex-1 flex items-center justify-center">Chat not found.</div>;
  }
  
  return (
    <main className="flex flex-1 flex-col h-[calc(100vh_-_4rem)] md:h-screen">
      <header className="flex items-center justify-between p-3 border-b">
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
        <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon">
                <Phone className="h-5 w-5" />
            </Button>
            <Button variant="ghost" size="icon">
                <Video className="h-5 w-5" />
            </Button>
        </div>
      </header>
      <ScrollArea className="flex-1 p-4 bg-muted/20">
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
      <footer className="p-3 border-t">
        <div className="relative">
          <Input placeholder="Type a message..." className="pr-24" />
          <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center">
            <Button variant="ghost" size="icon">
              <Paperclip className="h-5 w-5" />
            </Button>
            <Button variant="ghost" size="icon">
              <SendHorizonal className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </footer>
    </main>
  );
}
