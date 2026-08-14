'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import {
  ArrowLeft,
  MessageCircle,
  MapPin,
  Sparkles,
  ShieldCheck,
  Tag,
  Share2,
  Trash2,
} from 'lucide-react';

export default function ListingDetailPage() {
  const { id } = useParams();
  const { currentUser } = useAuth();
  const router = useRouter();

  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchListing = async () => {
    try {
      const res = await fetch(`/api/marketplace/${id}`);
      if (res.ok) {
        const data = await res.json();
        setListing(data.listing);
      }
    } catch (e) {
      console.error('Fetch listing error:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchListing();
  }, [id]);

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this listing?')) return;

    try {
      const res = await fetch(`/api/marketplace/${id}`, { method: 'DELETE' });
      if (res.ok) {
        router.push('/marketplace');
      }
    } catch (e) {
      console.error('Delete listing error:', e);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-pink-500/20 border-t-pink-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <h2 className="text-xl font-bold text-white mb-2">Listing Not Found</h2>
        <Link href="/marketplace" className="gradient-btn py-2 px-5 text-xs font-bold inline-flex">
          Back to Marketplace
        </Link>
      </div>
    );
  }

  const isOwner = listing.sellerId?._id === currentUser?._id;

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <Link
        href="/marketplace"
        className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-white mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Marketplace
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 glass-panel p-6 sm:p-8 border border-white/10 shadow-2xl">
        {/* Product Media */}
        <div className="rounded-2xl overflow-hidden bg-gray-900 border border-white/10 shadow-lg relative h-80 sm:h-96">
          <img
            src={
              listing.images?.[0] ||
              'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800'
            }
            alt={listing.title}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Product Details & Seller Action */}
        <div className="flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="px-3 py-1 rounded-full bg-pink-500/10 border border-pink-500/30 text-pink-400 text-xs font-bold capitalize">
                {listing.category}
              </span>
              <span className="text-xs text-gray-400 capitalize">
                Condition: <strong className="text-white">{listing.condition}</strong>
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-white mb-2 leading-tight">
              {listing.title}
            </h1>

            <div className="text-3xl font-extrabold text-emerald-400 mb-4">
              ${listing.price.toFixed(2)}
            </div>

            <div className="flex items-center gap-1.5 text-xs text-gray-300 mb-6">
              <MapPin className="w-4 h-4 text-pink-400" />
              <span>{listing.location || 'Online'}</span>
            </div>

            <p className="text-sm text-gray-300 leading-relaxed whitespace-pre-wrap mb-6">
              {listing.description}
            </p>
          </div>

          {/* Seller Profile Card & Action Button */}
          <div className="pt-6 border-t border-white/10 space-y-4">
            <Link
              href={`/profile/${listing.sellerId?._id}`}
              className="flex items-center gap-3 p-3 rounded-2xl bg-white/5 border border-white/10 hover:border-pink-500/40 transition-colors group"
            >
              <div className="w-11 h-11 rounded-full overflow-hidden border border-pink-500/50 flex-shrink-0">
                <img
                  src={
                    listing.sellerId?.photos?.[0] ||
                    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200'
                  }
                  alt={listing.sellerId?.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex-1 min-w-0">
                <span className="text-xs text-gray-400 block">Seller</span>
                <span className="font-bold text-white text-sm group-hover:text-pink-400 transition-colors flex items-center gap-1">
                  {listing.sellerId?.name || 'Verified Member'}
                  {listing.sellerId?.isVerified && (
                    <Sparkles className="w-3.5 h-3.5 text-blue-400 fill-blue-400" />
                  )}
                </span>
              </div>
            </Link>

            {isOwner ? (
              <button
                onClick={handleDelete}
                className="w-full py-3 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 text-xs font-bold flex items-center justify-center gap-2"
              >
                <Trash2 className="w-4 h-4" />
                Delete My Listing
              </button>
            ) : (
              <Link
                href={`/chat/direct/${listing.sellerId?._id}`}
                className="w-full gradient-btn py-3.5 text-sm font-bold flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-5 h-5" />
                Contact Seller via Chat
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
