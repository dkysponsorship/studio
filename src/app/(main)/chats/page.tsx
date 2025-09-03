import { Card, CardContent } from '@/components/ui/card';
import { MessageCircleDashed } from 'lucide-react';

export default function ChatsPage() {
  return (
    <main className="hidden md:flex flex-1 flex-col items-center justify-center bg-muted/20">
      <Card className="w-full max-w-md text-center shadow-none border-none bg-transparent">
        <CardContent className="p-10 flex flex-col items-center justify-center">
          <MessageCircleDashed className="w-20 h-20 text-muted-foreground/50 mb-4" />
          <h2 className="text-xl font-semibold text-foreground">Welcome to ChirpChat</h2>
          <p className="text-muted-foreground mt-2">Select a chat to start messaging.</p>
        </CardContent>
      </Card>
    </main>
  );
}
