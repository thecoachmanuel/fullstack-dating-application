import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import Transaction from '@/models/Transaction';
import Wallet from '@/models/Wallet';
import User from '@/models/User';
import { getAuthUser } from '@/lib/auth';

export async function POST(req) {
  try {
    const auth = await getAuthUser(req);
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { reference } = await req.json();
    if (!reference) {
      return NextResponse.json({ error: 'Transaction reference is required' }, { status: 400 });
    }

    await connectToDatabase();

    const transaction = await Transaction.findOne({ reference });
    if (!transaction) {
      return NextResponse.json({ error: 'Transaction record not found' }, { status: 404 });
    }

    if (transaction.status === 'completed') {
      return NextResponse.json({ success: true, message: 'Transaction already completed' });
    }

    const paystackSecret = process.env.PAYSTACK_SECRET_KEY;
    let verified = true;

    if (paystackSecret && !paystackSecret.includes('placeholder')) {
      try {
        const res = await fetch(`https://api.paystack.co/transaction/verify/${reference}`, {
          headers: { Authorization: `Bearer ${paystackSecret}` },
        });
        const data = await res.json();
        verified = data.status && data.data.status === 'success';
      } catch (err) {
        console.warn('Paystack verify error:', err);
      }
    }

    if (!verified) {
      transaction.status = 'failed';
      await transaction.save();
      return NextResponse.json({ error: 'Payment verification failed' }, { status: 400 });
    }

    // Credit user's wallet
    let wallet = await Wallet.findOne({ userId: transaction.userId });
    if (!wallet) {
      wallet = await Wallet.create({ userId: transaction.userId, balance: 0 });
    }

    wallet.balance += transaction.amount;
    await wallet.save();

    transaction.status = 'completed';
    await transaction.save();

    return NextResponse.json({
      success: true,
      message: `Successfully credited $${transaction.amount.toFixed(2)} to your wallet`,
      newBalance: wallet.balance,
    });
  } catch (error) {
    console.error('Verify payment error:', error);
    return NextResponse.json({ error: 'Payment verification error' }, { status: 500 });
  }
}
