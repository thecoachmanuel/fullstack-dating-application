'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import {
  ArrowLeft,
  Send,
  Image as ImageIcon,
  Eye,
  Gift,
  Video,
  Phone,
  Sparkles,
  Lock,
  Flame,
  CheckCheck,
} from 'lucide-react';

export default function ChatRoomPage() {
  const { type, id } = useParams();
  const { currentUser, wallet, refreshWallet } = useAuth();
  const router = useRouter();

  const [conversation, setConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [otherUser, setOtherUser] = useState(null);
  const [text, setText] = useState('');
  const [isViewOnce, setIsViewOnce] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [gifts, setGifts] = useState([]);
  const [showGiftModal, setShowGiftModal] = useState(false);
  const [openedViewOnceModal, setOpenedViewOnceModal] = useState(null);

  const messagesEndRef = useRef(null);

  // Initialize or fetch conversation
  const initChat = async () => {
    try {
      if (type === 'direct') {
        // Fetch target user info
        const userRes = await fetch(`/api/users/${id}`);
        if (userRes.ok) {
          const userData = await userRes.json();
          setOtherUser(userData.user);
        }

        // Get or create conversation
        const convRes = await fetch('/api/chat/conversations', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ recipientId: id }),
        });

        if (convRes.ok) {
          const convData = await convRes.json();
          setConversation(convData.conversation);
          loadMessages(convData.conversation._id);
        }
      } else if (type === 'group') {
        const convRes = await fetch('/api/chat/conversations');
        if (convRes.ok) {
          const convData = await convRes.json();
          const targetConv = convData.conversations?.find((c) => c._id === id);
          if (targetConv) {
            setConversation(targetConv);
            loadMessages(targetConv._id);
          }
        }
      }
    } catch (err) {
      console.error('Init chat error:', err);
    }
  };

  const loadMessages = async (convId) => {
    try {
      const res = await fetch(`/api/chat/messages?conversationId=${convId}`);
      if (res.ok) {
        const data = await res.json();
        setMessages(data.messages || []);
      }
    } catch (e) {
      console.error('Load messages error:', e);
    }
  };

  const fetchGifts = async () => {
    try {
      const res = await fetch('/api/gifts');
      if (res.ok) {
        const data = await res.json();
        setGifts(data.gifts || []);
      }
    } catch (e) {
      console.error('Fetch gifts error:', e);
    }
  };

  useEffect(() => {
    initChat();
    fetchGifts();
  }, [type, id]);

  // Poll for new messages every 3 seconds
  useEffect(() => {
    if (!conversation) return;
    const interval = setInterval(() => {
      loadMessages(conversation._id);
    }, 3000);
    return () => clearInterval(interval);
  }, [conversation]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (e) => {
    e?.preventDefault();
    if (!text.trim() || !conversation) return;

    const messageText = text;
    setText('');

    try {
      const res = await fetch('/api/chat/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          conversationId: conversation._id,
          receiverId: otherUser?._id,
          text: messageText,
          isViewOnce,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setMessages((prev) => [...prev, data.message]);
        setIsViewOnce(false);
      }
    } catch (err) {
      console.error('Send message error:', err);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !conversation) return;

    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const uploadRes = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      const uploadData = await uploadRes.json();

      if (uploadData.url) {
        const res = await fetch('/api/chat/messages', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            conversationId: conversation._id,
            receiverId: otherUser?._id,
            mediaUrl: uploadData.url,
            mediaType: 'image',
            isViewOnce,
          }),
        });

        if (res.ok) {
          const data = await res.json();
          setMessages((prev) => [...prev, data.message]);
          setIsViewOnce(false);
        }
      }
    } catch (err) {
      console.error('Upload error:', err);
    } finally {
      setUploading(false);
    }
  };

  const handleSendGift = async (gift) => {
    if (!otherUser) return;

    try {
      const res = await fetch('/api/gifts/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          giftId: gift._id,
          recipientId: otherUser._id,
          message: `Sent you a ${gift.name}!`,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setShowGiftModal(false);
        refreshWallet();

        // Also post in chat
        await fetch('/api/chat/messages', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            conversationId: conversation._id,
            receiverId: otherUser._id,
            text: `Sent a virtual gift: ${gift.icon} ${gift.name}`,
            mediaType: 'gift',
            giftData: {
              giftId: gift._id,
              giftName: gift.name,
              cost: gift.cost,
            },
          }),
        });

        loadMessages(conversation._id);
      } else {
        alert(data.error || 'Failed to send gift');
      }
    } catch (err) {
      console.error('Gift error:', err);
    }
  };

  const handleStartCall = async (callType) => {
    if (!otherUser) return;

    if (userProfile?.subscriptionTier === 'free') {
      if (confirm('👑 HD Audio & Video Calling is an exclusive VIP & Elite feature. Would you like to view VIP Subscriptions now?')) {
        router.push('/subscriptions');
      }
      return;
    }

    try {
      const res = await fetch('/api/calls', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          receiverId: otherUser._id,
          type: callType,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        alert(`Calling ${otherUser.name}... Ringing on receiver's end.`);
      } else if (data.requiresUpgrade) {
        if (confirm(`${data.error}\n\nGo to Subscriptions?`)) {
          router.push('/subscriptions');
        }
      } else {
        alert(data.error || 'Failed to initiate call');
      }
    } catch (err) {
      console.error('Call error:', err);
    }
  };

  const handleOpenViewOnce = async (msg) => {
    const isMine = msg.senderId?._id === currentUser?._id;
    const isAlreadyViewed = msg.viewedBy?.some((v) => v.userId === currentUser?._id);

    if (isMine || isAlreadyViewed) return;

    setOpenedViewOnceModal(msg);

    // Mark as viewed on server
    await fetch(`/api/chat/messages/${msg._id}/view`, { method: 'POST' });
  };

  const displayName = type === 'group' ? conversation?.groupName : otherUser?.name || 'User';
  const displayPhoto =
    type === 'group'
      ? conversation?.groupAvatar || 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=200'
      : otherUser?.photos?.[0] || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200';

  return (
    <div className="max-w-4xl mx-auto h-[calc(100vh-64px)] flex flex-col glass-panel border border-white/10 overflow-hidden">
      {/* Chat Top Header */}
      <div className="p-3.5 border-b border-white/10 flex items-center justify-between bg-white/5 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <Link href="/conversations" className="p-1.5 rounded-lg text-gray-400 hover:text-white">
            <ArrowLeft className="w-5 h-5" />
          </Link>

          <div className="relative w-10 h-10 rounded-full overflow-hidden border border-pink-500/50">
            <img src={displayPhoto} alt={displayName} className="w-full h-full object-cover" />
          </div>

          <div>
            <h2 className="font-bold text-white text-sm flex items-center gap-1.5">
              {displayName}
              {otherUser?.isVerified && <Sparkles className="w-3.5 h-3.5 text-blue-400 fill-blue-400" />}
            </h2>
            <span className="text-[11px] text-emerald-400 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              Online
            </span>
          </div>
        </div>

        {/* Header Call & Gift Action Buttons */}
        {type === 'direct' && (
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowGiftModal(true)}
              className="p-2 rounded-xl text-amber-400 hover:bg-amber-500/10 border border-amber-500/30"
              title="Send Gift"
            >
              <Gift className="w-4 h-4" />
            </button>

            <button
              onClick={() => handleStartCall('audio')}
              className="p-2 rounded-xl text-gray-300 hover:text-white hover:bg-white/10"
              title="Audio Call"
            >
              <Phone className="w-4 h-4" />
            </button>

            <button
              onClick={() => handleStartCall('video')}
              className="p-2 rounded-xl text-pink-400 hover:bg-pink-500/10 border border-pink-500/30"
              title="WebRTC Video Call"
            >
              <Video className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Messages Stream */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((msg) => {
          const isMine = msg.senderId?._id === currentUser?._id;
          const isViewed = msg.viewedBy?.some((v) => v.userId === currentUser?._id);

          return (
            <div key={msg._id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[75%] rounded-2xl p-3.5 shadow-md ${
                  isMine
                    ? 'bg-gradient-to-tr from-pink-600 to-purple-600 text-white rounded-br-none'
                    : 'bg-gray-800/90 text-gray-100 border border-white/10 rounded-bl-none'
                }`}
              >
                {/* View-Once Photo/Media Message */}
                {msg.isViewOnce ? (
                  <div
                    onClick={() => handleOpenViewOnce(msg)}
                    className={`flex items-center gap-2 p-3 rounded-xl cursor-pointer ${
                      isMine
                        ? 'bg-white/20'
                        : isViewed
                        ? 'bg-white/5 opacity-50 cursor-not-allowed'
                        : 'bg-pink-500/20 border border-pink-500/40 animate-pulse'
                    }`}
                  >
                    <Eye className="w-5 h-5 text-pink-300" />
                    <div>
                      <span className="text-xs font-bold block">
                        {isViewed ? 'View-once photo expired' : 'View-once photo (Tap to view)'}
                      </span>
                      <span className="text-[10px] text-pink-200">Disappears after opening</span>
                    </div>
                  </div>
                ) : (
                  <>
                    {/* Normal Media Attachment */}
                    {msg.mediaUrl && (
                      <div className="rounded-xl overflow-hidden mb-2 border border-white/10">
                        <img src={msg.mediaUrl} alt="attachment" className="w-full max-h-60 object-cover" />
                      </div>
                    )}

                    {/* Virtual Gift Notification In-Chat */}
                    {msg.mediaType === 'gift' && (
                      <div className="flex items-center gap-2 p-2 rounded-lg bg-amber-500/20 border border-amber-500/30 text-amber-300 font-bold text-xs mb-1">
                        <Gift className="w-4 h-4" />
                        <span>{msg.text}</span>
                      </div>
                    )}

                    {msg.text && msg.mediaType !== 'gift' && (
                      <p className="text-sm whitespace-pre-wrap">{msg.text}</p>
                    )}
                  </>
                )}

                <div className="flex items-center justify-end gap-1 text-[10px] text-white/70 mt-1">
                  <span>
                    {new Date(msg.createdAt).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                  {isMine && <CheckCheck className="w-3.5 h-3.5" />}
                </div>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Toolbar */}
      <form onSubmit={handleSendMessage} className="p-3 border-t border-white/10 bg-white/5 flex items-center gap-2">
        <label className="p-2 rounded-xl text-gray-400 hover:text-pink-400 cursor-pointer hover:bg-white/5">
          <ImageIcon className="w-5 h-5" />
          <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
        </label>

        <button
          type="button"
          onClick={() => setIsViewOnce(!isViewOnce)}
          className={`p-2 rounded-xl text-xs font-bold flex items-center gap-1 transition-colors ${
            isViewOnce
              ? 'bg-pink-500 text-white shadow-lg shadow-pink-500/40'
              : 'text-gray-400 hover:text-white hover:bg-white/5'
          }`}
          title="Toggle View Once"
        >
          <Eye className="w-4 h-4" />
          <span className="hidden sm:inline">1x</span>
        </button>

        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={isViewOnce ? 'Send view-once text or photo...' : 'Type a message...'}
          className="custom-input py-2.5 text-sm flex-1"
        />

        <button
          type="submit"
          disabled={!text.trim() && !uploading}
          className="gradient-btn py-2.5 px-4 font-bold text-sm disabled:opacity-40"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>

      {/* View-Once Photo Viewer Modal */}
      {openedViewOnceModal && (
        <div className="fixed inset-0 z-50 bg-black/95 flex flex-col items-center justify-center p-4">
          <div className="max-w-md w-full text-center">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs text-pink-400 font-bold flex items-center gap-1">
                <Eye className="w-4 h-4" /> View-Once Media
              </span>
              <button
                onClick={() => setOpenedViewOnceModal(null)}
                className="gradient-btn py-1 px-4 text-xs font-bold"
              >
                Done
              </button>
            </div>

            <div className="rounded-2xl overflow-hidden border border-white/20 shadow-2xl mb-4">
              <img
                src={openedViewOnceModal.mediaUrl}
                alt="View once"
                className="w-full max-h-[70vh] object-contain"
              />
            </div>
            <p className="text-xs text-gray-500">This photo will be locked once closed.</p>
          </div>
        </div>
      )}

      {/* Send Virtual Gift Modal */}
      {showGiftModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-panel p-6 max-w-md w-full border border-amber-500/40 shadow-2xl">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Gift className="w-5 h-5 text-amber-400" />
                Send Virtual Gift to {otherUser?.name}
              </h3>
              <button onClick={() => setShowGiftModal(false)} className="text-gray-400 hover:text-white">
                ✕
              </button>
            </div>

            <p className="text-xs text-gray-400 mb-4">
              Wallet Balance: <strong className="text-emerald-400">${wallet?.balance?.toFixed(2)}</strong>
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6 max-h-64 overflow-y-auto">
              {gifts.map((gift) => (
                <button
                  key={gift._id}
                  onClick={() => handleSendGift(gift)}
                  className="p-3 rounded-2xl bg-white/5 border border-white/10 hover:border-amber-500/50 hover:bg-amber-500/10 flex flex-col items-center gap-1.5 transition-all text-center group"
                >
                  <span className="text-3xl group-hover:scale-110 transition-transform">{gift.icon}</span>
                  <span className="text-xs font-bold text-white truncate w-full">{gift.name}</span>
                  <span className="text-[11px] font-extrabold text-amber-400">${gift.cost.toFixed(2)}</span>
                </button>
              ))}
            </div>

            <button
              onClick={() => setShowGiftModal(false)}
              className="w-full secondary-btn py-2 text-xs font-semibold"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
