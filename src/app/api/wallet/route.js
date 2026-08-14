import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import Wallet from '@/models/Wallet';
import Transaction from '@/models/Transaction';
import { getAuthUser } from '@/lib/auth';

export async function GET(req) {
  try {
    const auth = await getAuthUser(req);
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectToDatabase();

    let wallet = await Wallet.findOne({ userId: auth.userId });
    if (!wallet) {
      wallet = await Wallet.create({ userId: auth.userId, balance: 100.0, currency: 'USD' });
    }

    const transactions = await Transaction.find({ userId: auth.userId })
      .populate('recipientId', 'name photos')
      .sort({ createdAt: -1 })
      .limit(50);

    return NextResponse.json({
      wallet: {
        balance: wallet.balance,
        currency: wallet.currency,
      },
      transactions,
    });
  } catch (error) {
    console.error('Fetch wallet error:', error);
    return NextResponse.json({ error: 'Failed to fetch wallet' }, { status: 500 });
  }
}
