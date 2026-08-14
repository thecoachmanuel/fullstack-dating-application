'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { Heart, Flame, Shield, Sparkles, MessageCircle, Video, ArrowRight } from 'lucide-react';

export default function HomePage() {
  const { currentUser, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && currentUser) {
      router.push('/feed');
    }
  }, [currentUser, loading, router]);

  if (loading) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center">
        <div className="w-12 h-12 rounded-full border-4 border-pink-500/20 border-t-pink-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden">
      {/* Background Glow Blobs */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-pink-500/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 -right-40 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl pointer-events-none" />

      {/* Hero Section */}
      <div className="max-w-6xl mx-auto px-4 pt-16 pb-24 sm:pt-24 sm:pb-32 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-pink-500/10 border border-pink-500/30 text-pink-400 text-sm font-semibold mb-8 animate-float">
          <Sparkles className="w-4 h-4" />
          <span>The Next Generation Social & Dating Super App</span>
        </div>

        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white mb-6 leading-tight">
          Connect, Match & Share <br />
          <span className="gradient-text">Without Limits</span>
        </h1>

        <p className="text-lg sm:text-xl text-gray-300 max-w-2xl mx-auto mb-10">
          Meet fascinating people across Europe and beyond. Experience AI-powered discovery, high-def video calling, short-form reels, instant messaging, and a trusted peer marketplace.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 max-w-md mx-auto">
          <Link
            href="/signup"
            className="w-full sm:w-auto gradient-btn text-base py-3.5 px-8 font-bold flex items-center justify-center gap-2 group"
          >
            Get Started Free
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </Link>
          <Link
            href="/login"
            className="w-full sm:w-auto secondary-btn text-base py-3.5 px-8 font-semibold"
          >
            Sign In
          </Link>
        </div>

        {/* Feature Highlights Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-24 text-left">
          <div className="glass-panel p-6 border border-white/10 hover:border-pink-500/30 transition-all hover:scale-105">
            <div className="w-12 h-12 rounded-xl bg-pink-500/20 text-pink-400 flex items-center justify-center mb-4">
              <Heart className="w-6 h-6 fill-pink-400/20" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Smart Matchmaking</h3>
            <p className="text-sm text-gray-400">Discover compatible singles matched to your vibe and interests.</p>
          </div>

          <div className="glass-panel p-6 border border-white/10 hover:border-purple-500/30 transition-all hover:scale-105">
            <div className="w-12 h-12 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center mb-4">
              <Video className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Reels & Short Video</h3>
            <p className="text-sm text-gray-400">Create, upload, and explore captivating vertical reels from the community.</p>
          </div>

          <div className="glass-panel p-6 border border-white/10 hover:border-indigo-500/30 transition-all hover:scale-105">
            <div className="w-12 h-12 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center mb-4">
              <MessageCircle className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">View-Once Messaging</h3>
            <p className="text-sm text-gray-400">Send self-destructing media, voice notes, and virtual gifts with full privacy.</p>
          </div>

          <div className="glass-panel p-6 border border-white/10 hover:border-emerald-500/30 transition-all hover:scale-105">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center mb-4">
              <Shield className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Verified Community</h3>
            <p className="text-sm text-gray-400">KYC-verified badges and built-in wallet security for fraud-free interactions.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
