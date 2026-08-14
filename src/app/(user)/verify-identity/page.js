'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { ShieldCheck, UploadCloud, CheckCircle, Clock, XCircle, FileText, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function KYCVerificationPage() {
  const { userProfile, refetchAuth } = useAuth();
  const [kycDoc, setKycDoc] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [documentType, setDocumentType] = useState('national_id');
  const [documentNumber, setDocumentNumber] = useState('');
  const [frontImageUrl, setFrontImageUrl] = useState('');
  const [selfieUrl, setSelfieUrl] = useState('');
  const [uploadingFront, setUploadingFront] = useState(false);
  const [uploadingSelfie, setUploadingSelfie] = useState(false);

  const fetchKycStatus = async () => {
    try {
      const res = await fetch('/api/kyc');
      if (res.ok) {
        const data = await res.json();
        setKycDoc(data.kycDoc);
      }
    } catch (e) {
      console.error('Fetch KYC error:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchKycStatus();
  }, []);

  const handleFileUpload = async (file, type) => {
    if (!file) return;

    if (type === 'front') setUploadingFront(true);
    if (type === 'selfie') setUploadingSelfie(true);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch('/api/upload', { method: 'POST', body: formData });
      const data = await res.json();
      if (data.url) {
        if (type === 'front') setFrontImageUrl(data.url);
        if (type === 'selfie') setSelfieUrl(data.url);
      }
    } catch (err) {
      console.error('Upload failed:', err);
    } finally {
      if (type === 'front') setUploadingFront(false);
      if (type === 'selfie') setUploadingSelfie(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!frontImageUrl || !selfieUrl || !documentNumber) return;

    setSubmitting(true);
    try {
      const res = await fetch('/api/kyc', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          documentType,
          documentNumber,
          frontImageUrl,
          selfieUrl,
        }),
      });

      if (res.ok) {
        fetchKycStatus();
        refetchAuth();
      }
    } catch (err) {
      console.error('Submit KYC error:', err);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-pink-500/20 border-t-pink-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="glass-panel p-6 sm:p-8 border border-white/10 shadow-2xl rounded-3xl">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-2xl bg-blue-500/20 text-blue-400 flex items-center justify-center">
            <ShieldCheck className="w-7 h-7" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-white">Identity Verification (KYC)</h1>
            <p className="text-xs text-gray-400">Get a verified badge and unlock full marketplace & VIP privileges</p>
          </div>
        </div>

        {/* KYC Status Indicator */}
        {kycDoc?.status === 'approved' ? (
          <div className="my-6 p-6 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-center">
            <CheckCircle className="w-12 h-12 text-emerald-400 mx-auto mb-2" />
            <h3 className="text-lg font-bold text-white mb-1">Identity Verified Successfully</h3>
            <p className="text-xs text-emerald-300">
              Your profile has official verified badge credentials and is trusted by the community.
            </p>
          </div>
        ) : kycDoc?.status === 'pending' ? (
          <div className="my-6 p-6 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-center">
            <Clock className="w-12 h-12 text-amber-400 mx-auto mb-2 animate-pulse" />
            <h3 className="text-lg font-bold text-white mb-1">Verification In Progress</h3>
            <p className="text-xs text-gray-300">
              Our admin moderation team is currently reviewing your submitted documents. This usually takes 1-2 hours.
            </p>
          </div>
        ) : (
          <>
            {kycDoc?.status === 'rejected' && (
              <div className="my-4 p-4 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs">
                <strong>Verification Rejected:</strong> {kycDoc.rejectionReason || 'Please resubmit clearer photos.'}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5 mt-6">
              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase mb-1.5">
                  Document Type
                </label>
                <select
                  value={documentType}
                  onChange={(e) => setDocumentType(e.target.value)}
                  className="custom-input text-sm"
                >
                  <option value="national_id" className="bg-gray-900">National ID Card</option>
                  <option value="passport" className="bg-gray-900">International Passport</option>
                  <option value="drivers_license" className="bg-gray-900">Driver's License</option>
                  <option value="bvn" className="bg-gray-900">Bank Verification (BVN)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase mb-1.5">
                  ID Document / Passport Number
                </label>
                <input
                  type="text"
                  required
                  value={documentNumber}
                  onChange={(e) => setDocumentNumber(e.target.value)}
                  placeholder="e.g., A12345678"
                  className="custom-input text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Front ID Photo */}
                <div>
                  <label className="block text-xs font-semibold text-gray-300 uppercase mb-1.5">
                    Front Photo of ID
                  </label>
                  {frontImageUrl ? (
                    <div className="relative rounded-2xl overflow-hidden h-36 border border-white/10">
                      <img src={frontImageUrl} alt="ID Front" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => setFrontImageUrl('')}
                        className="absolute top-2 right-2 p-1 rounded-full bg-black/80 text-white text-[10px]"
                      >
                        Change
                      </button>
                    </div>
                  ) : (
                    <label className="border-2 border-dashed border-blue-500/40 rounded-2xl h-36 flex flex-col items-center justify-center p-3 text-center bg-blue-500/5 hover:bg-blue-500/10 cursor-pointer transition-colors">
                      <UploadCloud className="w-6 h-6 text-blue-400 mb-1" />
                      <span className="text-xs font-bold text-white block">
                        {uploadingFront ? 'Uploading...' : 'Upload ID Front'}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleFileUpload(e.target.files?.[0], 'front')}
                        className="hidden"
                        disabled={uploadingFront}
                      />
                    </label>
                  )}
                </div>

                {/* Live Selfie */}
                <div>
                  <label className="block text-xs font-semibold text-gray-300 uppercase mb-1.5">
                    Live Selfie Photo
                  </label>
                  {selfieUrl ? (
                    <div className="relative rounded-2xl overflow-hidden h-36 border border-white/10">
                      <img src={selfieUrl} alt="Selfie" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => setSelfieUrl('')}
                        className="absolute top-2 right-2 p-1 rounded-full bg-black/80 text-white text-[10px]"
                      >
                        Change
                      </button>
                    </div>
                  ) : (
                    <label className="border-2 border-dashed border-blue-500/40 rounded-2xl h-36 flex flex-col items-center justify-center p-3 text-center bg-blue-500/5 hover:bg-blue-500/10 cursor-pointer transition-colors">
                      <UploadCloud className="w-6 h-6 text-blue-400 mb-1" />
                      <span className="text-xs font-bold text-white block">
                        {uploadingSelfie ? 'Uploading...' : 'Upload Selfie Photo'}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleFileUpload(e.target.files?.[0], 'selfie')}
                        className="hidden"
                        disabled={uploadingSelfie}
                      />
                    </label>
                  )}
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting || !frontImageUrl || !selfieUrl || !documentNumber}
                className="w-full gradient-btn py-3.5 mt-4 text-sm font-bold flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {submitting ? 'Submitting Verification...' : 'Submit for Verification'}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
