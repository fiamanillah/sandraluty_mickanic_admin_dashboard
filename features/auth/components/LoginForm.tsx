'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Form, FormControl, FormField, FormItem,
  FormLabel, FormMessage,
} from '@/components/ui/form';

import { useLoginMutation } from '../authApi';
import { loginSchema, type LoginFormValues } from '../authSchemas';
import { useAuth } from '../hooks/useAuth';

const ALLOWED_ROLES = ['ADMIN', 'SUPER_ADMIN'];
export function LoginForm() {
  const router = useRouter();
  const [login, { isLoading }] = useLoginMutation();
  const { logout } = useAuth();

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (values: LoginFormValues) => {
    try {
      const { data } = await login(values).unwrap();
      const role = data?.user?.role;
      if (!ALLOWED_ROLES.includes(role)) {
        await logout();
        toast.error('Access denied. This portal is for admins only.');
        return;
      }
      window.location.href = '/overview';
      toast.success('Welcome back!');
      // Force hard redirect to ensure cookies and server states are perfectly synched
    } catch (err: any) {
      console.error('Login error:', err);
      toast.error(err?.data?.message ?? 'Login failed. Please try again.');
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">

        <FormField control={form.control} name="email" render={({ field }) => (
          <FormItem>
            <FormLabel>Email</FormLabel>
            <FormControl>
              <Input type="email" placeholder="you@example.com" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )} />

        <FormField control={form.control} name="password" render={({ field }) => (
          <FormItem>
            <FormLabel>Password</FormLabel>
            <FormControl>
              <Input type="password" placeholder="••••••••" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )} />

        <div className="flex justify-end">
          <a href="/forgot-password" className="text-sm text-muted-foreground hover:text-primary">
            Forgot password?
          </a>
        </div>

        <Button type="submit" className="w-full" disabled={isLoading}>
          {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Sign In
        </Button>

      </form>
    </Form>
  );
}