'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import {
  User,
  Heart,
  MessageCircle,
  Sparkles,
  MapPin,
  Calendar,
  Crown,
  ShieldCheck,
  Edit3,
  Camera,
  Flame,
  Award,
  Lock,
  Flag,
} from 'lucide-react';

export default function ProfilePage() {
  const { id } = useParams();
  const { currentUser, userProfile, updateUserProfile } = useAuth();

  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportReason, setReportReason] = useState('inappropriate_content');
  const [reportDetails, setReportDetails] = useState('');
  const [editForm, setEditForm] = useState({
    name: '',
    bio: '',
    age: 24,
    interests: '',
    photos: [],
  });
  const [uploading, setUploading] = useState(false);

  const isMyProfile = id === 'me' || id === currentUser?._id || id === currentUser?.id;
  const targetId = isMyProfile ? currentUser?._id || currentUser?.id : id;

  const fetchProfileData = async () => {
    if (!targetId) return;

    try {
      const res = await fetch(`/api/users/${targetId}`);
      if (res.ok) {
        const data = await res.json();
        setProfile(data.user);
        setPosts(data.posts || []);
        setEditForm({
          name: data.user?.name || '',
          bio: data.user?.bio || '',
          age: data.user?.age || 24,
          interests: (data.user?.interests || []).join(', '),
          photos: data.user?.photos || [],
        });
      }
    } catch (e) {
      console.error('Fetch profile error:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfileData();
  }, [targetId]);

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const body = new FormData();
    body.append('file', file);

    try {
      const res = await fetch('/api/upload', { method: 'POST', body });
      const data = await res.json();
      if (data.url) {
        const updatedPhotos = [data.url, ...(profile.photos || [])];
        await updateUserProfile({ photos: updatedPhotos });
        fetchProfileData();
      }
    } catch (err) {
      console.error('Photo upload failed:', err);
    } finally {
      setUploading(false);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      const interestsArray = editForm.interests
        .split(',')
        .map((i) => i.trim())
        .filter(Boolean);

      await updateUserProfile({
        name: editForm.name,
        bio: editForm.bio,
        age: Number(editForm.age),
        interests: interestsArray,
      });

      setShowEditModal(false);
      fetchProfileData();
    } catch (err) {
      console.error('Update profile error:', err);
    }
  };

  const handleReport = async (e) => {
    e.preventDefault();
    try {
      await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reportedId: profile._id,
          contentType: 'user',
          contentId: profile._id,
          reason: reportReason,
          details: reportDetails,
        }),
      });

      alert('Report submitted for admin review.');
      setShowReportModal(false);
    } catch (err) {
      console.error('Report error:', err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-pink-500/20 border-t-pink-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="max-w-md mx-auto py-16 text-center">
        <h2 className="text-xl font-bold text-white mb-2">User Profile Not Found</h2>
        <Link href="/feed" className="gradient-btn py-2 px-5 text-xs font-bold inline-flex">
          Back to Feed
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      {/* Profile Header Glass Panel */}
      <div className="glass-panel p-6 sm:p-8 border border-white/10 shadow-2xl rounded-3xl mb-8 relative overflow-hidden">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
          {/* Avatar & Photo Upload Trigger */}
          <div className="relative group">
            <div className="w-28 h-28 sm:w-36 sm:h-36 rounded-full overflow-hidden border-4 border-pink-500 shadow-2xl shadow-pink-500/30 flex-shrink-0 bg-gray-900">
              <img
                src={
                  profile.photos?.[0] ||
                  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400'
                }
                alt={profile.name}
                className="w-full h-full object-cover"
              />
            </div>

            {isMyProfile && (
              <label className="absolute bottom-1 right-1 p-2.5 rounded-full bg-pink-500 text-white cursor-pointer hover:scale-110 transition-transform shadow-lg">
                <Camera className="w-4 h-4" />
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                  disabled={uploading}
                />
              </label>
            )}
          </div>

          {/* User Details */}
          <div className="flex-1 text-center sm:text-left">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-2">
              <div>
                <h1 className="text-2xl sm:text-3xl font-black text-white flex items-center justify-center sm:justify-start gap-2">
                  {profile.name}
                  <span className="text-xl font-bold text-gray-400">, {profile.age || 24}</span>
                  {profile.isVerified && (
                    <Sparkles className="w-5 h-5 text-blue-400 fill-blue-400" title="Verified" />
                  )}
                  {profile.subscriptionTier === 'elite' && (
                    <Award className="w-5 h-5 text-amber-400" title="Elite Member" />
                  )}
                </h1>
                <span className="text-xs text-gray-400">@{profile.username || profile.name.toLowerCase().replace(/\s+/g, '')}</span>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-center sm:justify-end gap-2">
                {isMyProfile ? (
                  <button
                    onClick={() => setShowEditModal(true)}
                    className="secondary-btn text-xs py-2 px-4 font-bold flex items-center gap-1.5"
                  >
                    <Edit3 className="w-4 h-4 text-pink-400" />
                    Edit Profile
                  </button>
                ) : (
                  <>
                    <Link
                      href={`/chat/direct/${profile._id}`}
                      className="gradient-btn text-xs py-2 px-4 font-bold flex items-center gap-1.5"
                    >
                      <MessageCircle className="w-4 h-4" />
                      Message
                    </Link>

                    <button
                      onClick={() => setShowReportModal(true)}
                      className="p-2 rounded-xl text-gray-400 hover:text-red-400 hover:bg-red-500/10 border border-white/10"
                      title="Report User"
                    >
                      <Flag className="w-4 h-4" />
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Bio */}
            <p className="text-sm text-gray-300 mb-4 max-w-2xl leading-relaxed">
              {profile.bio || 'No bio provided yet.'}
            </p>

            {/* Interests Badges */}
            {profile.interests?.length > 0 && (
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1.5 mb-4">
                {profile.interests.map((interest, i) => (
                  <span
                    key={i}
                    className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-semibold text-gray-200"
                  >
                    {interest}
                  </span>
                ))}
              </div>
            )}

            {/* Stats Row */}
            <div className="flex items-center justify-center sm:justify-start gap-6 text-xs text-gray-400 pt-3 border-t border-white/10">
              <div>
                <strong className="text-white text-sm block">{posts.length}</strong>
                <span>Posts</span>
              </div>
              <div>
                <strong className="text-white text-sm block">{profile.profileScore || 100}</strong>
                <span>Karma Score</span>
              </div>
              <div>
                <strong className="text-amber-400 text-sm block uppercase font-black">
                  {profile.subscriptionTier || 'Free'}
                </strong>
                <span>Tier</span>
              </div>
              <div>
                <strong className="text-emerald-400 text-sm block">
                  {profile.kycStatus === 'approved' ? 'Verified' : 'Unverified'}
                </strong>
                <span>Status</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* User Posts Timeline */}
      <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
        <Flame className="w-5 h-5 text-pink-400" />
        Posts by {profile.name}
      </h2>

      {posts.length === 0 ? (
        <div className="glass-panel p-8 text-center border border-white/10">
          <p className="text-sm text-gray-400">No posts shared yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {posts.map((post) => (
            <div key={post._id} className="glass-panel p-5 border border-white/10 shadow-md">
              <p className="text-sm text-gray-200 mb-3 whitespace-pre-wrap">{post.content}</p>
              {post.mediaUrls?.[0] && (
                <div className="rounded-2xl overflow-hidden mb-3 border border-white/10">
                  <img src={post.mediaUrls[0]} alt="Post" className="w-full max-h-96 object-cover" />
                </div>
              )}
              <div className="flex items-center gap-4 text-xs text-gray-400 font-semibold">
                <span className="flex items-center gap-1">
                  <Heart className="w-4 h-4 text-pink-400 fill-pink-400" /> {post.likesCount || 0} Likes
                </span>
                <span className="flex items-center gap-1">
                  <MessageCircle className="w-4 h-4" /> {post.commentsCount || 0} Comments
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Edit Profile Modal */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-panel p-6 max-w-md w-full border border-white/10 shadow-2xl">
            <h3 className="text-lg font-bold text-white mb-4">Edit Profile</h3>
            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  className="custom-input text-sm py-2"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase mb-1">Age</label>
                <input
                  type="number"
                  min="18"
                  max="120"
                  required
                  value={editForm.age}
                  onChange={(e) => setEditForm({ ...editForm, age: e.target.value })}
                  className="custom-input text-sm py-2"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase mb-1">
                  Bio / About
                </label>
                <textarea
                  rows={3}
                  value={editForm.bio}
                  onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })}
                  className="custom-input text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase mb-1">
                  Interests (Comma-separated)
                </label>
                <input
                  type="text"
                  value={editForm.interests}
                  onChange={(e) => setEditForm({ ...editForm, interests: e.target.value })}
                  placeholder="Travel, Music, Photography, Coffee"
                  className="custom-input text-sm py-2"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="flex-1 secondary-btn py-2 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button type="submit" className="flex-1 gradient-btn py-2 text-xs font-bold">
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Report User Modal */}
      {showReportModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-panel p-6 max-w-md w-full border border-red-500/30 shadow-2xl">
            <h3 className="text-lg font-bold text-white mb-2">Report Profile</h3>
            <p className="text-xs text-gray-400 mb-4">
              Help keep EuroMeet safe by flagging fake profiles, spam, or harassment.
            </p>

            <form onSubmit={handleReport} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase mb-1">
                  Reason
                </label>
                <select
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  className="custom-input text-sm py-2"
                >
                  <option value="harassment" className="bg-gray-900">Harassment or Abuse</option>
                  <option value="inappropriate_content" className="bg-gray-900">Inappropriate Content</option>
                  <option value="fake_profile" className="bg-gray-900">Fake Profile / Impersonation</option>
                  <option value="scam" className="bg-gray-900">Scam or Fraud</option>
                  <option value="spam" className="bg-gray-900">Spam</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase mb-1">
                  Additional Details
                </label>
                <textarea
                  rows={3}
                  value={reportDetails}
                  onChange={(e) => setReportDetails(e.target.value)}
                  placeholder="Provide context on why you are reporting this user..."
                  className="custom-input text-sm"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowReportModal(false)}
                  className="flex-1 secondary-btn py-2 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs"
                >
                  Submit Report
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
