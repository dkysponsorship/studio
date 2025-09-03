
'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Search } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';

const chatUsers = [
  { id: 1, name: 'Alice', avatar: 'https://picsum.photos/100/100?random=1', dataAiHint: 'woman portrait' },
  { id: 2, name: 'Bob', avatar: 'https://picsum.photos/100/100?random=2', dataAiHint: 'man portrait' },
  { id: 3, name: 'Charlie', avatar: 'https://picsum.photos/100/100?random=3', dataAiHint: 'person smiling' },
  { id: 4, name: 'Diana', avatar: 'https://picsum.photos/100/100?random=4', dataAiHint: 'woman happy' },
];

export default function ChatsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { chats } = useAuth();
  const isChatPage = pathname.includes('/chats/') && pathname.length > '/chats/'.length;

  return (
    <div className="flex h-full bg-background text-foreground">
      <aside className={cn(
        "w-full md:w-1/3 lg:w-1/4 flex-col border-r border-border h-full",
        isChatPage ? 'hidden md:flex' : 'flex'
      )}>
        <header className="p-4 border-b border-border">
          <h1 className="font-headline text-2xl font-bold">Chats</h1>
          <div className="relative mt-2">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input placeholder="Search chats..." className="pl-10" />
          </div>
        </header>
        <ScrollArea className="flex-1">
          <div className="flex flex-col">
            {chatUsers.map((chatUser) => {
              const chat = chats[chatUser.id.toString()];
              const lastMessage = chat?.messages[chat.messages.length - 1];
              const hasUnread = chat?.messages.some(m => !m.self && !m.read);

              return (
              <Link
                href={`/chats/${chatUser.id}`}
                key={chatUser.id}
                className={cn(
                  "flex items-center p-3 hover:bg-muted/50 cursor-pointer transition-colors border-b border-border/50",
                  pathname === `/chats/${chatUser.id}` && 'bg-muted'
                  )}
              >
                <Avatar className="h-12 w-12 mr-4">
                  <AvatarImage src={chatUser.avatar} alt={chatUser.name} data-ai-hint={chatUser.dataAiHint} />
                  <AvatarFallback>{chatUser.name[0]}</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="flex justify-between">
                    <h3 className="font-semibold">{chatUser.name}</h3>
                    {lastMessage && <p className="text-xs text-muted-foreground">{lastMessage.timestamp}</p>}
                  </div>
                  <div className="flex justify-between items-center">
                    <p className={cn("text-sm text-muted-foreground truncate", hasUnread && "font-bold text-foreground")}>
                      {lastMessage ? (lastMessage.self ? `You: ${lastMessage.content}` : lastMessage.content) : "No messages yet"}
                    </p>
                    {hasUnread && <span className="h-2.5 w-2.5 rounded-full bg-primary shrink-0 ml-2" />}
                  </div>
                </div>
              </Link>
            )})}
          </div>
        </ScrollArea>
      </aside>
      <main className="flex-1 flex flex-col">{children}</main>
    </div>
  );
}
