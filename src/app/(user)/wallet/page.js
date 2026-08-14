'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import {
  Wallet,
  ArrowUpRight,
  ArrowDownLeft,
  Plus,
  Send,
  History,
  ShieldCheck,
  CreditCard,
  CheckCircle,
  AlertCircle,
  Gift,
  Zap,
} from 'lucide-react';

function WalletContent() {
  const { currentUser, wallet, refreshWallet } = useAuth();
  const searchParams = useSearchParams();
  const txRef = searchParams.get('reference');

  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showDepositModal, setShowDepositModal] = useState(false);
  const [showTransferModal, setShowTransferModal] = useState(false);
  const [depositAmount, setDepositAmount] = useState(50);
  const [transferRecipient, setTransferRecipient] = useState('');
  const [transferAmount, setTransferAmount] = useState('');
  const [transferNote, setTransferNote] = useState('');
  const [matchedUsers, setMatchedUsers] = useState([]);
  const [actionLoading, setActionLoading] = useState(false);
  const [message, setMessage] = useState('');

  const fetchWalletData = async () => {
    try {
      const res = await fetch('/api/wallet');
      if (res.ok) {
        const data = await res.json();
        setTransactions(data.transactions || []);
      }

      const matchesRes = await fetch('/api/users/matches');
      if (matchesRes.ok) {
        const data = await matchesRes.json();
        setMatchedUsers(data.matches?.map((m) => m.user) || []);
      }
    } catch (e) {
      console.error('Fetch wallet error:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWalletData();
  }, []);

  // If redirected back from Paystack callback with reference, verify automatically
  useEffect(() => {
    if (txRef) {
      fetch('/api/payments/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reference: txRef }),
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.success) {
            setMessage(data.message);
            refreshWallet();
            fetchWalletData();
          }
        })
        .catch(console.error);
    }
  }, [txRef]);

  const handleDeposit = async (e) => {
    e.preventDefault();
    setActionLoading(true);

    try {
      const initRes = await fetch('/api/payments/initialize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: Number(depositAmount) }),
      });

      const initData = await initRes.json();

      if (initData.authorizationUrl) {
        window.location.href = initData.authorizationUrl;
      } else {
        // Direct sandbox verify
        const verifyRes = await fetch('/api/payments/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ reference: initData.reference }),
        });
        const verifyData = await verifyRes.json();

        if (verifyData.success) {
          setMessage(verifyData.message);
          setShowDepositModal(false);
          refreshWallet();
          fetchWalletData();
        }
      }
    } catch (err) {
      console.error('Deposit error:', err);
    } finally {
      setActionLoading(false);
    }
  };

  const handleTransfer = async (e) => {
    e.preventDefault();
    if (!transferRecipient || !transferAmount) return;

    setActionLoading(true);
    try {
      const res = await fetch('/api/wallet/transfer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recipientId: transferRecipient,
          amount: Number(transferAmount),
          note: transferNote,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setMessage(data.message);
        setShowTransferModal(false);
        setTransferAmount('');
        setTransferNote('');
        refreshWallet();
        fetchWalletData();
      } else {
        alert(data.error || 'Transfer failed');
      }
    } catch (err) {
      console.error('Transfer error:', err);
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      {/* Wallet Balance Hero Card */}
      <div className="glass-panel p-6 sm:p-8 border border-white/15 bg-gradient-to-tr from-pink-900/40 via-purple-950/40 to-gray-900 shadow-2xl rounded-3xl mb-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-pink-500/15 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div>
            <span className="text-xs font-bold text-pink-400 uppercase tracking-wider flex items-center gap-1.5 mb-2">
              <Wallet className="w-4 h-4" /> Personal Wallet Balance
            </span>
            <div className="text-4xl sm:text-5xl font-black text-white tracking-tight mb-2">
              ${wallet?.balance?.toFixed(2) || '0.00'}{' '}
              <span className="text-lg font-bold text-gray-400">{wallet?.currency || 'USD'}</span>
            </div>
            <p className="text-xs text-gray-300">
              Use funds for virtual gifts, post boosts, subscriptions & marketplace purchases.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={() => setShowDepositModal(true)}
              className="gradient-btn py-3 px-6 text-sm font-bold flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Add Money
            </button>
            <button
              onClick={() => setShowTransferModal(true)}
              className="secondary-btn py-3 px-6 text-sm font-bold flex items-center justify-center gap-2"
            >
              <Send className="w-4 h-4 text-pink-400" />
              Send Money
            </button>
          </div>
        </div>
      </div>

      {message && (
        <div className="mb-6 p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center gap-3 text-emerald-400 text-sm">
          <CheckCircle className="w-5 h-5 flex-shrink-0" />
          <span>{message}</span>
        </div>
      )}

      {/* Transactions Stream */}
      <div className="glass-panel p-6 border border-white/10 shadow-xl rounded-2xl">
        <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <History className="w-5 h-5 text-pink-400" />
          Transaction History
        </h2>

        {loading ? (
          <div className="py-12 text-center">
            <div className="w-8 h-8 border-4 border-pink-500/20 border-t-pink-500 rounded-full animate-spin mx-auto mb-2" />
            <p className="text-xs text-gray-400">Loading transactions...</p>
          </div>
        ) : transactions.length === 0 ? (
          <div className="text-center py-10 text-gray-500 text-sm">
            No transactions yet. Add funds or send gifts to see activity here.
          </div>
        ) : (
          <div className="divide-y divide-white/10">
            {transactions.map((tx) => {
              const isPositive = tx.amount > 0;
              return (
                <div key={tx._id} className="py-3.5 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        isPositive
                          ? 'bg-emerald-500/20 text-emerald-400'
                          : 'bg-pink-500/20 text-pink-400'
                      }`}
                    >
                      {isPositive ? (
                        <ArrowDownLeft className="w-5 h-5" />
                      ) : (
                        <ArrowUpRight className="w-5 h-5" />
                      )}
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white capitalize">
                        {tx.description || tx.type}
                      </h4>
                      <span className="text-[11px] text-gray-400">
                        {new Date(tx.createdAt).toLocaleDateString()} at{' '}
                        {new Date(tx.createdAt).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                  </div>

                  <div className="text-right">
                    <span
                      className={`text-sm font-extrabold ${
                        isPositive ? 'text-emerald-400' : 'text-pink-400'
                      }`}
                    >
                      {isPositive ? '+' : ''}
                      ${Math.abs(tx.amount).toFixed(2)}
                    </span>
                    <span className="text-[10px] text-gray-500 block uppercase">{tx.status}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Deposit Modal */}
      {showDepositModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-panel p-6 max-w-md w-full border border-white/10 shadow-2xl">
            <h3 className="text-lg font-bold text-white mb-2">Deposit Funds</h3>
            <p className="text-xs text-gray-400 mb-6">
              Instant and secure payment checkout via Paystack / Card.
            </p>

            <form onSubmit={handleDeposit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase mb-1.5">
                  Amount (USD $)
                </label>
                <div className="grid grid-cols-4 gap-2 mb-3">
                  {[20, 50, 100, 250].map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setDepositAmount(amt)}
                      className={`py-2 rounded-xl text-xs font-bold transition-all ${
                        depositAmount === amt
                          ? 'bg-pink-500 text-white'
                          : 'bg-white/5 text-gray-300 hover:bg-white/10'
                      }`}
                    >
                      ${amt}
                    </button>
                  ))}
                </div>
                <input
                  type="number"
                  min="5"
                  step="1"
                  required
                  value={depositAmount}
                  onChange={(e) => setDepositAmount(e.target.value)}
                  className="custom-input text-sm"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowDepositModal(false)}
                  className="flex-1 secondary-btn py-2.5 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="flex-1 gradient-btn py-2.5 text-xs font-bold"
                >
                  {actionLoading ? 'Processing...' : `Pay $${depositAmount}`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Transfer Funds Modal */}
      {showTransferModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-panel p-6 max-w-md w-full border border-white/10 shadow-2xl">
            <h3 className="text-lg font-bold text-white mb-2">Send Money</h3>
            <p className="text-xs text-gray-400 mb-4">
              Transfer funds instantly to any of your matched friends with zero fees.
            </p>

            <form onSubmit={handleTransfer} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase mb-1.5">
                  Select Recipient
                </label>
                <select
                  required
                  value={transferRecipient}
                  onChange={(e) => setTransferRecipient(e.target.value)}
                  className="custom-input text-sm"
                >
                  <option value="" className="bg-gray-900">Choose a matched friend...</option>
                  {matchedUsers.map((u) => (
                    <option key={u._id} value={u._id} className="bg-gray-900">
                      {u.name} ({u.email || 'Friend'})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase mb-1.5">
                  Amount ($)
                </label>
                <input
                  type="number"
                  min="1"
                  max={wallet?.balance || 1000}
                  step="0.01"
                  required
                  value={transferAmount}
                  onChange={(e) => setTransferAmount(e.target.value)}
                  placeholder="0.00"
                  className="custom-input text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase mb-1.5">
                  Note (Optional)
                </label>
                <input
                  type="text"
                  value={transferNote}
                  onChange={(e) => setTransferNote(e.target.value)}
                  placeholder="e.g. Coffee on me! ☕"
                  className="custom-input text-sm"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowTransferModal(false)}
                  className="flex-1 secondary-btn py-2.5 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading || !transferRecipient || !transferAmount}
                  className="flex-1 gradient-btn py-2.5 text-xs font-bold disabled:opacity-50"
                >
                  {actionLoading ? 'Sending...' : 'Confirm Transfer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default function WalletPage() {
  return (
    <Suspense
      fallback={
        <div className="py-20 text-center">
          <div className="w-8 h-8 border-4 border-pink-500/20 border-t-pink-500 rounded-full animate-spin mx-auto mb-2" />
        </div>
      }
    >
      <WalletContent />
    </Suspense>
  );
}
