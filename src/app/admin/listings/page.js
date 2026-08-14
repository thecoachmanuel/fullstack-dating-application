'use client';

import React, { useState, useEffect } from 'react';
import { ShoppingBag, Trash2, MapPin, Search } from 'lucide-react';

export default function AdminListingsPage() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchListings = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/admin/listings');
      if (res.ok) {
        const data = await res.json();
        setListings(data.listings || []);
      }
    } catch (e) {
      console.error('Fetch admin listings error:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchListings();
  }, []);

  const handleDelete = async (listingId) => {
    if (!confirm('Are you sure you want to remove this listing?')) return;

    try {
      const res = await fetch(`/api/admin/listings?listingId=${listingId}`, {
        method: 'DELETE',
      });

      if (res.ok) {
        setListings(listings.filter((l) => l._id !== listingId));
      }
    } catch (e) {
      console.error('Delete error:', e);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-white mb-1 flex items-center gap-2">
          <ShoppingBag className="w-7 h-7 text-purple-400" />
          Marketplace Moderation
        </h1>
        <p className="text-xs sm:text-sm text-gray-400">
          Review community trade listings and take down unauthorized or illegal products
        </p>
      </div>

      {loading ? (
        <div className="py-20 text-center">
          <div className="w-8 h-8 border-4 border-purple-500/20 border-t-purple-500 rounded-full animate-spin mx-auto mb-2" />
          <p className="text-xs text-gray-400">Loading marketplace items...</p>
        </div>
      ) : listings.length === 0 ? (
        <div className="glass-panel p-12 text-center border border-white/10 rounded-3xl">
          <p className="text-gray-400">No active listings to moderate.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {listings.map((item) => (
            <div
              key={item._id}
              className="glass-panel border border-white/10 p-4 rounded-3xl flex flex-col justify-between shadow-xl"
            >
              <div>
                <div className="rounded-2xl overflow-hidden h-40 bg-gray-900 mb-3 border border-white/10">
                  <img
                    src={
                      item.images?.[0] ||
                      'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=400'
                    }
                    alt={item.title}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-pink-400 capitalize">{item.category}</span>
                  <span className="text-sm font-black text-emerald-400">${item.price?.toFixed(2)}</span>
                </div>

                <h3 className="text-sm font-bold text-white mb-1 truncate">{item.title}</h3>
                <p className="text-xs text-gray-400 line-clamp-2 mb-3">{item.description}</p>
                <div className="text-[11px] text-gray-500 mb-4">
                  Seller: <strong className="text-gray-300">{item.sellerId?.name || 'Member'}</strong>
                </div>
              </div>

              <button
                onClick={() => handleDelete(item._id)}
                className="w-full py-2 rounded-xl bg-red-500/20 text-red-400 hover:bg-red-500 hover:text-white border border-red-500/30 text-xs font-bold flex items-center justify-center gap-1.5 transition-all"
              >
                <Trash2 className="w-4 h-4" />
                Remove Listing
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
