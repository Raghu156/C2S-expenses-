'use client';

import React, { useState } from 'react';
import {
  signInWithEmailAndPassword,
  signInWithPopup,
  User,
} from 'firebase/auth';
import { Lock, LogIn, ShieldCheck } from 'lucide-react';
import { auth, googleProvider } from '@/lib/firebase';

interface AuthGateProps {
  user: User | null;
  loading: boolean;
  children: React.ReactNode;
}

export function AuthGate({ user, loading, children }: AuthGateProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-sm font-medium text-slate-600">
          Verifying authorization...
        </div>
      </div>
    );
  }

  if (user) {
    const adminUid = process.env.NEXT_PUBLIC_ADMIN_UID;
    if (adminUid && adminUid !== 'your_authorized_firebase_uid' && user.uid !== adminUid) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
          <div className="max-w-md w-full bg-white border border-red-200 rounded-lg p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-red-700">
              Unauthorized Account
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Signed in as <span className="font-mono">{user.email}</span> (User identifier:{' '}
              <span className="font-mono text-xs">{user.uid}</span>), which does not match the authorized Chief Investigator user identifier.
            </p>
            <button
              onClick={() => auth?.signOut()}
              className="mt-4 w-full py-2 px-4 bg-slate-900 text-white text-sm font-medium rounded-md hover:bg-slate-800"
            >
              Sign Out
            </button>
          </div>
        </div>
      );
    }
    return <>{children}</>;
  }

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth) return;
    setError(null);
    setSubmitting(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Sign-in failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleLogin = async () => {
    if (!auth) return;
    setError(null);
    setSubmitting(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Google sign-in failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <div className="max-w-md w-full bg-white border border-slate-200 rounded-lg shadow-sm p-6">
        <div className="flex items-center gap-2.5 text-slate-900">
          <div className="p-2 bg-slate-900 text-white rounded-md">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold leading-tight">
              Chips to Startup Expense Tracker
            </h1>
            <p className="text-xs text-slate-500">
              Electronic Device, Circuit and System Design Laboratory, Parala Maharaja Engineering College, Berhampur • Chief Investigator: Doctor Raghunandan Swain • Co-Investigator: Doctor Dinesh Kumar Dash
            </p>
          </div>
        </div>

        <p className="mt-4 text-sm text-slate-600">
          Sign in with your authorized Chief Investigator credentials to access and manage the
          Chips to Startup grant ledger.
        </p>

        {error && (
          <div className="mt-3 p-2.5 text-xs bg-red-50 border border-red-200 text-red-700 rounded">
            {error}
          </div>
        )}

        <form onSubmit={handleEmailLogin} className="mt-4 space-y-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ci@pmec.ac.in"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-900"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-900"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full flex items-center justify-center gap-2 py-2 px-4 bg-slate-900 text-white text-sm font-medium rounded-md hover:bg-slate-800 disabled:opacity-50"
          >
            <Lock className="w-4 h-4" />
            {submitting ? 'Signing in...' : 'Sign In with Email'}
          </button>
        </form>

        <div className="my-4 flex items-center gap-2">
          <div className="flex-1 h-px bg-slate-200" />
          <span className="text-xs text-slate-400 uppercase">or</span>
          <div className="flex-1 h-px bg-slate-200" />
        </div>

        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={submitting}
          className="w-full flex items-center justify-center gap-2 py-2 px-4 bg-white border border-slate-300 text-slate-800 text-sm font-medium rounded-md hover:bg-slate-50 disabled:opacity-50"
        >
          <LogIn className="w-4 h-4" />
          Sign In with Google
        </button>
      </div>
    </div>
  );
}
