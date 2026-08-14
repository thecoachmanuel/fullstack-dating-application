'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useNotifications } from '@/context/NotificationContext';
import { Flame, Heart, Video, MessageCircle, ShoppingBag } from 'lucide-react';

export default function BottomNav() {
  const pathname = usePathname();
  const { unreadMessagesCount } = useNotifications();

  const isAuthPage = pathname === '/login' || pathname === '/signup' || pathname === '/confirm-login';
  const isAdminPage = pathname.startsWith('/admin');

  if (isAuthPage || isAdminPage) return null;

  const items = [
    { href: '/feed', icon: Flame, label: 'Feed' },
    { href: '/discover', icon: Heart, label: 'Dating' },
    { href: '/reels', icon: Video, label: 'Reels' },
    { href: '/conversations', icon: MessageCircle, label: 'Chat', badge: unreadMessagesCount },
    { href: '/marketplace', icon: ShoppingBag, label: 'Market' },
  ];

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 glass-nav border-t border-white/10 px-3 py-2 flex items-center justify-around">
      {items.map((item) => {
        const Icon = item.icon;
        const isActive = pathname === item.href || (item.href !== '/feed' && pathname.startsWith(item.href));
        const badgeCount = item.badge || 0;

        return (
          <Link
            key={item.href}
            href={item.href}
            className={`relative flex flex-col items-center gap-1 py-1 px-3 rounded-xl transition-all ${
              isActive ? 'text-pink-400 font-bold' : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            <div className="relative">
              <Icon className={`w-5 h-5 ${isActive ? 'scale-110 text-pink-400' : ''}`} />
              {badgeCount > 0 && (
                <span className="absolute -top-1 -right-2 min-w-[15px] h-[15px] px-1 rounded-full bg-pink-500 text-white text-[9px] font-black flex items-center justify-center animate-pulse shadow-md shadow-pink-500/50">
                  {badgeCount > 9 ? '9+' : badgeCount}
                </span>
              )}
            </div>
            <span className="text-[10px]">{item.label}</span>
          </Link>
        );
      })}
    </div>
  );
}
