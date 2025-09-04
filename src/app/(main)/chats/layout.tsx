
'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Search } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';
import type { Timestamp } from 'firebase/firestore';
import { formatDistanceToNowStrict } from 'date-fns';

export default function ChatsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { chats, friends } = useAuth(); // Use friends from auth context
  const isChatPage = pathname.includes('/chats/') && pathname.length > '/chats/'.length;
  
  // Combine friends and other potential chat partners if any
  const chatUsers = [...friends]; 

  const formatTimestamp = (timestamp: any) => {
    if (!timestamp) return '';
    if (typeof timestamp === 'string') return timestamp;
    if (timestamp?.toDate && typeof timestamp.toDate === 'function') {
      try {
        const date = timestamp.toDate();
        if(isNaN(date.getTime())) return '';
        return formatDistanceToNowStrict(date, { addSuffix: false })
          .replace('about ', '')
          .replace(' minutes', 'm')
          .replace(' minute', 'm')
          .replace(' hours', 'h')
          .replace(' hour', 'h')
          .replace(' days', 'd')
          .replace(' day', 'd')
          .replace(' months', 'mo')
          .replace(' month', 'mo')
          .replace(' years', 'y')
          .replace(' year', 'y')
          .replace(' seconds', 's')
          .replace(' second', 's');
      } catch (e) {
        return '';
      }
    }
    return '';
  };

  return (
    <div className="theme-chats flex h-full bg-background text-foreground">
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
              const chatId = chatUser.id.toString();
              const chat = chats[chatId];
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
                <div className="relative">
                  <Avatar className="h-12 w-12 mr-4">
                    <AvatarImage src={chatUser.avatar} alt={chatUser.name} data-ai-hint={chatUser.dataAiHint} />
                    <AvatarFallback>{chatUser.name[0]}</AvatarFallback>
                  </Avatar>
                  {chatUser.online && (
                    <div className="absolute bottom-0 right-4 h-3 w-3 rounded-full bg-green-500 border-2 border-background" />
                  )}
                </div>
                <div className="flex-1 overflow-hidden">
                  <div className="flex justify-between">
                    <h3 className="font-semibold">{chatUser.name}</h3>
                    {lastMessage && <p className="text-xs text-muted-foreground">{formatTimestamp(lastMessage.timestamp)}</p>}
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
