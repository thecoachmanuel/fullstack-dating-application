import { NextResponse } from 'next/server';
import { sendPushNotification } from '@/lib/push';
import { getAuthUser } from '@/lib/auth';

export async function POST(req) {
  try {
    const auth = await getAuthUser(req);
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { userId, type, title, message, link } = await req.json();

    const notification = await sendPushNotification({
      userId: userId || auth.userId,
      senderId: auth.userId,
      type: type || 'system',
      title: title || 'Notification',
      message: message || '',
      link: link || '/',
    });

    return NextResponse.json({ success: true, notification });
  } catch (error) {
    console.error('Send push error:', error);
    return NextResponse.json({ error: 'Failed to send notification' }, { status: 500 });
  }
}
