'use client';

import React, { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { Shield, Eye, Lock, Bell, CheckCircle } from 'lucide-react';
import Link from 'next/link';

export default function PrivacySettingsPage() {
  const { userProfile, updateUserProfile } = useAuth();
  const [showLastSeen, setShowLastSeen] = useState(
    userProfile?.privacySettings?.showLastSeen ?? true
  );
  const [allowMessagesFrom, setAllowMessagesFrom] = useState(
    userProfile?.privacySettings?.allowMessagesFrom || 'everyone'
  );
  const [saved, setSaved] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await updateUserProfile({
        privacySettings: {
          showLastSeen,
          allowMessagesFrom,
        },
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (e) {
      console.error('Update privacy error:', e);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="glass-panel p-6 sm:p-8 border border-white/10 shadow-2xl rounded-3xl">
        <h1 className="text-2xl font-black text-white mb-2 flex items-center gap-2">
          <Shield className="w-6 h-6 text-pink-500" />
          Privacy & Security Settings
        </h1>
        <p className="text-xs text-gray-400 mb-6">
          Manage your online visibility and who can interact with you
        </p>

        {saved && (
          <div className="mb-6 p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center gap-2 text-emerald-400 text-xs font-bold">
            <CheckCircle className="w-4 h-4" />
            Privacy settings updated successfully!
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-6">
          {/* Last seen toggle */}
          <div className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/10">
            <div>
              <h4 className="font-bold text-white text-sm">Show Last Seen & Online Status</h4>
              <p className="text-xs text-gray-400">Let other users see when you were last active</p>
            </div>
            <input
              type="checkbox"
              checked={showLastSeen}
              onChange={(e) => setShowLastSeen(e.target.checked)}
              className="w-5 h-5 accent-pink-500 cursor-pointer"
            />
          </div>

          {/* Messaging permissions */}
          <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
            <h4 className="font-bold text-white text-sm mb-1">Direct Messaging Permissions</h4>
            <p className="text-xs text-gray-400 mb-3">Control who is allowed to send you private messages</p>
            <select
              value={allowMessagesFrom}
              onChange={(e) => setAllowMessagesFrom(e.target.value)}
              className="custom-input text-sm"
            >
              <option value="everyone" className="bg-gray-900">Allow messages from everyone</option>
              <option value="matches_only" className="bg-gray-900">Only people I have matched with</option>
            </select>
          </div>

          <button type="submit" className="gradient-btn py-3 px-8 text-sm font-bold">
            Save Privacy Settings
          </button>
        </form>
      </div>
    </div>
  );
}
