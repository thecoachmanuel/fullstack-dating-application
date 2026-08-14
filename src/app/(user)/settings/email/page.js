'use client';

import React, { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { Mail, CheckCircle } from 'lucide-react';

export default function EmailSettingsPage() {
  const { currentUser } = useAuth();
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [matchAlerts, setMatchAlerts] = useState(true);
  const [marketingEmails, setMarketingEmails] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="glass-panel p-6 sm:p-8 border border-white/10 shadow-2xl rounded-3xl">
        <h1 className="text-2xl font-black text-white mb-2 flex items-center gap-2">
          <Mail className="w-6 h-6 text-pink-500" />
          Email & Notification Preferences
        </h1>
        <p className="text-xs text-gray-400 mb-6">Manage how you receive alerts and email updates</p>

        {saved && (
          <div className="mb-6 p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center gap-2 text-emerald-400 text-xs font-bold">
            <CheckCircle className="w-4 h-4" />
            Email preferences saved!
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-4">
          <div className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/10">
            <div>
              <h4 className="font-bold text-white text-sm">New Match Email Notifications</h4>
              <p className="text-xs text-gray-400">Get notified when someone matches with you</p>
            </div>
            <input
              type="checkbox"
              checked={matchAlerts}
              onChange={(e) => setMatchAlerts(e.target.checked)}
              className="w-5 h-5 accent-pink-500 cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/10">
            <div>
              <h4 className="font-bold text-white text-sm">Direct Message Alerts</h4>
              <p className="text-xs text-gray-400">Receive summary notifications for unread messages</p>
            </div>
            <input
              type="checkbox"
              checked={emailNotifications}
              onChange={(e) => setEmailNotifications(e.target.checked)}
              className="w-5 h-5 accent-pink-500 cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/10">
            <div>
              <h4 className="font-bold text-white text-sm">Product Announcements & News</h4>
              <p className="text-xs text-gray-400">Occasional updates on new features and promotions</p>
            </div>
            <input
              type="checkbox"
              checked={marketingEmails}
              onChange={(e) => setMarketingEmails(e.target.checked)}
              className="w-5 h-5 accent-pink-500 cursor-pointer"
            />
          </div>

          <button type="submit" className="gradient-btn py-3 px-8 text-sm font-bold mt-4">
            Save Preferences
          </button>
        </form>
      </div>
    </div>
  );
}
