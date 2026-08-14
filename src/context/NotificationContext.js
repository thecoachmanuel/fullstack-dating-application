'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { useAuth } from './AuthContext';

const NotificationContext = createContext({
  notifications: [],
  unreadNotificationsCount: 0,
  unreadMessagesCount: 0,
  markAsRead: async () => {},
  markAllAsRead: async () => {},
  refreshNotifications: async () => {},
});

export const NotificationProvider = ({ children }) => {
  const { currentUser } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [unreadNotificationsCount, setUnreadNotificationsCount] = useState(0);
  const [unreadMessagesCount, setUnreadMessagesCount] = useState(0);
  const prevTotalsRef = useRef({ notifs: 0, msgs: 0 });

  const fetchNotificationData = useCallback(async () => {
    if (!currentUser) return;

    try {
      const res = await fetch('/api/notifications');
      if (res.ok) {
        const data = await res.json();
        setNotifications(data.notifications || []);
        const newNotifs = data.unreadNotificationsCount || 0;
        const newMsgs = data.unreadMessagesCount || 0;

        setUnreadNotificationsCount(newNotifs);
        setUnreadMessagesCount(newMsgs);

        // Update document title badge
        const totalUnread = newNotifs + newMsgs;
        if (typeof document !== 'undefined') {
          if (totalUnread > 0) {
            document.title = `(${totalUnread}) EuroMeet Online`;
          } else {
            document.title = 'EuroMeet Online';
          }
        }

        prevTotalsRef.current = { notifs: newNotifs, msgs: newMsgs };
      }
    } catch (e) {
      console.error('Error fetching live notifications:', e);
    }
  }, [currentUser]);

  // Initial fetch and continuous real-time polling loop
  useEffect(() => {
    if (!currentUser) {
      setNotifications([]);
      setUnreadNotificationsCount(0);
      setUnreadMessagesCount(0);
      return;
    }

    fetchNotificationData();
    const interval = setInterval(fetchNotificationData, 3000); // 3-second live heartbeat

    return () => clearInterval(interval);
  }, [currentUser, fetchNotificationData]);

  const markAsRead = async (notificationId) => {
    try {
      setNotifications((prev) =>
        prev.map((n) => (n._id === notificationId ? { ...n, read: true } : n))
      );
      setUnreadNotificationsCount((prev) => Math.max(0, prev - 1));

      await fetch('/api/notifications', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notificationId }),
      });
    } catch (e) {
      console.error('Error marking notification read:', e);
    }
  };

  const markAllAsRead = async () => {
    try {
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      setUnreadNotificationsCount(0);

      await fetch('/api/notifications', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ markAll: true }),
      });
    } catch (e) {
      console.error('Error marking all notifications read:', e);
    }
  };

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadNotificationsCount,
        unreadMessagesCount,
        markAsRead,
        markAllAsRead,
        refreshNotifications: fetchNotificationData,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => useContext(NotificationContext);
