
'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';

const dbSchema = z.object({
  dbHost: z.string().min(1, 'Host is required.'),
  dbUser: z.string().min(1, 'User is required.'),
  dbPassword: z.string().optional(),
  dbName: z.string().min(1, 'Database name is required.'),
});

const adminSchema = z.object({
  name: z.string().min(2, 'Name is required.'),
  username: z.string().min(3, 'Username is required.'),
  email: z.string().email('Invalid email address.'),
  password: z.string().min(8, 'Password must be at least 8 characters.'),
});

const formSchema = dbSchema.merge(adminSchema);

export default function SetupPage() {
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();
  const router = useRouter();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      dbHost: '127.0.0.1',
      dbUser: '',
      dbPassword: '',
      dbName: '',
      name: 'Admin',
      username: 'admin',
      email: '',
      password: '',
    },
  });

  const handleNextStep = async () => {
    const isValid = await form.trigger(['dbHost', 'dbUser', 'dbPassword', 'dbName']);
    if (isValid) {
      setStep(2);
    }
  };

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSubmitting(true);
    try {
      const response = await fetch('/api/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'An unknown error occurred.');
      }

      toast({
        title: 'Setup Complete!',
        description: 'Your application is configured. Redirecting to login...',
      });
      
      // Redirect to login page after a short delay
      setTimeout(() => {
        router.push('/login');
        // We also need to reload to make sure the server picks up the new .env config
        window.location.reload();
      }, 2000);

    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Setup Failed',
        description: error.message,
      });
      setIsSubmitting(false);
    }
  }

  return (
    <div className="w-full min-h-screen flex items-center justify-center bg-muted">
      <Card className="w-full max-w-2xl mx-4">
        <CardHeader>
          <CardTitle className="text-2xl font-headline">Application Setup</CardTitle>
          <CardDescription>
            {step === 1 ? 'First, let\'s set up your database connection.' : 'Great! Now create your admin account.'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <div className={step === 1 ? 'block' : 'hidden'}>
                <div className="space-y-4">
                  <FormField control={form.control} name="dbHost" render={({ field }) => ( <FormItem> <FormLabel>Database Host</FormLabel> <FormControl><Input {...field} /></FormControl> <FormMessage /> </FormItem> )} />
                  <FormField control={form.control} name="dbName" render={({ field }) => ( <FormItem> <FormLabel>Database Name</FormLabel> <FormControl><Input {...field} /></FormControl> <FormMessage /> </FormItem> )} />
                  <FormField control={form.control} name="dbUser" render={({ field }) => ( <FormItem> <FormLabel>Database User</FormLabel> <FormControl><Input {...field} /></FormControl> <FormMessage /> </FormItem> )} />
                  <FormField control={form.control} name="dbPassword" render={({ field }) => ( <FormItem> <FormLabel>Database Password</FormLabel> <FormControl><Input type="password" {...field} /></FormControl> <FormMessage /> </FormItem> )} />
                </div>
              </div>

              <div className={step === 2 ? 'block' : 'hidden'}>
                <div className="space-y-4">
                  <FormField control={form.control} name="name" render={({ field }) => ( <FormItem> <FormLabel>Admin Full Name</FormLabel> <FormControl><Input {...field} /></FormControl> <FormMessage /> </FormItem> )} />
                  <FormField control={form.control} name="username" render={({ field }) => ( <FormItem> <FormLabel>Admin Username</FormLabel> <FormControl><Input {...field} /></FormControl> <FormMessage /> </FormItem> )} />
                  <FormField control={form.control} name="email" render={({ field }) => ( <FormItem> <FormLabel>Admin Email</FormLabel> <FormControl><Input type="email" {...field} /></FormControl> <FormMessage /> </FormItem> )} />
                  <FormField control={form.control} name="password" render={({ field }) => ( <FormItem> <FormLabel>Admin Password</FormLabel> <FormControl><Input type="password" {...field} /></FormControl> <FormMessage /> </FormItem> )} />
                </div>
              </div>
              
              <div className="flex justify-between items-center pt-4">
                {step === 1 ? (
                  <Button type="button" onClick={handleNextStep}>Next</Button>
                ) : (
                  <>
                    <Button type="button" variant="outline" onClick={() => setStep(1)} disabled={isSubmitting}>Back</Button>
                    <Button type="submit" disabled={isSubmitting}>
                      {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      Finish Setup
                    </Button>
                  </>
                )}
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
