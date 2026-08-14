'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { MessageCircle, Users, Plus, Search, Sparkles, Phone, Video } from 'lucide-react';

export default function ConversationsPage() {
  const { currentUser } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showGroupModal, setShowGroupModal] = useState(false);
  const [groupName, setGroupName] = useState('');
  const [matchedUsers, setMatchedUsers] = useState([]);
  const [selectedMembers, setSelectedMembers] = useState([]);

  const fetchConversations = async () => {
    try {
      const res = await fetch('/api/chat/conversations');
      if (res.ok) {
        const data = await res.json();
        setConversations(data.conversations || []);
      }
    } catch (e) {
      console.error('Fetch conversations error:', e);
    } finally {
      setLoading(false);
    }
  };

  const fetchMatches = async () => {
    try {
      const res = await fetch('/api/users/matches');
      if (res.ok) {
        const data = await res.json();
        const raw = data.matches?.map((m) => m.user) || [];
        const unique = Array.from(new Map(raw.filter(Boolean).map((u) => [u._id, u])).values());
        setMatchedUsers(unique);
      }
    } catch (e) {
      console.error('Fetch matches error:', e);
    }
  };

  useEffect(() => {
    fetchConversations();
    fetchMatches();
    const interval = setInterval(fetchConversations, 3000);
    return () => clearInterval(interval);
  }, []);

  const handleCreateGroup = async (e) => {
    e.preventDefault();
    if (!groupName || selectedMembers.length === 0) return;

    try {
      const res = await fetch('/api/chat/conversations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          isGroup: true,
          groupName,
          memberIds: selectedMembers,
        }),
      });

      if (res.ok) {
        setShowGroupModal(false);
        setGroupName('');
        setSelectedMembers([]);
        fetchConversations();
      }
    } catch (err) {
      console.error('Create group error:', err);
    }
  };

  const filteredConversations = conversations.filter((c) => {
    if (c.isGroup) {
      return c.groupName.toLowerCase().includes(search.toLowerCase());
    }
    const otherUser = c.participants?.find((p) => p._id !== currentUser?._id);
    return otherUser?.name?.toLowerCase().includes(search.toLowerCase());
  });

  return (
    <div className="max-w-3xl mx-auto px-4 py-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
            <MessageCircle className="w-7 h-7 text-pink-500" />
            Messages
          </h1>
          <p className="text-xs text-gray-400">Direct chats, matches, and community groups</p>
        </div>

        <button
          onClick={() => setShowGroupModal(true)}
          className="gradient-btn text-xs py-2 px-4 font-bold flex items-center gap-1.5"
        >
          <Users className="w-4 h-4" />
          Create Group
        </button>
      </div>

      {/* Matched Users Story/Direct Bar */}
      {matchedUsers.length > 0 && (
        <div className="mb-6">
          <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-3">
            New Matches
          </span>
          <div className="flex gap-4 overflow-x-auto pb-2">
            {matchedUsers.map((user) => (
              <Link
                key={user._id}
                href={`/chat/direct/${user._id}`}
                className="flex flex-col items-center gap-1.5 flex-shrink-0 group"
              >
                <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-pink-500 p-0.5 group-hover:scale-105 transition-transform shadow-lg shadow-pink-500/20">
                  <img
                    src={user.photos?.[0] || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200'}
                    alt={user.name}
                    className="w-full h-full object-cover rounded-full"
                  />
                </div>
                <span className="text-xs font-bold text-gray-200 truncate w-16 text-center">
                  {user.name?.split(' ')[0]}
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Search Input */}
      <div className="relative mb-6">
        <Search className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none z-10" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search conversations..."
          className="custom-input pl-10 py-2.5 text-sm"
        />
      </div>

      {/* Conversations List */}
      {loading ? (
        <div className="py-16 text-center">
          <div className="w-8 h-8 border-4 border-pink-500/20 border-t-pink-500 rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm text-gray-400">Loading inbox...</p>
        </div>
      ) : filteredConversations.length === 0 ? (
        <div className="glass-panel p-12 text-center border border-white/10">
          <MessageCircle className="w-12 h-12 text-pink-400 mx-auto mb-3 opacity-40" />
          <h3 className="text-base font-bold text-white mb-1">No Messages Yet</h3>
          <p className="text-xs text-gray-400 mb-4">Match with singles or start a conversation!</p>
          <Link href="/discover" className="gradient-btn text-xs py-2 px-5 font-bold inline-flex">
            Discover Singles
          </Link>
        </div>
      ) : (
        <div className="space-y-2">
          {filteredConversations.map((conv) => {
            const otherUser = conv.participants?.find((p) => p._id !== currentUser?._id);
            const chatLink = conv.isGroup
              ? `/chat/group/${conv._id}`
              : `/chat/direct/${otherUser?._id}`;

            const displayName = conv.isGroup ? conv.groupName : otherUser?.name || 'User';
            const displayPhoto = conv.isGroup
              ? conv.groupAvatar || 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=200'
              : otherUser?.photos?.[0] || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200';

            return (
              <Link
                key={conv._id}
                href={chatLink}
                className="glass-panel p-4 border border-white/10 hover:border-pink-500/40 transition-all flex items-center gap-4 group"
              >
                <div className="relative w-12 h-12 rounded-full overflow-hidden border border-pink-500/50 flex-shrink-0">
                  <img src={displayPhoto} alt={displayName} className="w-full h-full object-cover" />
                  {!conv.isGroup && otherUser?.isOnline && (
                    <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 border-2 border-gray-900" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="font-bold text-white text-sm truncate group-hover:text-pink-400 transition-colors">
                      {displayName}
                    </h3>
                    <span className="text-[10px] text-gray-500">
                      {conv.lastMessage?.createdAt
                        ? new Date(conv.lastMessage.createdAt).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })
                        : ''}
                    </span>
                  </div>

                  <p className="text-xs text-gray-400 truncate">
                    {conv.lastMessage?.text || 'Start conversation...'}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {/* Create Group Modal */}
      {showGroupModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-panel p-6 max-w-md w-full border border-white/10 shadow-2xl">
            <h3 className="text-lg font-bold text-white mb-2">Create New Group Chat</h3>
            <p className="text-xs text-gray-400 mb-4">Connect multiple matches together in a room.</p>

            <form onSubmit={handleCreateGroup} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase mb-1">
                  Group Name
                </label>
                <input
                  type="text"
                  required
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  placeholder="e.g., Milan Weekend Crew"
                  className="custom-input py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase mb-1">
                  Add Members ({selectedMembers.length} selected)
                </label>
                <div className="max-h-48 overflow-y-auto space-y-2 border border-white/10 rounded-xl p-2 bg-white/5">
                  {matchedUsers.map((user) => {
                    const isSelected = selectedMembers.includes(user._id);
                    return (
                      <div
                        key={user._id}
                        onClick={() =>
                          setSelectedMembers((prev) =>
                            isSelected ? prev.filter((id) => id !== user._id) : [...prev, user._id]
                          )
                        }
                        className={`flex items-center gap-3 p-2 rounded-lg cursor-pointer transition-colors ${
                          isSelected ? 'bg-pink-500/20 border border-pink-500/40' : 'hover:bg-white/5'
                        }`}
                      >
                        <div className="w-8 h-8 rounded-full overflow-hidden border border-pink-500/40">
                          <img
                            src={user.photos?.[0] || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100'}
                            alt={user.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <span className="text-xs font-bold text-white flex-1">{user.name}</span>
                        <input type="checkbox" checked={isSelected} readOnly className="accent-pink-500" />
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowGroupModal(false)}
                  className="flex-1 secondary-btn py-2 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!groupName || selectedMembers.length === 0}
                  className="flex-1 gradient-btn py-2 text-xs font-bold disabled:opacity-50"
                >
                  Create Group
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
