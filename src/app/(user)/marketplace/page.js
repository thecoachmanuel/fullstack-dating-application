'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { ShoppingBag, Search, Plus, Tag, MapPin, Sparkles, Filter } from 'lucide-react';

export default function MarketplacePage() {
  const [listings, setListings] = useState([]);
  const [category, setCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const categories = [
    { id: 'all', label: 'All Items' },
    { id: 'electronics', label: 'Electronics' },
    { id: 'fashion', label: 'Fashion & Style' },
    { id: 'vehicles', label: 'Vehicles' },
    { id: 'real-estate', label: 'Real Estate' },
    { id: 'services', label: 'Services' },
    { id: 'collectibles', label: 'Collectibles' },
  ];

  const fetchListings = async () => {
    try {
      setLoading(true);
      const queryParams = new URLSearchParams();
      if (category !== 'all') queryParams.append('category', category);
      if (search) queryParams.append('search', search);

      const res = await fetch(`/api/marketplace?${queryParams.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setListings(data.listings || []);
      }
    } catch (e) {
      console.error('Fetch listings error:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchListings();
  }, [category]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchListings();
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      {/* Header & New Listing Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white flex items-center gap-2">
            <ShoppingBag className="w-8 h-8 text-pink-500" />
            EuroMeet Marketplace
          </h1>
          <p className="text-xs sm:text-sm text-gray-400">
            Buy, sell, and trade items safely directly with community members
          </p>
        </div>

        <Link
          href="/marketplace/new"
          className="gradient-btn py-2.5 px-5 text-sm font-bold flex items-center gap-2 w-fit"
        >
          <Plus className="w-4 h-4" />
          Create Listing
        </Link>
      </div>

      {/* Search and Filters Bar */}
      <div className="space-y-4 mb-8">
        <form onSubmit={handleSearchSubmit} className="relative">
          <Search className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none z-10" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search items, cameras, cars, vintage clothing, apartments..."
            className="custom-input pl-12 py-3 text-sm"
          />
        </form>

        {/* Category Pills */}
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-thin">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setCategory(cat.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                category === cat.id
                  ? 'bg-gradient-to-r from-pink-500 to-purple-500 text-white shadow-md shadow-pink-500/20'
                  : 'bg-white/5 text-gray-400 hover:text-white hover:bg-white/10 border border-white/10'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Product Listings Grid */}
      {loading ? (
        <div className="py-20 text-center">
          <div className="w-10 h-10 border-4 border-pink-500/20 border-t-pink-500 rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm text-gray-400">Loading marketplace items...</p>
        </div>
      ) : listings.length === 0 ? (
        <div className="glass-panel p-12 text-center border border-white/10">
          <ShoppingBag className="w-12 h-12 text-pink-400 mx-auto mb-3 opacity-40" />
          <h3 className="text-lg font-bold text-white mb-1">No Listings Found</h3>
          <p className="text-xs text-gray-400 mb-6">
            Try adjusting your search criteria or be the first to sell something in this category!
          </p>
          <Link href="/marketplace/new" className="gradient-btn py-2 px-6 text-xs font-bold inline-flex">
            Create First Listing
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {listings.map((item) => (
            <Link
              key={item._id}
              href={`/marketplace/${item._id}`}
              className="glass-panel border border-white/10 hover:border-pink-500/40 rounded-2xl overflow-hidden group transition-all hover:scale-[1.02] shadow-lg flex flex-col"
            >
              {/* Product Image */}
              <div className="relative h-48 bg-gray-900 overflow-hidden">
                <img
                  src={
                    item.images?.[0] ||
                    'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=500'
                  }
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <span className="absolute top-2.5 right-2.5 px-2.5 py-1 rounded-lg bg-black/70 backdrop-blur-md text-emerald-400 font-extrabold text-sm border border-emerald-500/30">
                  ${item.price.toFixed(2)}
                </span>
              </div>

              {/* Product Info */}
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-bold text-white text-base mb-1 truncate group-hover:text-pink-400 transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-xs text-gray-400 line-clamp-2 mb-3 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs text-gray-400">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-pink-400" />
                    <span className="truncate max-w-[100px]">{item.location}</span>
                  </span>
                  <span className="capitalize px-2 py-0.5 rounded bg-white/5 border border-white/10 text-[10px]">
                    {item.condition}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
