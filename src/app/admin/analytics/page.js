'use client';

import React from 'react';
import { BarChart3, TrendingUp, Users, DollarSign, Activity, Sparkles } from 'lucide-react';

export default function AdminAnalyticsPage() {
  const metricBreakdowns = [
    { label: 'Weekly Active Users (WAU)', value: '84.2%', change: '+12.4%' },
    { label: 'Match-to-Chat Conversion', value: '73.8%', change: '+8.1%' },
    { label: 'Avg Reel Watch Completion', value: '68.5%', change: '+15.2%' },
    { label: 'Average User Lifetime Value', value: '$38.40', change: '+22.0%' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-white mb-1 flex items-center gap-2">
          <BarChart3 className="w-7 h-7 text-purple-400" />
          Advanced Platform Analytics
        </h1>
        <p className="text-xs sm:text-sm text-gray-400">
          In-depth algorithmic metrics, engagement trends, and revenue growth
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {metricBreakdowns.map((m, i) => (
          <div key={i} className="glass-panel p-6 border border-white/10 rounded-3xl shadow-xl">
            <span className="text-xs text-gray-400 font-semibold block mb-2">{m.label}</span>
            <div className="text-3xl font-black text-white mb-1">{m.value}</div>
            <span className="text-xs font-bold text-emerald-400 flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5" />
              {m.change} this month
            </span>
          </div>
        ))}
      </div>

      {/* Analytics Visual Breakdowns */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="glass-panel p-6 border border-white/10 rounded-3xl shadow-xl">
          <h3 className="font-bold text-white text-base mb-4 flex items-center gap-2">
            <Activity className="w-4 h-4 text-pink-400" />
            Revenue Breakdown by Channel
          </h3>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs text-gray-300 font-bold mb-1">
                <span>VIP & Elite Subscriptions</span>
                <span className="text-amber-400">54%</span>
              </div>
              <div className="h-2.5 rounded-full bg-white/10 overflow-hidden">
                <div className="h-full bg-gradient-to-r from-amber-500 to-orange-500 w-[54%]" />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs text-gray-300 font-bold mb-1">
                <span>Virtual Gifting Platform Commissions</span>
                <span className="text-pink-400">28%</span>
              </div>
              <div className="h-2.5 rounded-full bg-white/10 overflow-hidden">
                <div className="h-full bg-gradient-to-r from-pink-500 to-purple-500 w-[28%]" />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs text-gray-300 font-bold mb-1">
                <span>Post & Profile Boosts</span>
                <span className="text-blue-400">18%</span>
              </div>
              <div className="h-2.5 rounded-full bg-white/10 overflow-hidden">
                <div className="h-full bg-gradient-to-r from-blue-500 to-cyan-500 w-[18%]" />
              </div>
            </div>
          </div>
        </div>

        <div className="glass-panel p-6 border border-white/10 rounded-3xl shadow-xl">
          <h3 className="font-bold text-white text-base mb-4 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-purple-400" />
            AI Algorithm Engagement Distribution
          </h3>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs text-gray-300 font-bold mb-1">
                <span>Direct 1-on-1 Messages Sent</span>
                <span className="text-emerald-400">42%</span>
              </div>
              <div className="h-2.5 rounded-full bg-white/10 overflow-hidden">
                <div className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 w-[42%]" />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs text-gray-300 font-bold mb-1">
                <span>Short Video Reels Watch Time</span>
                <span className="text-purple-400">36%</span>
              </div>
              <div className="h-2.5 rounded-full bg-white/10 overflow-hidden">
                <div className="h-full bg-gradient-to-r from-purple-500 to-pink-500 w-[36%]" />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs text-gray-300 font-bold mb-1">
                <span>Dating Match Swiping Activity</span>
                <span className="text-pink-400">22%</span>
              </div>
              <div className="h-2.5 rounded-full bg-white/10 overflow-hidden">
                <div className="h-full bg-gradient-to-r from-pink-500 to-red-500 w-[22%]" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
