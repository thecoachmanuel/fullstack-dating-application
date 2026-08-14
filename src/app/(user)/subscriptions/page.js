'use client';

import React, { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { Crown, Check, Sparkles, Zap, Shield, Heart, CheckCircle2 } from 'lucide-react';
import Link from 'next/link';

export default function SubscriptionsPage() {
  const { currentUser, userProfile, wallet, refetchAuth, refreshWallet } = useAuth();
  const [loadingTier, setLoadingTier] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');

  const tiers = [
    {
      id: 'free',
      name: 'Standard Free',
      price: 0,
      period: 'Forever',
      description: 'Core social and dating essentials to connect with locals.',
      features: [
        'Unlimited Match Swiping & Likes',
        'Direct 1-on-1 & Group Chat',
        'Upload Photos, Stories & Posts',
        'Standard Community Marketplace Access',
        'Standard Profile Listing',
      ],
      badgeColor: 'bg-gray-700',
    },
    {
      id: 'vip',
      name: 'VIP Gold',
      price: 19.99,
      period: 'Monthly',
      description: 'Supercharge your dating discoverability, video calls and reach.',
      features: [
        'Everything in Free',
        'HD Video & Audio Calling 1-on-1',
        'Unlock "Who Liked You" Dating Radar',
        '1.5x Multiplier in AI Feed Ranking',
        '2 Free Monthly Post Boosts',
        'Gold VIP Profile Crown Badge',
      ],
      popular: true,
      badgeColor: 'bg-amber-500',
    },
    {
      id: 'elite',
      name: 'Elite Super VIP',
      price: 49.99,
      period: 'Monthly',
      description: 'The ultimate VIP pass for creators, power daters & founders.',
      features: [
        'Everything in VIP Gold',
        '2.5x Top AI Feed Algorithm Priority',
        '10 Free Monthly Post Boosts',
        'Featured Top Marketplace Product Placement',
        'Zero Commission Marketplace Trading',
        'Verified Elite Diamond Crown Badge',
        'Priority Direct Match Visibility',
      ],
      badgeColor: 'bg-gradient-to-r from-purple-500 to-pink-500',
    },
  ];

  const handleUpgrade = async (tier) => {
    if (tier.id === currentTier) return;
    if (tier.price === 0) return;

    if ((wallet?.balance || 0) < tier.price) {
      alert(`Insufficient wallet balance ($${wallet?.balance?.toFixed(2) || '0.00'}). Please add at least $${tier.price.toFixed(2)} in your Wallet first.`);
      return;
    }

    setLoadingTier(tier.id);
    try {
      const res = await fetch('/api/subscriptions/upgrade', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tier: tier.id }),
      });

      const data = await res.json();
      if (res.ok) {
        setSuccessMessage(data.message);
        await refetchAuth();
        await refreshWallet();
        setTimeout(() => setSuccessMessage(''), 5000);
      } else {
        alert(data.error || 'Failed to upgrade subscription');
      }
    } catch (err) {
      console.error('Upgrade error:', err);
    } finally {
      setLoadingTier(null);
    }
  };

  const currentTier = userProfile?.subscriptionTier || 'free';

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="text-center max-w-2xl mx-auto mb-10">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-bold mb-4">
          <Crown className="w-4 h-4" />
          EuroMeet VIP Subscriptions
        </div>
        <h1 className="text-3xl sm:text-5xl font-black text-white mb-3">
          Unlock Exclusive <span className="gradient-text">Tier Features</span>
        </h1>
        <p className="text-sm sm:text-base text-gray-300">
          Get verified, boost your algorithmic reach, enjoy HD video calling, and stand out across Europe.
        </p>
      </div>

      {successMessage && (
        <div className="max-w-md mx-auto mb-8 p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center gap-3 text-emerald-400 text-sm font-bold shadow-lg">
          <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Tier Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {tiers.map((tier) => {
          const isCurrent = currentTier === tier.id;
          return (
            <div
              key={tier.id}
              className={`glass-panel p-6 sm:p-8 rounded-3xl border flex flex-col justify-between transition-all relative shadow-xl ${
                tier.popular
                  ? 'border-amber-500/50 shadow-amber-500/10 ring-1 ring-amber-500/30 scale-[1.02]'
                  : 'border-white/10'
              }`}
            >
              {tier.popular && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 text-white font-extrabold text-[10px] tracking-wider uppercase shadow-md">
                  Most Popular
                </span>
              )}

              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-black text-white">{tier.name}</h3>
                  {isCurrent && (
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                      Active Plan
                    </span>
                  )}
                </div>

                <p className="text-xs text-gray-400 mb-6 min-h-[36px]">{tier.description}</p>

                <div className="mb-6">
                  <span className="text-4xl font-black text-white">${tier.price}</span>
                  {tier.price > 0 && <span className="text-xs text-gray-400"> / month</span>}
                </div>

                <div className="space-y-3 mb-8">
                  <span className="text-xs font-bold text-gray-300 uppercase tracking-wider block">
                    Plan Privileges
                  </span>
                  {tier.features.map((feat, i) => (
                    <div key={i} className="flex items-center gap-2.5 text-xs text-gray-300">
                      <div className="w-4 h-4 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center flex-shrink-0">
                        <Check className="w-3 h-3" />
                      </div>
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                {isCurrent ? (
                  <button
                    disabled
                    className="w-full py-3 rounded-2xl bg-white/10 text-gray-400 font-bold text-xs cursor-default"
                  >
                    Current Plan
                  </button>
                ) : tier.price === 0 ? (
                  <button
                    disabled
                    className="w-full py-3 rounded-2xl bg-white/5 text-gray-400 font-bold text-xs"
                  >
                    Default Plan
                  </button>
                ) : (
                  <button
                    onClick={() => handleUpgrade(tier)}
                    disabled={loadingTier === tier.id}
                    className={`w-full py-3 rounded-2xl font-bold text-xs shadow-lg transition-all ${
                      tier.id === 'elite'
                        ? 'gradient-btn'
                        : 'bg-gradient-to-r from-amber-500 to-orange-500 text-white hover:opacity-90'
                    }`}
                  >
                    {loadingTier === tier.id
                      ? 'Upgrading...'
                      : `Upgrade to ${tier.name} ($${tier.price})`}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Wallet Balance callout */}
      <div className="mt-10 p-5 rounded-2xl glass-panel border border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h4 className="font-bold text-white text-sm">Your Wallet Balance</h4>
          <p className="text-xs text-gray-400">
            Subscription fees are securely debited from your personal wallet.
          </p>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-xl font-black text-emerald-400 font-mono">
            ${wallet?.balance?.toFixed(2) || '0.00'} USD
          </span>
          <Link href="/wallet" className="secondary-btn py-2 px-4 text-xs font-bold">
            Add Funds
          </Link>
        </div>
      </div>
    </div>
  );
}
