'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, ShoppingBag, UploadCloud, Send } from 'lucide-react';

export default function CreateListingPage() {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    category: 'electronics',
    condition: 'good',
    location: 'Berlin, Germany',
    images: [],
  });
  const [imageUrl, setImageUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const body = new FormData();
    body.append('file', file);

    try {
      const res = await fetch('/api/upload', { method: 'POST', body });
      const data = await res.json();
      if (data.url) {
        setImageUrl(data.url);
        setFormData({ ...formData, images: [data.url] });
      }
    } catch (err) {
      console.error('Upload error:', err);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.price) return;

    setLoading(true);
    try {
      const res = await fetch('/api/marketplace', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          images: imageUrl ? [imageUrl] : [],
        }),
      });

      if (res.ok) {
        const data = await res.json();
        router.push(`/marketplace/${data.listing._id}`);
      }
    } catch (err) {
      console.error('Create listing error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <Link
        href="/marketplace"
        className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-white mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Marketplace
      </Link>

      <div className="glass-panel p-6 sm:p-8 border border-white/10 shadow-2xl">
        <h1 className="text-2xl font-extrabold text-white mb-1 flex items-center gap-2">
          <ShoppingBag className="w-6 h-6 text-pink-500" />
          Create New Listing
        </h1>
        <p className="text-xs text-gray-400 mb-6">List an item for sale in the community marketplace</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-300 uppercase mb-1.5">
              Item Title
            </label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="e.g., Sony Alpha A7 III Camera (Body Only)"
              className="custom-input text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-300 uppercase mb-1.5">
                Price (USD $)
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                required
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                placeholder="120.00"
                className="custom-input text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-300 uppercase mb-1.5">
                Category
              </label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="custom-input text-sm"
              >
                <option value="electronics" className="bg-gray-900">Electronics</option>
                <option value="fashion" className="bg-gray-900">Fashion & Style</option>
                <option value="vehicles" className="bg-gray-900">Vehicles</option>
                <option value="real-estate" className="bg-gray-900">Real Estate</option>
                <option value="services" className="bg-gray-900">Services</option>
                <option value="collectibles" className="bg-gray-900">Collectibles</option>
                <option value="other" className="bg-gray-900">Other</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-300 uppercase mb-1.5">
                Condition
              </label>
              <select
                value={formData.condition}
                onChange={(e) => setFormData({ ...formData, condition: e.target.value })}
                className="custom-input text-sm"
              >
                <option value="new" className="bg-gray-900">Brand New</option>
                <option value="like-new" className="bg-gray-900">Like New</option>
                <option value="good" className="bg-gray-900">Good</option>
                <option value="fair" className="bg-gray-900">Fair</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-300 uppercase mb-1.5">
                Location
              </label>
              <input
                type="text"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                placeholder="City, Country"
                className="custom-input text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-300 uppercase mb-1.5">
              Description
            </label>
            <textarea
              required
              rows={4}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Describe condition, specifications, reasons for selling, and pickup details..."
              className="custom-input text-sm"
            />
          </div>

          {/* Image Upload */}
          <div>
            <label className="block text-xs font-semibold text-gray-300 uppercase mb-1.5">
              Product Photo
            </label>
            {imageUrl ? (
              <div className="relative rounded-2xl overflow-hidden max-h-60 border border-white/10">
                <img src={imageUrl} alt="Product" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => setImageUrl('')}
                  className="absolute top-2 right-2 p-1.5 rounded-full bg-black/80 text-white text-xs hover:bg-black"
                >
                  Change Photo
                </button>
              </div>
            ) : (
              <label className="border-2 border-dashed border-pink-500/40 rounded-2xl p-6 text-center bg-pink-500/5 hover:bg-pink-500/10 cursor-pointer block transition-colors">
                <UploadCloud className="w-8 h-8 text-pink-400 mx-auto mb-2" />
                <span className="text-xs font-bold text-white block">
                  {uploading ? 'Uploading Photo...' : 'Click to Upload Photo'}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                  disabled={uploading}
                />
              </label>
            )}
          </div>

          <button
            type="submit"
            disabled={loading || uploading}
            className="w-full gradient-btn py-3 mt-4 text-sm font-bold flex items-center justify-center gap-2"
          >
            <Send className="w-4 h-4" />
            Publish Marketplace Listing
          </button>
        </form>
      </div>
    </div>
  );
}
