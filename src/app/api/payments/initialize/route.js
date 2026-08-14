import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import Transaction from '@/models/Transaction';
import User from '@/models/User';
import { getAuthUser } from '@/lib/auth';

export async function POST(req) {
  try {
    const auth = await getAuthUser(req);
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { amount, type = 'deposit', metadata = {} } = await req.json();
    const payAmount = Number(amount);

    if (!payAmount || payAmount <= 0) {
      return NextResponse.json({ error: 'Valid amount is required' }, { status: 400 });
    }

    await connectToDatabase();
    const user = await User.findById(auth.userId);

    const reference = `tx_${Date.now()}_${Math.random().toString(36).substring(7)}`;

    // Create pending transaction record
    await Transaction.create({
      userId: auth.userId,
      type,
      amount: payAmount,
      currency: 'USD',
      reference,
      status: 'pending',
      description: `Wallet top-up / ${type}`,
    });

    const paystackSecret = process.env.PAYSTACK_SECRET_KEY;

    // If Paystack is configured, call Paystack API, otherwise return standard reference for direct verify
    let authorizationUrl = null;

    if (paystackSecret && !paystackSecret.includes('placeholder')) {
      try {
        const response = await fetch('https://api.paystack.co/transaction/initialize', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${paystackSecret}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            email: user.email,
            amount: Math.round(payAmount * 100), // convert to subunit / cents
            reference,
            callback_url: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/wallet?reference=${reference}`,
            metadata: {
              userId: auth.userId,
              type,
              ...metadata,
            },
          }),
        });

        const data = await response.json();
        if (data.status) {
          authorizationUrl = data.data.authorization_url;
        }
      } catch (err) {
        console.warn('Paystack call failed, using sandbox flow:', err.message);
      }
    }

    return NextResponse.json({
      reference,
      authorizationUrl,
      amount: payAmount,
      key: process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY,
    });
  } catch (error) {
    console.error('Initialize payment error:', error);
    return NextResponse.json({ error: 'Failed to initialize payment' }, { status: 500 });
  }
}
