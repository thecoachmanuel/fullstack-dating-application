'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Heart } from 'lucide-react';

export default function ConfirmLoginPage() {
  const { currentUser, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (currentUser) {
        router.push('/feed');
      } else {
        router.push('/login');
      }
    }
  }, [currentUser, loading, router]);

  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center text-center p-4">
      <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-pink-500 to-purple-500 flex items-center justify-center mb-4 shadow-xl shadow-pink-500/30 animate-pulse">
        <Heart className="w-8 h-8 text-white fill-white" />
      </div>
      <h2 className="text-xl font-bold text-white mb-2">Verifying Session...</h2>
      <p className="text-sm text-gray-400">Please wait while we log you in securely.</p>
    </div>
  );
}
