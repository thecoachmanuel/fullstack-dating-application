'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import {
  Heart,
  MessageCircle,
  Share2,
  Music,
  Plus,
  Volume2,
  VolumeX,
  Sparkles,
  ChevronUp,
  ChevronDown,
} from 'lucide-react';

export default function ReelsPage() {
  const { currentUser } = useAuth();
  const [reels, setReels] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isMuted, setIsMuted] = useState(true);
  const [loading, setLoading] = useState(true);
  const [commentDrawerOpen, setCommentDrawerOpen] = useState(false);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');

  const videoRefs = useRef([]);

  const fetchReels = async () => {
    try {
      const res = await fetch('/api/reels');
      if (res.ok) {
        const data = await res.json();
        setReels(data.reels || []);
      }
    } catch (e) {
      console.error('Fetch reels error:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReels();
  }, []);

  // Track view when reel index changes
  useEffect(() => {
    if (reels[currentIndex]) {
      const currentReel = reels[currentIndex];
      fetch(`/api/reels/${currentReel._id}/view`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ watchTime: 8 }),
      }).catch(() => {});
    }
  }, [currentIndex, reels]);

  const handleLike = async (reelId) => {
    try {
      const res = await fetch(`/api/reels/${reelId}/like`, { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        setReels(
          reels.map((r) =>
            r._id === reelId
              ? {
                  ...r,
                  likesCount: data.likesCount,
                  likes: data.isLiked
                    ? [...(r.likes || []), currentUser?._id]
                    : (r.likes || []).filter((id) => id !== currentUser?._id),
                }
              : r
          )
        );
      }
    } catch (err) {
      console.error('Like error:', err);
    }
  };

  const nextReel = () => {
    if (currentIndex < reels.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    }
  };

  const prevReel = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  };

  const currentReel = reels[currentIndex];

  return (
    <div className="relative h-[calc(100vh-64px)] max-w-md mx-auto bg-black overflow-hidden flex items-center justify-center">
      {/* Upload Reel Floating Button */}
      <Link
        href="/reels/upload"
        className="absolute top-4 right-4 z-40 p-3 rounded-full bg-pink-500 text-white shadow-xl shadow-pink-500/40 hover:scale-110 transition-transform"
        title="Upload Reel"
      >
        <Plus className="w-5 h-5" />
      </Link>

      {/* Navigation Arrows for Desktop */}
      <div className="hidden sm:flex flex-col gap-3 absolute right-3 top-1/2 -translate-y-1/2 z-40">
        <button
          onClick={prevReel}
          disabled={currentIndex === 0}
          className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white disabled:opacity-30 backdrop-blur-md"
        >
          <ChevronUp className="w-5 h-5" />
        </button>
        <button
          onClick={nextReel}
          disabled={currentIndex === reels.length - 1}
          className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white disabled:opacity-30 backdrop-blur-md"
        >
          <ChevronDown className="w-5 h-5" />
        </button>
      </div>

      {loading ? (
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-pink-500/20 border-t-pink-500 rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm text-gray-400">Loading reels...</p>
        </div>
      ) : !currentReel ? (
        <div className="text-center p-6">
          <p className="text-gray-400 mb-4">No reels found yet.</p>
          <Link href="/reels/upload" className="gradient-btn py-2 px-5 text-sm font-bold">
            Upload the first Reel
          </Link>
        </div>
      ) : (
        <div className="relative w-full h-full">
          {/* Video Player */}
          <video
            key={currentReel._id}
            src={currentReel.videoUrl}
            autoPlay
            loop
            muted={isMuted}
            playsInline
            className="w-full h-full object-cover"
            onClick={() => setIsMuted(!isMuted)}
          />

          {/* Mute Toggle Icon overlay */}
          <button
            onClick={() => setIsMuted(!isMuted)}
            className="absolute top-4 left-4 z-30 p-2.5 rounded-full bg-black/50 text-white backdrop-blur-md"
          >
            {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
          </button>

          {/* Right Action Icons Column */}
          <div className="absolute right-4 bottom-24 z-30 flex flex-col items-center gap-5">
            {/* Creator Profile Avatar */}
            <Link
              href={`/profile/${currentReel.creatorId?._id}`}
              className="w-11 h-11 rounded-full overflow-hidden border-2 border-pink-500 shadow-lg relative group"
            >
              <img
                src={currentReel.creatorId?.photos?.[0] || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200'}
                alt={currentReel.creatorId?.name}
                className="w-full h-full object-cover"
              />
            </Link>

            {/* Like */}
            <button
              onClick={() => handleLike(currentReel._id)}
              className="flex flex-col items-center gap-1 group"
            >
              <div className="p-3 rounded-full bg-black/40 backdrop-blur-md text-white group-hover:scale-110 transition-transform">
                <Heart
                  className={`w-6 h-6 ${
                    currentReel.likes?.includes(currentUser?._id)
                      ? 'fill-pink-500 text-pink-500'
                      : 'text-white'
                  }`}
                />
              </div>
              <span className="text-xs font-bold text-white shadow-sm">
                {currentReel.likesCount || 0}
              </span>
            </button>

            {/* Comments */}
            <button
              onClick={() => setCommentDrawerOpen(true)}
              className="flex flex-col items-center gap-1 group"
            >
              <div className="p-3 rounded-full bg-black/40 backdrop-blur-md text-white group-hover:scale-110 transition-transform">
                <MessageCircle className="w-6 h-6" />
              </div>
              <span className="text-xs font-bold text-white shadow-sm">
                {currentReel.commentsCount || 0}
              </span>
            </button>

            {/* Share */}
            <button
              onClick={() => {
                if (navigator.share) {
                  navigator.share({
                    title: currentReel.caption,
                    url: window.location.href,
                  });
                }
              }}
              className="flex flex-col items-center gap-1 group"
            >
              <div className="p-3 rounded-full bg-black/40 backdrop-blur-md text-white group-hover:scale-110 transition-transform">
                <Share2 className="w-6 h-6" />
              </div>
              <span className="text-xs font-bold text-white shadow-sm">Share</span>
            </button>
          </div>

          {/* Bottom Info Overlay */}
          <div className="absolute left-0 right-16 bottom-6 z-30 p-4 bg-gradient-to-t from-black/90 via-black/40 to-transparent">
            <Link
              href={`/profile/${currentReel.creatorId?._id}`}
              className="flex items-center gap-2 mb-2 w-fit"
            >
              <span className="font-extrabold text-white text-base hover:underline">
                @{currentReel.creatorId?.username || currentReel.creatorId?.name}
              </span>
              {currentReel.creatorId?.isVerified && (
                <Sparkles className="w-4 h-4 text-blue-400 fill-blue-400" />
              )}
            </Link>

            <p className="text-sm text-gray-200 line-clamp-2 mb-2">{currentReel.caption}</p>

            <div className="flex items-center gap-2 text-xs text-pink-300 font-semibold">
              <Music className="w-3.5 h-3.5 animate-spin" />
              <span className="truncate">{currentReel.musicTitle || 'Original Audio'}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
