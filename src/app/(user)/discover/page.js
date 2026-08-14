'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import {
  Heart,
  X,
  Star,
  Sparkles,
  MapPin,
  MessageCircle,
  Award,
  Flame,
  Info,
  ChevronLeft,
  ChevronRight,
  Crown,
  Eye,
  Lock,
} from 'lucide-react';

export default function DiscoverPage() {
  const { currentUser, userProfile } = useAuth();
  const [candidates, setCandidates] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [matchedUser, setMatchedUser] = useState(null);

  // Who Liked You VIP state
  const [likesData, setLikesData] = useState({ locked: true, count: 0, users: [] });
  const [showWhoLikedModal, setShowWhoLikedModal] = useState(false);

  const fetchCandidates = async () => {
    try {
      const res = await fetch('/api/users');
      if (res.ok) {
        const data = await res.json();
        setCandidates(data.users || []);
        setCurrentIndex(0);
        setCurrentPhotoIndex(0);
      }
    } catch (err) {
      console.error('Fetch candidates error:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchLikesReceived = async () => {
    try {
      const res = await fetch('/api/users/likes-received');
      if (res.ok) {
        const data = await res.json();
        setLikesData(data);
      }
    } catch (err) {
      console.error('Fetch likes error:', err);
    }
  };

  useEffect(() => {
    fetchCandidates();
    fetchLikesReceived();
  }, []);

  const handleAction = async (type, target = null) => {
    const targetUser = target || candidates[currentIndex];
    if (!targetUser) return;

    if (type === 'like' || type === 'superlike') {
      try {
        const res = await fetch('/api/users/like', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ targetUserId: targetUser._id }),
        });

        if (res.ok) {
          const data = await res.json();
          if (data.isMatch) {
            setMatchedUser(targetUser);
          }
          fetchLikesReceived();
        }
      } catch (err) {
        console.error('Action error:', err);
      }
    }

    if (!target) {
      setCurrentIndex((prev) => prev + 1);
      setCurrentPhotoIndex(0);
    }
  };

  const currentCandidate = candidates[currentIndex];
  const isVipOrElite = userProfile?.subscriptionTier === 'vip' || userProfile?.subscriptionTier === 'elite';

  return (
    <div className="max-w-md mx-auto px-4 py-4 min-h-[85vh] flex flex-col justify-between">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Heart className="w-6 h-6 text-pink-500 fill-pink-500" />
          <h1 className="text-xl font-extrabold text-white">Dating Discover</h1>
        </div>

        <div className="flex items-center gap-2">
          {/* Who Liked You Button / Badge */}
          <button
            onClick={() => setShowWhoLikedModal(true)}
            className={`flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full border transition-all ${
              isVipOrElite
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 hover:bg-amber-500/30'
                : 'bg-pink-500/10 text-pink-400 border-pink-500/30 hover:bg-pink-500/20'
            }`}
          >
            {isVipOrElite ? <Crown className="w-3.5 h-3.5 text-amber-400" /> : <Lock className="w-3.5 h-3.5" />}
            <span>Liked You ({likesData.count})</span>
          </button>

          <Link
            href="/conversations"
            className="flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-gray-300 hover:text-white"
          >
            <MessageCircle className="w-3.5 h-3.5 text-pink-400" />
            Matches
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="flex-1 flex flex-col items-center justify-center">
          <div className="w-12 h-12 rounded-full border-4 border-pink-500/20 border-t-pink-500 animate-spin mb-4" />
          <p className="text-sm text-gray-400">Finding your ideal matches...</p>
        </div>
      ) : !currentCandidate ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center glass-panel p-8 border border-white/10 my-auto">
          <div className="w-16 h-16 rounded-full bg-pink-500/20 text-pink-400 flex items-center justify-center mb-4">
            <Sparkles className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold text-white mb-2">You're All Caught Up!</h2>
          <p className="text-sm text-gray-400 mb-6">
            There are no more new profiles in your area right now. Check back soon or broaden your search preferences.
          </p>
          <button onClick={fetchCandidates} className="gradient-btn py-2 px-6 text-sm font-bold">
            Refresh Candidates
          </button>
        </div>
      ) : (
        <div className="flex-1 flex flex-col justify-between">
          {/* Dating Card */}
          <div className="relative rounded-3xl overflow-hidden glass-panel border border-white/15 shadow-2xl h-[520px] flex flex-col justify-end">
            {/* Background Photos */}
            {currentCandidate.photos?.length > 0 ? (
              <img
                src={currentCandidate.photos[currentPhotoIndex] || currentCandidate.photos[0]}
                alt={currentCandidate.name}
                className="absolute inset-0 w-full h-full object-cover"
              />
            ) : (
              <div className="absolute inset-0 bg-gradient-to-tr from-pink-900 via-purple-950 to-gray-900 flex items-center justify-center">
                <Heart className="w-20 h-20 text-pink-500/40" />
              </div>
            )}

            {/* Photo Indicators */}
            {currentCandidate.photos?.length > 1 && (
              <div className="absolute top-3 left-3 right-3 flex gap-1 z-20">
                {currentCandidate.photos.map((_, i) => (
                  <div
                    key={i}
                    className={`h-1 flex-1 rounded-full transition-all ${
                      i === currentPhotoIndex ? 'bg-white' : 'bg-white/30'
                    }`}
                  />
                ))}
              </div>
            )}

            {/* Photo Navigation Touch Areas */}
            {currentCandidate.photos?.length > 1 && (
              <>
                <button
                  onClick={() =>
                    setCurrentPhotoIndex((prev) =>
                      prev > 0 ? prev - 1 : currentCandidate.photos.length - 1
                    )
                  }
                  className="absolute left-0 top-0 bottom-24 w-1/3 z-10 opacity-0"
                />
                <button
                  onClick={() =>
                    setCurrentPhotoIndex((prev) =>
                      prev < currentCandidate.photos.length - 1 ? prev + 1 : 0
                    )
                  }
                  className="absolute right-0 top-0 bottom-24 w-1/3 z-10 opacity-0"
                />
              </>
            )}

            {/* Gradient Overlay & Profile Info */}
            <div className="relative z-20 p-5 bg-gradient-to-t from-black via-black/70 to-transparent">
              <div className="flex items-center gap-2 mb-1">
                <h2 className="text-2xl font-extrabold text-white">{currentCandidate.name}</h2>
                <span className="text-2xl font-bold text-gray-300">
                  {currentCandidate.age || 24}
                </span>
                {currentCandidate.isVerified && (
                  <Sparkles className="w-5 h-5 text-blue-400 fill-blue-400" title="Verified Profile" />
                )}
                {currentCandidate.subscriptionTier === 'elite' && (
                  <Award className="w-5 h-5 text-amber-400" title="Elite Member" />
                )}
              </div>

              {(currentCandidate.location?.city || currentCandidate.location?.country) && (
                <div className="flex items-center gap-1 text-xs text-gray-300 mb-2">
                  <MapPin className="w-3.5 h-3.5 text-pink-400" />
                  <span>
                    {currentCandidate.location.city}, {currentCandidate.location.country}
                  </span>
                </div>
              )}

              {currentCandidate.bio && (
                <p className="text-xs text-gray-200 line-clamp-2 mb-3 leading-relaxed">
                  {currentCandidate.bio}
                </p>
              )}

              {/* Interests Badges */}
              {currentCandidate.interests?.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {currentCandidate.interests.slice(0, 4).map((interest, i) => (
                    <span
                      key={i}
                      className="px-2.5 py-0.5 rounded-full bg-white/15 backdrop-blur-md text-[11px] text-white font-medium border border-white/10"
                    >
                      {interest}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Action Swipe Buttons */}
          <div className="flex items-center justify-center gap-6 py-4">
            <button
              onClick={() => handleAction('pass')}
              className="w-14 h-14 rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-gray-300 hover:text-red-400 hover:scale-110 active:scale-95 transition-all shadow-lg"
              title="Pass"
            >
              <X className="w-7 h-7" />
            </button>

            <button
              onClick={() => handleAction('superlike')}
              className="w-12 h-12 rounded-full bg-blue-500/20 border border-blue-500/40 flex items-center justify-center text-blue-400 hover:scale-110 active:scale-95 transition-all shadow-lg"
              title="Super Like"
            >
              <Star className="w-6 h-6 fill-blue-400" />
            </button>

            <button
              onClick={() => handleAction('like')}
              className="w-16 h-16 rounded-full bg-gradient-to-tr from-pink-500 to-purple-600 flex items-center justify-center text-white hover:scale-110 active:scale-95 transition-all shadow-xl shadow-pink-500/40"
              title="Like"
            >
              <Heart className="w-8 h-8 fill-white" />
            </button>
          </div>
        </div>
      )}

      {/* Who Liked You Modal */}
      {showWhoLikedModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-panel p-6 max-w-md w-full border border-white/10 shadow-2xl rounded-3xl">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Crown className="w-5 h-5 text-amber-400" />
                <h3 className="font-bold text-white text-base">Who Liked You</h3>
              </div>
              <button
                onClick={() => setShowWhoLikedModal(false)}
                className="text-gray-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            {likesData.locked ? (
              <div className="text-center py-6">
                <div className="w-16 h-16 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center mx-auto mb-3">
                  <Lock className="w-8 h-8" />
                </div>
                <h4 className="text-lg font-bold text-white mb-1">
                  {likesData.count} People Liked You!
                </h4>
                <p className="text-xs text-gray-300 mb-6 max-w-xs mx-auto">
                  Upgrade to <strong className="text-amber-400">VIP Gold</strong> or <strong className="text-purple-400">Elite Super VIP</strong> to see everyone who swiped right on you and match instantly!
                </p>
                <Link
                  href="/subscriptions"
                  className="gradient-btn w-full py-3 text-xs font-bold block"
                >
                  👑 Upgrade to VIP Gold ($19.99/mo)
                </Link>
              </div>
            ) : likesData.users.length === 0 ? (
              <div className="text-center py-8 text-xs text-gray-400">
                No new pending likes right now. Keep swiping to get more visibility!
              </div>
            ) : (
              <div className="max-h-80 overflow-y-auto divide-y divide-white/10">
                {likesData.users.map((u) => (
                  <div key={u._id} className="py-3 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-full overflow-hidden border border-pink-500/40">
                        <img
                          src={u.photos?.[0] || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100'}
                          alt={u.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div>
                        <h5 className="text-xs font-bold text-white flex items-center gap-1">
                          {u.name}, {u.age || 24}
                          {u.isVerified && <Sparkles className="w-3 h-3 text-blue-400 fill-blue-400" />}
                        </h5>
                        <span className="text-[10px] text-gray-400">
                          {u.location?.city || 'Local'}
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        handleAction('like', u);
                        setShowWhoLikedModal(false);
                      }}
                      className="gradient-btn py-1.5 px-3 text-[11px] font-bold"
                    >
                      Match & Chat
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Mutual Match Celebration Modal */}
      {matchedUser && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-300">
          <div className="text-center max-w-sm w-full glass-panel p-8 border border-pink-500/40 shadow-2xl rounded-3xl relative overflow-hidden">
            <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-pink-500 to-purple-600 flex items-center justify-center mx-auto mb-4 shadow-lg shadow-pink-500/40 animate-bounce">
              <Heart className="w-9 h-9 text-white fill-white" />
            </div>

            <h3 className="text-3xl font-black gradient-text mb-1">It's a Match!</h3>
            <p className="text-xs text-gray-300 mb-6">
              You and <strong className="text-white">{matchedUser.name}</strong> liked each other.
            </p>

            <div className="flex justify-center -space-x-4 mb-6">
              <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-white shadow-lg">
                <img
                  src={
                    currentUser?.photos?.[0] ||
                    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200'
                  }
                  alt="You"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-white shadow-lg">
                <img
                  src={
                    matchedUser.photos?.[0] ||
                    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200'
                  }
                  alt={matchedUser.name}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="space-y-3">
              <Link
                href={`/chat/direct/${matchedUser._id}`}
                className="w-full gradient-btn py-3 text-sm font-bold block"
              >
                Send a Message
              </Link>
              <button
                onClick={() => setMatchedUser(null)}
                className="w-full secondary-btn py-2.5 text-xs font-semibold"
              >
                Keep Swiping
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
