'use client';

import React, { useState, useEffect } from 'react';
import { Settings, CheckCircle, Save } from 'lucide-react';

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState({
    appName: 'EuroMeet Online',
    seoDescription: 'The premier social, dating, and marketplace super app.',
    defaultCurrency: 'USD',
    features: {
      videoCalling: true,
      marketplace: true,
      reels: true,
      walletTransfers: true,
      virtualGifts: true,
      aiFeed: true,
    },
  });
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);

  const fetchSettings = async () => {
    try {
      const res = await fetch('/api/admin/settings');
      if (res.ok) {
        const data = await res.json();
        if (data.settings) setSettings(data.settings);
      }
    } catch (e) {
      console.error('Fetch settings error:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });

      if (res.ok) {
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
      }
    } catch (err) {
      console.error('Save settings error:', err);
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center">
        <div className="w-8 h-8 border-4 border-purple-500/20 border-t-purple-500 rounded-full animate-spin mx-auto mb-2" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-white mb-1 flex items-center gap-2">
          <Settings className="w-7 h-7 text-purple-400" />
          Global Site Settings
        </h1>
        <p className="text-xs sm:text-sm text-gray-400">
          Configure branding, SEO meta tags, and toggles for platform feature modules
        </p>
      </div>

      {saved && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center gap-2 text-emerald-400 text-xs font-bold">
          <CheckCircle className="w-4 h-4" />
          Site settings saved and applied platform-wide!
        </div>
      )}

      <form onSubmit={handleSave} className="glass-panel p-6 sm:p-8 border border-white/10 rounded-3xl shadow-xl space-y-6">
        <div>
          <label className="block text-xs font-semibold text-gray-300 uppercase mb-1.5">
            Application Brand Name
          </label>
          <input
            type="text"
            required
            value={settings.appName}
            onChange={(e) => setSettings({ ...settings, appName: e.target.value })}
            className="custom-input text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-300 uppercase mb-1.5">
            Default SEO Meta Description
          </label>
          <textarea
            rows={3}
            value={settings.seoDescription}
            onChange={(e) => setSettings({ ...settings, seoDescription: e.target.value })}
            className="custom-input text-sm"
          />
        </div>

        {/* Feature Toggles */}
        <div>
          <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-3">
            Active Feature Modules
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {Object.keys(settings.features || {}).map((featKey) => (
              <label
                key={featKey}
                className="flex items-center justify-between p-3.5 rounded-2xl bg-white/5 border border-white/10 cursor-pointer hover:bg-white/10 transition-colors"
              >
                <span className="text-xs font-bold text-white capitalize">
                  {featKey.replace(/([A-Z])/g, ' $1')}
                </span>
                <input
                  type="checkbox"
                  checked={settings.features[featKey]}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      features: { ...settings.features, [featKey]: e.target.checked },
                    })
                  }
                  className="w-4 h-4 accent-purple-500"
                />
              </label>
            ))}
          </div>
        </div>

        <button
          type="submit"
          className="gradient-btn py-3 px-8 text-sm font-bold flex items-center gap-2"
        >
          <Save className="w-4 h-4" />
          Save Settings
        </button>
      </form>
    </div>
  );
}
