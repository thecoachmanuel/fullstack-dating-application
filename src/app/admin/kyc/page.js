'use client';

import React, { useState, useEffect } from 'react';
import { FileCheck, CheckCircle, XCircle, Clock, Eye, AlertCircle } from 'lucide-react';

export default function AdminKycPage() {
  const [kycDocs, setKycDocs] = useState([]);
  const [statusFilter, setStatusFilter] = useState('pending');
  const [loading, setLoading] = useState(true);
  const [inspectDoc, setInspectDoc] = useState(null);
  const [rejectReason, setRejectReason] = useState('');

  const fetchKycDocs = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/admin/kyc?status=${statusFilter}`);
      if (res.ok) {
        const data = await res.json();
        setKycDocs(data.kycDocs || []);
      }
    } catch (e) {
      console.error('Fetch admin KYC error:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchKycDocs();
  }, [statusFilter]);

  const handleReview = async (docId, status, reason = '') => {
    try {
      const res = await fetch('/api/admin/kyc', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          docId,
          status,
          rejectionReason: reason,
        }),
      });

      if (res.ok) {
        setInspectDoc(null);
        setRejectReason('');
        fetchKycDocs();
      }
    } catch (err) {
      console.error('Review KYC error:', err);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white mb-1 flex items-center gap-2">
            <FileCheck className="w-7 h-7 text-purple-400" />
            KYC Verifications Queue
          </h1>
          <p className="text-xs sm:text-sm text-gray-400">
            Review identity documents, passport scans, and live selfies
          </p>
        </div>

        <div className="flex gap-2">
          {['pending', 'approved', 'rejected'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-4 py-2 rounded-xl text-xs font-bold capitalize transition-all ${
                statusFilter === st
                  ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/30'
                  : 'bg-white/5 text-gray-400 hover:text-white border border-white/10'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="py-20 text-center">
          <div className="w-8 h-8 border-4 border-purple-500/20 border-t-purple-500 rounded-full animate-spin mx-auto mb-2" />
          <p className="text-xs text-gray-400">Loading KYC queue...</p>
        </div>
      ) : kycDocs.length === 0 ? (
        <div className="glass-panel p-12 text-center border border-white/10 rounded-3xl">
          <CheckCircle className="w-12 h-12 text-emerald-400 mx-auto mb-3 opacity-40" />
          <h3 className="text-base font-bold text-white mb-1">Queue is Clear!</h3>
          <p className="text-xs text-gray-400">No {statusFilter} KYC submissions to review.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {kycDocs.map((doc) => (
            <div
              key={doc._id}
              className="glass-panel border border-white/10 p-5 rounded-3xl flex flex-col justify-between shadow-xl"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full overflow-hidden border border-purple-500/40">
                      <img
                        src={
                          doc.userId?.photos?.[0] ||
                          'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100'
                        }
                        alt={doc.userId?.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div>
                      <h4 className="font-bold text-white text-sm">{doc.userId?.name}</h4>
                      <span className="text-[11px] text-gray-400">{doc.userId?.email}</span>
                    </div>
                  </div>
                  <span className="capitalize text-[10px] font-extrabold px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/30">
                    {doc.documentType?.replace('_', ' ')}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 mb-4">
                  <div className="rounded-xl overflow-hidden h-28 bg-gray-900 border border-white/10 relative group">
                    <img src={doc.frontImageUrl} alt="ID Front" className="w-full h-full object-cover" />
                    <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-black/70 text-[9px] text-white">
                      ID Document
                    </span>
                  </div>
                  <div className="rounded-xl overflow-hidden h-28 bg-gray-900 border border-white/10 relative group">
                    <img src={doc.selfieUrl} alt="Selfie" className="w-full h-full object-cover" />
                    <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-black/70 text-[9px] text-white">
                      Selfie
                    </span>
                  </div>
                </div>

                <div className="text-xs text-gray-400 mb-4">
                  <span>Doc Number: <strong className="text-white">{doc.documentNumber}</strong></span>
                </div>
              </div>

              <div className="flex gap-2 pt-3 border-t border-white/10">
                <button
                  onClick={() => setInspectDoc(doc)}
                  className="flex-1 secondary-btn py-2 text-xs font-bold"
                >
                  Inspect & Review
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Inspect Modal */}
      {inspectDoc && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
          <div className="glass-panel p-6 max-w-2xl w-full border border-white/10 shadow-2xl rounded-3xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-white">Review KYC: {inspectDoc.userId?.name}</h3>
              <button onClick={() => setInspectDoc(null)} className="text-gray-400 hover:text-white">
                ✕
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
              <div>
                <span className="text-xs font-bold text-gray-300 block mb-1">
                  Submitted Identity Document ({inspectDoc.documentType})
                </span>
                <div className="rounded-2xl overflow-hidden border border-white/20 h-64 bg-gray-900">
                  <img
                    src={inspectDoc.frontImageUrl}
                    alt="ID"
                    className="w-full h-full object-contain"
                  />
                </div>
              </div>

              <div>
                <span className="text-xs font-bold text-gray-300 block mb-1">
                  Submitted Live Selfie
                </span>
                <div className="rounded-2xl overflow-hidden border border-white/20 h-64 bg-gray-900">
                  <img
                    src={inspectDoc.selfieUrl}
                    alt="Selfie"
                    className="w-full h-full object-contain"
                  />
                </div>
              </div>
            </div>

            <div className="mb-6">
              <label className="block text-xs font-semibold text-gray-300 uppercase mb-1">
                Rejection Reason (If declining verification)
              </label>
              <input
                type="text"
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="e.g., Unclear photo, name mismatch, expired document"
                className="custom-input text-xs py-2"
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => handleReview(inspectDoc._id, 'rejected', rejectReason)}
                className="flex-1 py-3 rounded-2xl bg-red-500/20 text-red-400 hover:bg-red-500 hover:text-white border border-red-500/40 text-xs font-bold transition-all"
              >
                Reject KYC
              </button>
              <button
                onClick={() => handleReview(inspectDoc._id, 'approved')}
                className="flex-1 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold shadow-lg shadow-emerald-500/30 transition-all"
              >
                Approve Verification & Grant Badge
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
