'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ImagePlus, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import Image from 'next/image';
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/navigation';
import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { v4 as uuidv4 } from 'uuid';
import { storage } from '@/lib/firebase';

export default function UploadPage() {
  const [caption, setCaption] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const { addPost, user } = useAuth();
  const router = useRouter();

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageFile) {
      toast({
        title: 'No Image Selected',
        description: 'Please select an image to upload.',
        variant: 'destructive',
      });
      return;
    }
    if (!user) {
        toast({
            title: 'Not Authenticated',
            description: 'You must be logged in to create a post.',
            variant: 'destructive',
        });
        return;
    }

    setLoading(true);
    
    try {
        const imageId = uuidv4();
        const storageRef = ref(storage, `posts/${user.uid}/${imageId}`);
        
        await uploadBytes(storageRef, imageFile);
        const imageURL = await getDownloadURL(storageRef);

        await addPost({
            caption,
            image: imageURL,
            dataAiHint: 'user uploaded'
        });

        toast({
            title: 'Post Successful!',
            description: 'Your photo has been uploaded.',
        });
        
        // Redirect to profile page after upload
        router.push('/profile');

        // Reset form
        setCaption('');
        setImageFile(null);
        setImagePreview(null);

    } catch (error) {
        console.error("Error uploading post: ", error);
        toast({
            title: 'Upload Failed',
            description: 'There was an error creating your post. Please try again.',
            variant: 'destructive',
        });
    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="theme-upload flex flex-1 items-center justify-center bg-muted/20 p-4 md:p-6 lg:p-8">
      <Card className="w-full max-w-2xl shadow-xl">
        <CardHeader>
          <CardTitle className="font-headline text-3xl">Create a New Post</CardTitle>
          <CardDescription>Upload a photo and share it with your friends.</CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label>Photo</Label>
              <div className="relative flex h-64 w-full cursor-pointer items-center justify-center rounded-lg border-2 border-dashed border-border bg-muted/50 hover:border-primary">
                <Input
                  id="image-upload"
                  type="file"
                  className="absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0"
                  accept="image/*"
                  onChange={handleImageChange}
                  disabled={loading}
                />
                {imagePreview ? (
                  <Image
                    src={imagePreview}
                    alt="Image preview"
                    fill
                    className="rounded-lg object-cover"
                  />
                ) : (
                  <div className="text-center text-muted-foreground">
                    <ImagePlus className="mx-auto h-12 w-12" />
                    <p className="mt-2">Click or drag to upload an image</p>
                  </div>
                )}
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="caption">Caption</Label>
              <Textarea
                id="caption"
                placeholder="Write a caption for your post..."
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                rows={4}
                disabled={loading}
              />
            </div>
          </CardContent>
          <CardFooter>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Uploading...
                </>
              ) : (
                'Create Post'
              )}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
