import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { UserSearch } from '@/components/UserSearch';
import { Check, X } from 'lucide-react';

const friends = [
  { id: 1, name: 'Alice', avatar: 'https://picsum.photos/100/100?random=1', dataAiHint: 'woman portrait' },
  { id: 2, name: 'Bob', avatar: 'https://picsum.photos/100/100?random=2', dataAiHint: 'man portrait' },
];

const requests = [
  { id: 3, name: 'Charlie', avatar: 'https://picsum.photos/100/100?random=3', dataAiHint: 'person smiling' },
  { id: 4, name: 'Diana', avatar: 'https://picsum.photos/100/100?random=4', dataAiHint: 'woman happy' },
];

export default function FriendsPage() {
  return (
    <div className="flex flex-1 flex-col bg-background p-4 md:p-6 lg:p-8">
      <div className="mx-auto w-full max-w-4xl">
        <header className="mb-8">
          <h1 className="font-headline text-3xl font-bold text-foreground">Friends</h1>
          <p className="text-muted-foreground">Manage your connections and find new friends.</p>
        </header>
        
        <Card className="mb-8 shadow-md">
          <CardHeader>
            <CardTitle>Find New Friends</CardTitle>
          </CardHeader>
          <CardContent>
            <UserSearch />
          </CardContent>
        </Card>

        <Tabs defaultValue="all-friends" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="all-friends">All Friends</TabsTrigger>
            <TabsTrigger value="friend-requests">Friend Requests</TabsTrigger>
          </TabsList>
          <TabsContent value="all-friends">
            <Card className="mt-4 shadow-md">
              <CardContent className="p-6 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {friends.map(friend => (
                  <div key={friend.id} className="flex flex-col items-center gap-2 rounded-lg border p-4 text-center">
                    <Avatar className="h-16 w-16">
                      <AvatarImage src={friend.avatar} alt={friend.name} data-ai-hint={friend.dataAiHint} />
                      <AvatarFallback>{friend.name[0]}</AvatarFallback>
                    </Avatar>
                    <span className="font-semibold text-foreground">{friend.name}</span>
                    <Button variant="secondary" size="sm" className="w-full">Message</Button>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="friend-requests">
            <Card className="mt-4 shadow-md">
              <CardContent className="p-0">
                <div className="space-y-2 p-4">
                {requests.map(request => (
                  <div key={request.id} className="flex items-center justify-between rounded-lg p-3 hover:bg-muted/50">
                    <div className="flex items-center gap-4">
                      <Avatar className="h-12 w-12">
                        <AvatarImage src={request.avatar} alt={request.name} data-ai-hint={request.dataAiHint} />
                        <AvatarFallback>{request.name[0]}</AvatarFallback>
                      </Avatar>
                      <span className="font-semibold text-foreground">{request.name}</span>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="icon" className="h-9 w-9 bg-green-100 dark:bg-green-900/50 hover:bg-green-200 text-green-700 dark:text-green-300">
                        <Check className="h-5 w-5" />
                      </Button>
                      <Button variant="outline" size="icon" className="h-9 w-9 bg-red-100 dark:bg-red-900/50 hover:bg-red-200 text-red-700 dark:text-red-300">
                        <X className="h-5 w-5" />
                      </Button>
                    </div>
                  </div>
                ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
