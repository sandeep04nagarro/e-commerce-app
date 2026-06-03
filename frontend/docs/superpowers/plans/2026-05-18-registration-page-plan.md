# Registration Page Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a fully working `/register` page with auto-login and redirect to home.

**Architecture:** New Next.js client component at `app/register/page.tsx` mirroring the existing login page pattern. Uses existing `useAuthStore.register()` followed by `useAuthStore.login()` for auto-login flow. No backend changes needed.

**Tech Stack:** Next.js (App Router), React, Zustand (auth store), shadcn/ui components

---

## File Map

| File | Action | Responsibility |
|------|--------|----------------|
| `app/register/page.tsx` | Create | Registration page with form, validation, and auto-login flow |

That's it. Only one file to create. All dependencies (store, UI components, backend endpoint) already exist.

---

### Task 1: Create the Registration Page

**Files:**
- Create: `app/register/page.tsx`

- [ ] **Step 1: Create `app/register/page.tsx` with the full registration component**

Create the directory and file:

```bash
mkdir -p app/register
```

File content for `app/register/page.tsx`:

```tsx
'use client';

import { Suspense, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuthStore } from '@/lib/store/useAuthStore';
import { useToastStore } from '@/lib/store/useToastStore';

function RegisterForm() {
  const router = useRouter();

  const { register, login, isAuthenticated } = useAuthStore();
  const addToast = useToastStore((state) => state.addToast);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      router.push('/');
    }
  }, [isAuthenticated, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);

    await new Promise((resolve) => setTimeout(resolve, 500));

    const registered = await register(email, name, password);
    if (!registered) {
      setError('An account with this email already exists');
      addToast('Registration failed', 'error');
      setLoading(false);
      return;
    }

    const loggedIn = await login(email, password);
    if (loggedIn) {
      addToast('Account created successfully!', 'success');
    } else {
      addToast('Account created. Please sign in.', 'info');
      router.push('/login');
    }

    setLoading(false);
  };

  return (
    <Card className="w-full max-w-md">
      <CardHeader className="text-center">
        <CardTitle className="text-2xl">Create Account</CardTitle>
        <CardDescription>Sign up to get started</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
              {error}
            </div>
          )}

          <div>
            <label className="mb-1 block text-sm font-medium">Name</label>
            <Input
              type="text"
              placeholder="Your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">Email</label>
            <Input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">Password</label>
            <Input
              type="password"
              placeholder="At least 4 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={4}
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">Confirm Password</label>
            <Input
              type="password"
              placeholder="Re-enter your password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              minLength={4}
            />
          </div>

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Creating account...' : 'Sign Up'}
          </Button>
        </form>

        <div className="mt-6 text-center text-sm text-muted-foreground">
          Already have an account?{' '}
          <a href="/login" className="font-medium underline underline-offset-4">
            Sign in
          </a>
        </div>
      </CardContent>
    </Card>
  );
}

export default function RegisterPage() {
  return (
    <div className="flex min-h-[calc(100vh-200px)] items-center justify-center px-4">
      <Suspense fallback={<Card className="w-full max-w-md p-6">Loading...</Card>}>
        <RegisterForm />
      </Suspense>
    </div>
  );
}
```

- [ ] **Step 2: Verify the build compiles**

Run:
```bash
npx next build
```
Expected: Build completes successfully with no TypeScript errors.

- [ ] **Step 3: Commit**

```bash
git add app/register/page.tsx
git commit -m "feat: add registration page with auto-login"
```

---

## Self-Review

1. **Spec coverage:** All requirements covered — Name/Email/Password/Confirm Password fields, client-side validation (password match, min length), auto-login flow, redirect to home, error handling (user exists, mismatch), toast notifications, link to login page, same layout as login page.

2. **Placeholder scan:** None found. All code is complete.

3. **Type consistency:** Uses existing `useAuthStore` methods (`register(email, name, password)`, `login(email, password)`) and `useToastStore` exactly as defined in the codebase. UI components match existing imports from login page.
