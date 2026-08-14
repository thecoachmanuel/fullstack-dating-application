'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Video, UploadCloud, Music, ArrowLeft, Send } from 'lucide-react';
import Link from 'next/link';

export default function UploadReelPage() {
  const [videoUrl, setVideoUrl] = useState('');
  const [caption, setCaption] = useState('');
  const [musicTitle, setMusicTitle] = useState('Trending European Beats');
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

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
        setVideoUrl(data.url);
      }
    } catch (err) {
      console.error('Video upload error:', err);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!videoUrl) return;

    setLoading(true);
    try {
      const res = await fetch('/api/reels', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          videoUrl,
          caption,
          musicTitle,
        }),
      });

      if (res.ok) {
        router.push('/reels');
      }
    } catch (err) {
      console.error('Submit reel error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-6">
      <Link
        href="/reels"
        className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-white mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Reels
      </Link>

      <div className="glass-panel p-6 sm:p-8 border border-white/10 shadow-2xl">
        <h1 className="text-2xl font-extrabold text-white mb-2 flex items-center gap-2">
          <Video className="w-6 h-6 text-pink-500" />
          Upload New Reel
        </h1>
        <p className="text-sm text-gray-400 mb-6">
          Share your vertical short videos with the entire community.
        </p>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Upload Dropzone */}
          <div className="relative border-2 border-dashed border-pink-500/40 rounded-2xl p-6 text-center bg-pink-500/5 hover:bg-pink-500/10 transition-colors">
            {videoUrl ? (
              <div className="relative rounded-xl overflow-hidden max-h-80 mx-auto">
                <video src={videoUrl} autoPlay loop muted className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => setVideoUrl('')}
                  className="absolute top-2 right-2 p-1.5 rounded-full bg-black/70 text-white text-xs hover:bg-black"
                >
                  Change Video
                </button>
              </div>
            ) : (
              <label className="cursor-pointer block py-8">
                <UploadCloud className="w-12 h-12 text-pink-400 mx-auto mb-3 animate-bounce" />
                <span className="text-base font-bold text-white block mb-1">
                  {uploading ? 'Uploading Video to Storage...' : 'Click to Upload Video (MP4 / WebM)'}
                </span>
                <span className="text-xs text-gray-400 block">Vertical 9:16 format recommended</span>
                <input
                  type="file"
                  accept="video/*"
                  onChange={handleFileUpload}
                  className="hidden"
                  disabled={uploading}
                />
              </label>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1.5">
              Reel Caption & Hashtags
            </label>
            <textarea
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="What is this video about? #travel #vibes #dating"
              className="custom-input min-h-[80px]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1.5">
              Audio / Music Title
            </label>
            <div className="relative">
              <Music className="w-5 h-5 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none z-10" />
              <input
                type="text"
                value={musicTitle}
                onChange={(e) => setMusicTitle(e.target.value)}
                placeholder="Track name or original audio"
                className="custom-input pl-11"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={!videoUrl || uploading || loading}
            className="w-full gradient-btn py-3.5 text-base font-bold flex items-center justify-center gap-2 disabled:opacity-40"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <Send className="w-5 h-5" />
                Publish Reel
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
