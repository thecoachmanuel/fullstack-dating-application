'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { useNotifications } from '@/context/NotificationContext';
import {
  Heart,
  Flame,
  MessageCircle,
  Video,
  ShoppingBag,
  Wallet,
  ShieldCheck,
  Crown,
  Sun,
  Moon,
  LogOut,
  User,
  Menu,
  X,
  Compass,
  Bell,
  Gift,
  PhoneCall,
  Sparkles,
  CheckCircle,
  Zap,
} from 'lucide-react';

function formatTimeAgo(dateString) {
  if (!dateString) return '';
  const now = new Date();
  const date = new Date(dateString);
  const diffInSeconds = Math.floor((now - date) / 1000);

  if (diffInSeconds < 60) return 'Just now';
  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) return `${diffInHours}h ago`;
  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays < 7) return `${diffInDays}d ago`;
  return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
}

export default function Navbar() {
  const pathname = usePathname();
  const { currentUser, userProfile, wallet, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const {
    notifications,
    unreadNotificationsCount,
    unreadMessagesCount,
    markAsRead,
    markAllAsRead,
  } = useNotifications();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close notifications dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setNotificationsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // When bell icon is clicked, open dropdown and auto-mark notifications as read
  const handleToggleNotifications = () => {
    const nextState = !notificationsOpen;
    setNotificationsOpen(nextState);
    if (nextState && unreadNotificationsCount > 0) {
      markAllAsRead();
    }
  };

  // If on login or signup, render minimal navbar
  const isAuthPage = pathname === '/login' || pathname === '/signup' || pathname === '/confirm-login';
  const isAdminPage = pathname.startsWith('/admin');

  if (isAuthPage || isAdminPage) {
    return null;
  }

  const navLinks = [
    { href: '/feed', label: 'Feed', icon: Flame },
    { href: '/discover', label: 'Dating', icon: Heart },
    { href: '/reels', label: 'Reels', icon: Video },
    { href: '/conversations', label: 'Messages', icon: MessageCircle, badge: unreadMessagesCount },
    { href: '/marketplace', label: 'Market', icon: ShoppingBag },
    { href: '/find-friends', label: 'Discover', icon: Compass },
  ];

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'like':
      case 'match':
        return (
          <div className="w-8 h-8 rounded-full bg-pink-500/20 text-pink-500 flex items-center justify-center flex-shrink-0">
            <Heart className="w-4 h-4 fill-pink-500" />
          </div>
        );
      case 'gift':
        return (
          <div className="w-8 h-8 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center flex-shrink-0">
            <Gift className="w-4 h-4" />
          </div>
        );
      case 'call':
        return (
          <div className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center flex-shrink-0">
            <PhoneCall className="w-4 h-4" />
          </div>
        );
      case 'wallet':
        return (
          <div className="w-8 h-8 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center flex-shrink-0">
            <Wallet className="w-4 h-4" />
          </div>
        );
      case 'kyc':
        return (
          <div className="w-8 h-8 rounded-full bg-purple-500/20 text-purple-400 flex items-center justify-center flex-shrink-0">
            <ShieldCheck className="w-4 h-4" />
          </div>
        );
      default:
        return (
          <div className="w-8 h-8 rounded-full bg-purple-500/20 text-purple-400 flex items-center justify-center flex-shrink-0">
            <Sparkles className="w-4 h-4" />
          </div>
        );
    }
  };

  return (
    <nav className="sticky top-0 z-50 glass-nav">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/feed" className="flex items-center gap-2 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-pink-500 via-purple-500 to-indigo-500 flex items-center justify-center shadow-lg shadow-pink-500/30 group-hover:scale-105 transition-transform">
              <Heart className="w-6 h-6 text-white fill-white animate-pulse" />
            </div>
            <span className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-pink-500 via-purple-400 to-indigo-400 bg-clip-text text-transparent">
              EuroMeet<span className="text-white text-xs font-semibold uppercase ml-1 px-1.5 py-0.5 rounded bg-pink-500/20 border border-pink-500/30">PRO</span>
            </span>
          </Link>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center space-x-1 lg:space-x-2">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href || (link.href !== '/feed' && pathname.startsWith(link.href));
              const badgeCount = link.badge || 0;

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`relative flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-semibold transition-all ${
                    isActive
                      ? 'bg-gradient-to-r from-pink-500/20 to-purple-500/20 text-pink-400 border border-pink-500/30'
                      : 'text-gray-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-pink-400' : ''}`} />
                  {link.label}

                  {badgeCount > 0 && (
                    <span className="min-w-[1.25rem] h-5 px-1.5 rounded-full bg-pink-500 text-white text-[11px] font-extrabold flex items-center justify-center animate-pulse shadow-md shadow-pink-500/40">
                      {badgeCount > 99 ? '99+' : badgeCount}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>

          {/* Right Action Icons */}
          <div className="hidden md:flex items-center space-x-3">
            {currentUser && (
              <>
                {/* Wallet Balance Badge */}
                <Link
                  href="/wallet"
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold hover:bg-emerald-500/20 transition-colors"
                >
                  <Wallet className="w-3.5 h-3.5" />
                  <span>${wallet?.balance?.toFixed(2) || '0.00'}</span>
                </Link>

                {/* VIP Upgrade */}
                <Link
                  href="/subscriptions"
                  className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-bold hover:bg-amber-500/20 transition-colors"
                >
                  <Crown className="w-3.5 h-3.5" />
                  <span>VIP</span>
                </Link>

                {/* Admin Access if Role is Admin */}
                {currentUser.role === 'admin' && (
                  <Link
                    href="/admin"
                    className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-purple-500/20 border border-purple-500/40 text-purple-300 text-xs font-bold hover:bg-purple-500/30 transition-colors"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Admin</span>
                  </Link>
                )}

                {/* Live Notifications Bell & Auto-Read Dropdown */}
                <div className="relative" ref={dropdownRef}>
                  <button
                    onClick={handleToggleNotifications}
                    className={`relative p-2 rounded-xl transition-all ${
                      notificationsOpen
                        ? 'bg-pink-500/20 text-pink-400 border border-pink-500/30'
                        : 'text-gray-400 hover:text-white hover:bg-white/5'
                    }`}
                    title="Notifications"
                  >
                    <Bell className="w-5 h-5" />
                    {unreadNotificationsCount > 0 && (
                      <span className="absolute top-1.5 right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-pink-500 text-white text-[10px] font-black flex items-center justify-center animate-bounce shadow-md shadow-pink-500/50">
                        {unreadNotificationsCount > 99 ? '99+' : unreadNotificationsCount}
                      </span>
                    )}
                  </button>

                  {/* Dropdown Menu */}
                  {notificationsOpen && (
                    <div className="absolute right-0 mt-3 w-84 sm:w-96 glass-panel border border-white/15 shadow-2xl rounded-2xl overflow-hidden z-50 animate-in fade-in zoom-in-95 duration-150">
                      {/* Dropdown Header */}
                      <div className="p-4 border-b border-white/10 flex items-center justify-between bg-white/5 backdrop-blur-md">
                        <div className="flex items-center gap-2">
                          <h4 className="font-extrabold text-sm text-white flex items-center gap-2">
                            Notifications
                            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                          </h4>
                        </div>
                        <span className="text-[11px] text-gray-400 font-medium">
                          {notifications.length} recent
                        </span>
                      </div>

                      {/* Notification Items List */}
                      <div className="max-h-96 overflow-y-auto divide-y divide-white/10 scrollbar-thin">
                        {notifications.length === 0 ? (
                          <div className="py-12 text-center">
                            <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-3 text-gray-500">
                              <Bell className="w-6 h-6" />
                            </div>
                            <h5 className="font-bold text-white text-sm mb-0.5">No notifications yet</h5>
                            <p className="text-xs text-gray-400">
                              When you get matches, likes, gifts, or calls, they will appear here.
                            </p>
                          </div>
                        ) : (
                          notifications.map((n) => (
                            <Link
                              key={n._id}
                              href={n.link || '/feed'}
                              onClick={() => {
                                markAsRead(n._id);
                                setNotificationsOpen(false);
                              }}
                              className="p-3.5 flex items-start gap-3 transition-all hover:bg-white/10 group block"
                            >
                              {/* Sender Photo or Icon */}
                              {n.senderId?.photos?.[0] ? (
                                <div className="relative flex-shrink-0">
                                  <div className="w-10 h-10 rounded-full overflow-hidden border border-pink-500/40">
                                    <img
                                      src={n.senderId.photos[0]}
                                      alt={n.senderId.name}
                                      className="w-full h-full object-cover"
                                    />
                                  </div>
                                  <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-gray-900 flex items-center justify-center border border-white/20">
                                    <Heart className="w-2.5 h-2.5 text-pink-500 fill-pink-500" />
                                  </div>
                                </div>
                              ) : (
                                getNotificationIcon(n.type)
                              )}

                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between gap-2 mb-0.5">
                                  <span className="text-xs font-bold text-white group-hover:text-pink-400 transition-colors truncate">
                                    {n.title}
                                  </span>
                                  <span className="text-[10px] text-gray-400 whitespace-nowrap font-medium">
                                    {formatTimeAgo(n.createdAt)}
                                  </span>
                                </div>
                                <p className="text-xs text-gray-300 line-clamp-2 leading-relaxed">
                                  {n.message}
                                </p>
                              </div>
                            </Link>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* User Avatar & Profile */}
                <Link
                  href={`/profile/${currentUser.id || currentUser._id}`}
                  className="flex items-center gap-2 pl-2 group"
                >
                  <div className="w-9 h-9 rounded-full bg-gray-800 border-2 border-pink-500/50 overflow-hidden flex items-center justify-center group-hover:border-pink-400 transition-colors">
                    {userProfile?.photos?.[0] ? (
                      <img
                        src={userProfile.photos[0]}
                        alt={userProfile.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <User className="w-5 h-5 text-gray-400" />
                    )}
                  </div>
                </Link>
              </>
            )}

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl text-gray-400 hover:text-white hover:bg-white/5 transition-colors"
              title="Toggle Theme"
            >
              {theme === 'dark' ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5 text-purple-400" />}
            </button>

            {/* Logout Button */}
            {currentUser ? (
              <button
                onClick={logout}
                className="p-2 rounded-xl text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                title="Logout"
              >
                <LogOut className="w-5 h-5" />
              </button>
            ) : (
              <Link href="/login" className="gradient-btn text-sm py-1.5 px-4">
                Login
              </Link>
            )}
          </div>

          {/* Mobile Actions Toolbar */}
          <div className="flex md:hidden items-center space-x-2">
            {currentUser && (
              <button
                onClick={handleToggleNotifications}
                className="relative p-2 rounded-xl text-gray-400 hover:text-white"
              >
                <Bell className="w-5 h-5" />
                {unreadNotificationsCount > 0 && (
                  <span className="absolute top-1 right-1 min-w-[16px] h-[16px] px-1 rounded-full bg-pink-500 text-white text-[9px] font-black flex items-center justify-center">
                    {unreadNotificationsCount}
                  </span>
                )}
              </button>
            )}

            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl text-gray-400 hover:text-white"
            >
              {theme === 'dark' ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5 text-purple-400" />}
            </button>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl text-gray-300 hover:text-white"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden glass-panel mx-4 my-2 p-4 border border-white/10 flex flex-col gap-2">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const badgeCount = link.badge || 0;

            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium text-gray-200 hover:bg-white/10"
              >
                <div className="flex items-center gap-3">
                  <Icon className="w-5 h-5 text-pink-400" />
                  {link.label}
                </div>

                {badgeCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-pink-500 text-white text-[10px] font-bold">
                    {badgeCount}
                  </span>
                )}
              </Link>
            );
          })}
          <hr className="border-white/10 my-2" />
          {currentUser ? (
            <>
              <Link
                href={`/profile/${currentUser.id || currentUser._id}`}
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-3 px-3 py-2 rounded-xl text-sm text-gray-200"
              >
                <User className="w-4 h-4 text-gray-400" /> Profile
              </Link>
              <Link
                href="/wallet"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-3 px-3 py-2 rounded-xl text-sm text-gray-200"
              >
                <Wallet className="w-4 h-4 text-emerald-400" /> Wallet (${wallet?.balance?.toFixed(2) || '0.00'})
              </Link>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  logout();
                }}
                className="flex items-center gap-3 px-3 py-2 rounded-xl text-sm text-red-400 text-left"
              >
                <LogOut className="w-4 h-4" /> Logout
              </button>
            </>
          ) : (
            <Link
              href="/login"
              onClick={() => setMobileMenuOpen(false)}
              className="gradient-btn text-center text-sm py-2"
            >
              Sign In
            </Link>
          )}
        </div>
      )}
    </nav>
  );
}
