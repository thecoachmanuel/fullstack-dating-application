'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { Search, MapPin, Sparkles, MessageCircle, Heart, UserPlus, Filter } from 'lucide-react';

export default function FindFriendsPage() {
  const { currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [gender, setGender] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const query = new URLSearchParams();
      if (search) query.append('search', search);
      if (gender) query.append('gender', gender);

      const res = await fetch(`/api/users?${query.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setUsers(data.users || []);
      }
    } catch (e) {
      console.error('Fetch users error:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [gender]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchUsers();
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-black text-white flex items-center gap-2">
          <Search className="w-7 h-7 text-pink-500" />
          Find Friends & Community
        </h1>
        <p className="text-xs sm:text-sm text-gray-400">
          Discover like-minded creators, expats, and locals across Europe
        </p>
      </div>

      {/* Filters Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 mb-8">
        <form onSubmit={handleSearchSubmit} className="relative flex-1">
          <Search className="w-4 h-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none z-10" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, interests (e.g. Travel, Art, Music)..."
            className="custom-input pl-11 py-2.5 text-sm"
          />
        </form>

        <div className="flex gap-2">
          <select
            value={gender}
            onChange={(e) => setGender(e.target.value)}
            className="custom-input py-2.5 text-sm w-auto"
          >
            <option value="" className="bg-gray-900">All Genders</option>
            <option value="female" className="bg-gray-900">Female</option>
            <option value="male" className="bg-gray-900">Male</option>
            <option value="non-binary" className="bg-gray-900">Non-Binary</option>
          </select>

          <button onClick={fetchUsers} className="gradient-btn py-2.5 px-5 text-sm font-bold">
            Search
          </button>
        </div>
      </div>

      {/* Users Grid */}
      {loading ? (
        <div className="py-20 text-center">
          <div className="w-10 h-10 border-4 border-pink-500/20 border-t-pink-500 rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm text-gray-400">Finding community members...</p>
        </div>
      ) : users.length === 0 ? (
        <div className="glass-panel p-12 text-center border border-white/10">
          <p className="text-gray-400">No members matched your search criteria.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {users.map((user) => (
            <div
              key={user._id}
              className="glass-panel border border-white/10 hover:border-pink-500/40 rounded-3xl p-5 flex flex-col justify-between group transition-all hover:scale-[1.02] shadow-xl"
            >
              <div>
                <div className="relative w-24 h-24 mx-auto rounded-full overflow-hidden border-2 border-pink-500/60 shadow-lg mb-4">
                  <img
                    src={
                      user.photos?.[0] ||
                      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200'
                    }
                    alt={user.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                  />
                  {user.isOnline && (
                    <span className="absolute bottom-1 right-1 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-gray-900" />
                  )}
                </div>

                <div className="text-center mb-3">
                  <h3 className="font-bold text-white text-base truncate flex items-center justify-center gap-1">
                    {user.name}
                    {user.isVerified && (
                      <Sparkles className="w-3.5 h-3.5 text-blue-400 fill-blue-400" />
                    )}
                  </h3>
                  <span className="text-xs text-gray-400">
                    {user.age ? `${user.age} yrs` : 'Member'} • {user.gender || 'User'}
                  </span>
                </div>

                <p className="text-xs text-gray-300 line-clamp-2 text-center mb-3 leading-relaxed">
                  {user.bio || 'Hello from EuroMeet! Looking to connect.'}
                </p>

                {user.interests?.length > 0 && (
                  <div className="flex flex-wrap gap-1 justify-center mb-4">
                    {user.interests.slice(0, 3).map((item, i) => (
                      <span
                        key={i}
                        className="px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-[10px] text-gray-300 font-semibold"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex gap-2 pt-3 border-t border-white/10">
                <Link
                  href={`/profile/${user._id}`}
                  className="flex-1 secondary-btn py-2 text-xs font-bold text-center"
                >
                  Profile
                </Link>
                <Link
                  href={`/chat/direct/${user._id}`}
                  className="flex-1 gradient-btn py-2 text-xs font-bold text-center flex items-center justify-center gap-1"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  Chat
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
