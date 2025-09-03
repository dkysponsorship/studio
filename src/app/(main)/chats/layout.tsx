
'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Search } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

const chats = [
  { id: 1, name: 'Alice', lastMessage: 'See you tomorrow!', time: '10:42 AM', avatar: 'https://picsum.photos/100/100?random=1', dataAiHint: 'woman portrait' },
  { id: 2, name: 'Bob', lastMessage: 'Sounds good!', time: '9:30 AM', avatar: 'https://picsum.photos/100/100?random=2', dataAiHint: 'man portrait' },
  { id: 3, name: 'Charlie', lastMessage: 'Okay, thanks for the update.', time: 'Yesterday', avatar: 'https://picsum.photos/100/100?random=3', dataAiHint: 'person smiling' },
  { id: 4, name: 'Diana', lastMessage: 'You sent an image.', time: 'Yesterday', avatar: 'https://picsum.photos/100/100?random=4', dataAiHint: 'woman happy' },
];

export default function ChatsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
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
            {chats.map((chat) => (
              <Link
                href={`/chats/${chat.id}`}
                key={chat.id}
                className={cn(
                  "flex items-center p-3 hover:bg-muted/50 cursor-pointer transition-colors border-b border-border/50",
                  pathname === `/chats/${chat.id}` && 'bg-muted'
                  )}
              >
                <Avatar className="h-12 w-12 mr-4">
                  <AvatarImage src={chat.avatar} alt={chat.name} data-ai-hint={chat.dataAiHint} />
                  <AvatarFallback>{chat.name[0]}</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="flex justify-between">
                    <h3 className="font-semibold">{chat.name}</h3>
                    <p className="text-xs text-muted-foreground">{chat.time}</p>
                  </div>
                  <p className="text-sm text-muted-foreground truncate">{chat.lastMessage}</p>
                </div>
              </Link>
            ))}
          </div>
        </ScrollArea>
      </aside>
      <main className="flex-1 flex flex-col">{children}</main>
    </div>
  );
}
