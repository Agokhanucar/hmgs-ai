import type { Metadata } from 'next';
import { Suspense } from 'react';
import { LoginForm } from '@/features/auth/components/LoginForm';

export const metadata: Metadata = { title: 'Giriş yap · HMGS AI' };

export default function LoginPage() {
  // useSearchParams (for ?next=) needs a Suspense boundary on statically rendered pages.
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
