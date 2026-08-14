import webpush from 'web-push';
import connectToDatabase from './db';
import PushSubscription from '../models/PushSubscription';
import Notification from '../models/Notification';

const vapidPublicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || 'BEl62iUYgUivxIkv69yViEuiBIa-Ib9-SkvMeAtA3LFgDzkrxZJjSgSnfckj0bEwt3QpxyNV9GBLMNq43P8VQPE';
const vapidPrivateKey = process.env.VAPID_PRIVATE_KEY || 'EEwGszx-nN_49U-2bWz_b9P0K-Q3T3W8-c4qN_6mP8w';
const vapidSubject = process.env.VAPID_SUBJECT || 'mailto:support@euromeet.app';

try {
  webpush.setVapidDetails(vapidSubject, vapidPublicKey, vapidPrivateKey);
} catch (e) {
  console.warn('Web push VAPID configuration error:', e.message);
}

export async function sendPushNotification({ userId, senderId, type, title, message, link = '/' }) {
  try {
    await connectToDatabase();

    // 1. Create in-app notification record
    const notification = await Notification.create({
      userId,
      senderId,
      type,
      title,
      message,
      link,
    });

    // 2. Fetch all user push subscriptions
    const subscriptions = await PushSubscription.find({ userId });

    const payload = JSON.stringify({
      title,
      body: message,
      icon: '/icons/icon-192x192.png',
      badge: '/icons/badge.png',
      data: {
        url: link,
        notificationId: notification._id,
      },
    });

    // 3. Dispatch to all active subscriptions
    const sendPromises = subscriptions.map(async (sub) => {
      try {
        await webpush.sendNotification(
          {
            endpoint: sub.endpoint,
            keys: sub.keys,
          },
          payload
        );
      } catch (err) {
        // If subscription is expired or unsubscribed, delete it
        if (err.statusCode === 404 || err.statusCode === 410) {
          await PushSubscription.deleteOne({ _id: sub._id });
        }
      }
    });

    await Promise.allSettled(sendPromises);
    return notification;
  } catch (error) {
    console.error('Error sending push notification:', error);
    return null;
  }
}
