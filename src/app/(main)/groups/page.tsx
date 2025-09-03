import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus } from 'lucide-react';
import Image from 'next/image';

const groups = [
  { id: 1, name: 'Design Team', members: 12, photo: 'https://picsum.photos/400/300?random=10', dataAiHint: 'team meeting' },
  { id: 2, name: 'Weekend Gamers', members: 5, photo: 'https://picsum.photos/400/300?random=11', dataAiHint: 'video games' },
  { id: 3, name: 'Family Chat', members: 8, photo: 'https://picsum.photos/400/300?random=12', dataAiHint: 'family dinner' },
];

export default function GroupsPage() {
  return (
    <div className="theme-groups flex flex-1 flex-col bg-background p-4 md:p-6 lg:p-8">
      <div className="mx-auto w-full max-w-6xl">
        <header className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="font-headline text-3xl font-bold text-foreground">Groups</h1>
            <p className="text-muted-foreground">Your communities and teams.</p>
          </div>
          <Button>
            <Plus className="mr-2 h-4 w-4" /> Create New Group
          </Button>
        </header>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {groups.map((group) => (
            <Card key={group.id} className="overflow-hidden shadow-lg hover:shadow-xl transition-shadow duration-300 flex flex-col">
              <CardHeader className="p-0 relative">
                <Image 
                  src={group.photo}
                  alt={group.name}
                  width={400}
                  height={300}
                  className="w-full h-32 object-cover"
                  data-ai-hint={group.dataAiHint}
                />
              </CardHeader>
              <CardContent className="p-4 flex-grow">
                <CardTitle className="text-lg">{group.name}</CardTitle>
                <CardDescription>{group.members} members</CardDescription>
              </CardContent>
              <CardFooter className="p-4 pt-0">
                <Button className="w-full" variant="secondary">Open Chat</Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
