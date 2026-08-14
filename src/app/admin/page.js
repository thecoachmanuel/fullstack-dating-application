'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Users,
  ShieldCheck,
  DollarSign,
  FileCheck,
  Flag,
  ShoppingBag,
  ArrowUpRight,
  Sparkles,
  TrendingUp,
} from 'lucide-react';

export default function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    try {
      const res = await fetch('/api/admin/stats');
      if (res.ok) {
        const statsData = await res.json();
        setData(statsData);
      }
    } catch (err) {
      console.error('Fetch admin stats error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="py-20 text-center">
        <div className="w-10 h-10 border-4 border-purple-500/20 border-t-purple-500 rounded-full animate-spin mx-auto mb-3" />
        <p className="text-sm text-gray-400">Loading admin metrics...</p>
      </div>
    );
  }

  const stats = data?.stats || {};

  const statCards = [
    {
      title: 'Total Users',
      value: stats.totalUsers || 0,
      icon: Users,
      color: 'from-blue-500/20 to-indigo-500/20 text-blue-400 border-blue-500/30',
      link: '/admin/users',
    },
    {
      title: 'Gross Revenue Volume',
      value: `$${(stats.totalRevenue || 0).toFixed(2)}`,
      icon: DollarSign,
      color: 'from-emerald-500/20 to-teal-500/20 text-emerald-400 border-emerald-500/30',
      link: '/admin/analytics',
    },
    {
      title: 'Pending KYC Reviews',
      value: stats.pendingKyc || 0,
      icon: FileCheck,
      color: 'from-amber-500/20 to-orange-500/20 text-amber-400 border-amber-500/30',
      link: '/admin/kyc',
    },
    {
      title: 'Pending Content Reports',
      value: stats.pendingReports || 0,
      icon: Flag,
      color: 'from-red-500/20 to-pink-500/20 text-red-400 border-red-500/30',
      link: '/admin/moderation',
    },
    {
      title: 'Active Marketplace Listings',
      value: stats.totalListings || 0,
      icon: ShoppingBag,
      color: 'from-purple-500/20 to-pink-500/20 text-purple-400 border-purple-500/30',
      link: '/admin/listings',
    },
    {
      title: 'Verified Users',
      value: stats.verifiedUsers || 0,
      icon: ShieldCheck,
      color: 'from-cyan-500/20 to-blue-500/20 text-cyan-400 border-cyan-500/30',
      link: '/admin/users',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Top Header */}
      <div>
        <h1 className="text-3xl font-black text-white mb-1">Executive Dashboard</h1>
        <p className="text-sm text-gray-400">
          Real-time system health, revenue statistics, KYC queue, and user moderation
        </p>
      </div>

      {/* Metrics Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {statCards.map((card, i) => {
          const Icon = card.icon;
          return (
            <Link
              key={i}
              href={card.link}
              className={`p-6 rounded-3xl bg-gradient-to-tr ${card.color} border shadow-xl transition-all hover:scale-[1.02] flex items-center justify-between group`}
            >
              <div>
                <span className="text-xs font-bold uppercase tracking-wider block mb-1 text-gray-300">
                  {card.title}
                </span>
                <div className="text-3xl font-black text-white">{card.value}</div>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Icon className="w-6 h-6" />
              </div>
            </Link>
          );
        })}
      </div>

      {/* Activity Streams Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Registrations */}
        <div className="glass-panel p-6 border border-white/10 rounded-3xl shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-white text-base flex items-center gap-2">
              <Users className="w-4 h-4 text-purple-400" />
              Recent Registrations
            </h3>
            <Link href="/admin/users" className="text-xs text-purple-400 font-bold hover:underline">
              View All →
            </Link>
          </div>

          <div className="divide-y divide-white/10">
            {(data?.recentUsers || []).map((u) => (
              <div key={u._id} className="py-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full overflow-hidden border border-purple-500/40">
                    <img
                      src={u.photos?.[0] || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100'}
                      alt={u.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-white block">{u.name}</span>
                    <span className="text-[11px] text-gray-400">{u.email}</span>
                  </div>
                </div>
                <span className="text-[10px] px-2.5 py-1 rounded-full uppercase font-bold bg-white/5 border border-white/10 text-gray-300">
                  {u.role}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Financial Transactions */}
        <div className="glass-panel p-6 border border-white/10 rounded-3xl shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-white text-base flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-400" />
              Recent Transactions
            </h3>
            <Link href="/admin/analytics" className="text-xs text-emerald-400 font-bold hover:underline">
              Analytics →
            </Link>
          </div>

          <div className="divide-y divide-white/10">
            {(data?.recentTransactions || []).map((tx) => (
              <div key={tx._id} className="py-3 flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-white capitalize block">
                    {tx.description || tx.type}
                  </span>
                  <span className="text-[11px] text-gray-400">User: {tx.userId?.name || 'Member'}</span>
                </div>
                <div className="text-right">
                  <span className="text-xs font-black text-emerald-400 block">
                    +${Math.abs(tx.amount).toFixed(2)}
                  </span>
                  <span className="text-[10px] text-gray-500 uppercase">{tx.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
