'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import {
  Heart,
  MessageCircle,
  Share2,
  Zap,
  Image as ImageIcon,
  Send,
  Sparkles,
  Flame,
  MoreVertical,
  Plus,
  Play,
  Award,
  Globe,
  ExternalLink,
} from 'lucide-react';

export default function FeedPage() {
  const { currentUser } = useAuth();
  const [posts, setPosts] = useState([]);
  const [featuredReels, setFeaturedReels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newContent, setNewContent] = useState('');
  const [newMediaUrl, setNewMediaUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [boostModalPost, setBoostModalPost] = useState(null);
  const [activeCommentsPostId, setActiveCommentsPostId] = useState(null);
  const [commentsMap, setCommentsMap] = useState({});
  const [commentText, setCommentText] = useState('');

  const fetchFeed = async () => {
    try {
      const res = await fetch('/api/feed');
      if (res.ok) {
        const data = await res.json();
        setPosts(data.feed || []);
        setFeaturedReels(data.featuredReels || []);
      }
    } catch (e) {
      console.error('Fetch feed error:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeed();
  }, []);

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (data.url) {
        setNewMediaUrl(data.url);
      }
    } catch (err) {
      console.error('Upload failed:', err);
    } finally {
      setUploading(false);
    }
  };

  const handleCreatePost = async (e) => {
    e.preventDefault();
    if (!newContent.trim() && !newMediaUrl) return;

    try {
      const res = await fetch('/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: newContent,
          mediaUrls: newMediaUrl ? [newMediaUrl] : [],
          mediaType: newMediaUrl ? 'image' : 'text',
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setPosts([data.post, ...posts]);
        setNewContent('');
        setNewMediaUrl('');
      }
    } catch (err) {
      console.error('Create post error:', err);
    }
  };

  const handleLikePost = async (postId) => {
    try {
      const res = await fetch(`/api/posts/${postId}/like`, { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        setPosts(
          posts.map((p) =>
            p._id === postId
              ? {
                  ...p,
                  likesCount: data.likesCount,
                  likes: data.isLiked
                    ? [...(p.likes || []), currentUser?._id]
                    : (p.likes || []).filter((id) => id !== currentUser?._id),
                }
              : p
          )
        );
      }
    } catch (err) {
      console.error('Like error:', err);
    }
  };

  const handleBoostPost = async (tier) => {
    if (!boostModalPost) return;

    try {
      const res = await fetch(`/api/posts/${boostModalPost._id}/boost`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tier, durationHours: 24 }),
      });

      const data = await res.json();
      if (res.ok) {
        alert('🎉 Post boosted to top of feed for 24 hours!');
        setBoostModalPost(null);
        fetchFeed();
      } else {
        alert(data.error || 'Failed to boost post');
      }
    } catch (err) {
      console.error('Boost error:', err);
    }
  };

  const toggleComments = async (postId) => {
    if (activeCommentsPostId === postId) {
      setActiveCommentsPostId(null);
      return;
    }

    setActiveCommentsPostId(postId);

    try {
      const res = await fetch(`/api/posts/${postId}`);
      if (res.ok) {
        const data = await res.json();
        setCommentsMap((prev) => ({ ...prev, [postId]: data.comments || [] }));
      }
    } catch (err) {
      console.error('Fetch comments error:', err);
    }
  };

  const handleAddComment = async (postId) => {
    if (!commentText.trim()) return;

    try {
      const res = await fetch('/api/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetType: 'post',
          targetId: postId,
          text: commentText,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setCommentsMap((prev) => ({
          ...prev,
          [postId]: [data.comment, ...(prev[postId] || [])],
        }));
        setCommentText('');
        setPosts(
          posts.map((p) =>
            p._id === postId ? { ...p, commentsCount: (p.commentsCount || 0) + 1 } : p
          )
        );
      }
    } catch (err) {
      console.error('Add comment error:', err);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      {/* Featured Reels Carousel */}
      {featuredReels.length > 0 && (
        <div className="mb-8">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-gray-300 uppercase tracking-wider flex items-center gap-1.5">
              <Play className="w-4 h-4 text-pink-400 fill-pink-400" />
              Trending Reels
            </h3>
            <Link href="/reels" className="text-xs text-pink-400 font-semibold hover:underline">
              View All Reels →
            </Link>
          </div>

          <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-thin">
            {/* Create Reel Shortcut */}
            <Link
              href="/reels/upload"
              className="flex-shrink-0 w-28 h-44 rounded-2xl border-2 border-dashed border-pink-500/40 bg-pink-500/10 hover:bg-pink-500/20 flex flex-col items-center justify-center gap-2 text-pink-400 transition-colors group"
            >
              <div className="w-10 h-10 rounded-full bg-pink-500 text-white flex items-center justify-center group-hover:scale-110 transition-transform shadow-lg shadow-pink-500/30">
                <Plus className="w-6 h-6" />
              </div>
              <span className="text-xs font-bold">New Reel</span>
            </Link>

            {featuredReels.map((reel) => (
              <Link
                key={reel._id}
                href="/reels"
                className="flex-shrink-0 w-28 h-44 rounded-2xl overflow-hidden relative group border border-white/10 shadow-lg"
              >
                <img
                  src={reel.thumbnailUrl || reel.creatorId?.photos?.[0] || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300'}
                  alt={reel.caption}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex flex-col justify-end p-2.5">
                  <span className="text-[11px] font-bold text-white truncate">{reel.creatorId?.name}</span>
                  <span className="text-[10px] text-pink-300 flex items-center gap-1">
                    <Heart className="w-2.5 h-2.5 fill-pink-300" /> {reel.likesCount || 0}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Create Post Card */}
      <div className="glass-panel p-5 border border-white/10 mb-8 shadow-xl">
        <div className="flex gap-3">
          <div className="w-10 h-10 rounded-full overflow-hidden border border-pink-500/50 flex-shrink-0">
            <img
              src={currentUser?.photos?.[0] || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200'}
              alt={currentUser?.name}
              className="w-full h-full object-cover"
            />
          </div>
          <form onSubmit={handleCreatePost} className="flex-1">
            <textarea
              value={newContent}
              onChange={(e) => setNewContent(e.target.value)}
              placeholder="What's on your mind? Share moments, thoughts or updates..."
              className="w-full bg-transparent border-none outline-none text-white text-sm placeholder-gray-500 resize-none min-h-[70px]"
            />

            {newMediaUrl && (
              <div className="relative mb-3 rounded-xl overflow-hidden max-h-60 border border-white/10">
                <img src={newMediaUrl} alt="Upload preview" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => setNewMediaUrl('')}
                  className="absolute top-2 right-2 p-1.5 rounded-full bg-black/70 text-white text-xs hover:bg-black"
                >
                  ✕
                </button>
              </div>
            )}

            <div className="flex items-center justify-between pt-3 border-t border-white/10">
              <label className="flex items-center gap-2 text-xs font-semibold text-pink-400 hover:text-pink-300 cursor-pointer py-1.5 px-3 rounded-lg hover:bg-pink-500/10 transition-colors">
                <ImageIcon className="w-4 h-4" />
                <span>{uploading ? 'Uploading...' : 'Add Photo'}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                  disabled={uploading}
                />
              </label>

              <button
                type="submit"
                disabled={(!newContent.trim() && !newMediaUrl) || uploading}
                className="gradient-btn py-1.5 px-5 text-sm font-bold disabled:opacity-40"
              >
                <Send className="w-4 h-4" />
                Publish
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Feed Stream */}
      {loading ? (
        <div className="py-16 text-center">
          <div className="w-10 h-10 rounded-full border-4 border-pink-500/20 border-t-pink-500 animate-spin mx-auto mb-3" />
          <p className="text-sm text-gray-400">Computing AI Algorithmic Feed...</p>
        </div>
      ) : posts.length === 0 ? (
        <div className="glass-panel p-12 text-center border border-white/10">
          <Flame className="w-12 h-12 text-pink-400 mx-auto mb-3 opacity-50" />
          <h3 className="text-lg font-bold text-white">No Posts Yet</h3>
          <p className="text-sm text-gray-400 mt-1">Be the first to share an update or follow other creators!</p>
        </div>
      ) : (
        <div className="space-y-6">
          {posts.map((post) => {
            const isLiked = post.likes?.includes(currentUser?._id);
            const isAuthor = post.authorId?._id === currentUser?._id;

            return (
              <div
                key={post._id}
                className={`glass-panel p-5 border transition-all ${
                  post.isSponsored || post.isBoosted
                    ? 'border-pink-500/40 bg-gradient-to-b from-pink-500/5 to-transparent shadow-lg shadow-pink-500/10'
                    : 'border-white/10 shadow-md'
                }`}
              >
                {/* Author Info */}
                <div className="flex items-center justify-between mb-3">
                  <Link
                    href={`/profile/${post.authorId?._id}`}
                    className="flex items-center gap-3 group"
                  >
                    <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-pink-500/40 flex-shrink-0">
                      <img
                        src={post.authorId?.photos?.[0] || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200'}
                        alt={post.authorId?.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-white text-sm group-hover:text-pink-400 transition-colors">
                          {post.authorId?.name || 'EuroMeet Member'}
                        </span>
                        {post.authorId?.isVerified && (
                          <Sparkles className="w-3.5 h-3.5 text-blue-400 fill-blue-400" title="Verified" />
                        )}
                        {post.authorId?.subscriptionTier === 'elite' && (
                          <Award className="w-3.5 h-3.5 text-amber-400" title="Elite Member" />
                        )}
                      </div>

                      {/* Facebook-style Sponsored subtitle or Organic Date */}
                      {post.isSponsored || post.isBoosted ? (
                        <div className="flex items-center gap-1.5 text-xs text-pink-400 font-semibold">
                          <span>Sponsored</span>
                          <span className="text-gray-400">·</span>
                          <Globe className="w-3 h-3 text-gray-400" title="Sponsored Advertisement" />
                        </div>
                      ) : (
                        <span className="text-xs text-gray-500">
                          {new Date(post.createdAt).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  </Link>

                  {isAuthor && !post.isBoosted && (
                    <button
                      onClick={() => setBoostModalPost(post)}
                      className="flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/30 hover:bg-amber-500/20 transition-colors"
                    >
                      <Zap className="w-3.5 h-3.5 fill-amber-400" />
                      Boost Post
                    </button>
                  )}
                </div>

                {/* Post Content */}
                <p className="text-gray-200 text-sm mb-3 whitespace-pre-wrap leading-relaxed">
                  {post.content}
                </p>

                {/* Media Attachment */}
                {post.mediaUrls?.[0] && (
                  <div className="rounded-2xl overflow-hidden mb-3 border border-white/10 shadow-lg">
                    <img
                      src={post.mediaUrls[0]}
                      alt="Post media"
                      className="w-full max-h-[500px] object-cover"
                    />
                  </div>
                )}

                {/* Facebook-style Sponsored Call-To-Action (CTA) Bar */}
                {(post.isSponsored || post.isBoosted) && (
                  <div className="mb-3 p-3 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <span className="text-xs font-bold text-white block truncate">
                        Promoted by {post.authorId?.name}
                      </span>
                      <span className="text-[11px] text-gray-400 block truncate">
                        Connect, view creator updates and start a conversation
                      </span>
                    </div>
                    <Link
                      href={`/profile/${post.authorId?._id}`}
                      className="gradient-btn py-1.5 px-4 text-xs font-bold whitespace-nowrap flex items-center gap-1"
                    >
                      <span>View Profile</span>
                      <ExternalLink className="w-3 h-3" />
                    </Link>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex items-center justify-between pt-3 border-t border-white/10 text-xs text-gray-400 font-semibold">
                  <div className="flex items-center gap-6">
                    <button
                      onClick={() => handleLikePost(post._id)}
                      className={`flex items-center gap-1.5 transition-colors ${
                        isLiked ? 'text-pink-500 font-bold' : 'hover:text-pink-400'
                      }`}
                    >
                      <Heart className={`w-4 h-4 ${isLiked ? 'fill-pink-500 text-pink-500 scale-110' : ''}`} />
                      <span>{post.likesCount || 0} Likes</span>
                    </button>

                    <button
                      onClick={() => toggleComments(post._id)}
                      className="flex items-center gap-1.5 hover:text-white transition-colors"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>{post.commentsCount || 0} Comments</span>
                    </button>
                  </div>

                  <span className="text-[11px] text-gray-500 font-mono">
                    Score: {post.algorithmScore || 10}
                  </span>
                </div>

                {/* Comments Section Drawer */}
                {activeCommentsPostId === post._id && (
                  <div className="mt-4 pt-4 border-t border-white/10">
                    <div className="flex gap-2 mb-3">
                      <input
                        type="text"
                        value={commentText}
                        onChange={(e) => setCommentText(e.target.value)}
                        placeholder="Write a comment..."
                        className="custom-input py-2 text-xs flex-1"
                        onKeyDown={(e) => e.key === 'Enter' && handleAddComment(post._id)}
                      />
                      <button
                        onClick={() => handleAddComment(post._id)}
                        className="gradient-btn py-2 px-4 text-xs font-bold"
                      >
                        Reply
                      </button>
                    </div>

                    <div className="space-y-2.5 max-h-60 overflow-y-auto">
                      {(commentsMap[post._id] || []).map((c) => (
                        <div key={c._id} className="flex gap-2.5 items-start p-2 rounded-xl bg-white/5">
                          <div className="w-7 h-7 rounded-full overflow-hidden border border-pink-500/40 flex-shrink-0">
                            <img
                              src={c.authorId?.photos?.[0] || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100'}
                              alt={c.authorId?.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="flex-1 text-xs">
                            <span className="font-bold text-white mr-1.5">{c.authorId?.name}</span>
                            <span className="text-gray-300">{c.text}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Boost Modal */}
      {boostModalPost && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-panel p-6 max-w-md w-full border border-amber-500/40 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Zap className="w-5 h-5 text-amber-400 fill-amber-400" />
                Boost Post
              </h3>
              <button onClick={() => setBoostModalPost(null)} className="text-gray-400 hover:text-white">
                ✕
              </button>
            </div>
            <p className="text-sm text-gray-300 mb-6">
              Boosted posts appear at the very top of all users' algorithmic feeds with special gold accents for 24 hours.
            </p>

            <div className="space-y-3 mb-6">
              <button
                onClick={() => handleBoostPost('basic')}
                className="w-full p-4 rounded-xl border border-white/10 hover:border-amber-500/50 bg-white/5 flex items-center justify-between text-left transition-all group"
              >
                <div>
                  <div className="font-bold text-white text-sm group-hover:text-amber-400">Basic Boost</div>
                  <div className="text-xs text-gray-400">3x engagement & feed priority</div>
                </div>
                <span className="font-extrabold text-amber-400">$5.00</span>
              </button>

              <button
                onClick={() => handleBoostPost('standard')}
                className="w-full p-4 rounded-xl border-2 border-amber-500/60 bg-amber-500/10 flex items-center justify-between text-left transition-all"
              >
                <div>
                  <div className="font-bold text-white text-sm text-amber-400">Standard Boost (Popular)</div>
                  <div className="text-xs text-gray-300">10x reach + push to followers</div>
                </div>
                <span className="font-extrabold text-amber-400">$15.00</span>
              </button>

              <button
                onClick={() => handleBoostPost('ultra')}
                className="w-full p-4 rounded-xl border border-purple-500/50 bg-purple-500/10 flex items-center justify-between text-left transition-all"
              >
                <div>
                  <div className="font-bold text-white text-sm text-purple-300">Ultra VIP Boost</div>
                  <div className="text-xs text-gray-300">Maximum priority + discovery spotlight</div>
                </div>
                <span className="font-extrabold text-purple-300">$35.00</span>
              </button>
            </div>

            <button
              onClick={() => setBoostModalPost(null)}
              className="w-full secondary-btn py-2 text-sm font-semibold"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
