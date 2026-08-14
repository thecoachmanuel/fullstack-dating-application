'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/context/AuthContext';
import { Phone, PhoneOff, Video, Mic, MicOff, VideoOff, Maximize2, Minimize2 } from 'lucide-react';

export default function CallManager() {
  const { currentUser } = useAuth();
  const [incomingCall, setIncomingCall] = useState(null);
  const [activeCall, setActiveCall] = useState(null);
  const [isAudioMuted, setIsAudioMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);

  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const localStreamRef = useRef(null);

  // Poll for incoming calls every 4 seconds when logged in
  useEffect(() => {
    if (!currentUser) return;

    const checkCalls = async () => {
      if (activeCall) return; // already in call

      try {
        const res = await fetch('/api/calls');
        if (res.ok) {
          const data = await res.json();
          if (data.incomingCall) {
            setIncomingCall(data.incomingCall);
          } else {
            setIncomingCall(null);
          }
        }
      } catch (err) {
        // silent catch
      }
    };

    const interval = setInterval(checkCalls, 4000);
    return () => clearInterval(interval);
  }, [currentUser, activeCall]);

  const answerCall = async () => {
    if (!incomingCall) return;

    try {
      // Start local media stream
      const stream = await navigator.mediaDevices.getUserMedia({
        video: incomingCall.type === 'video',
        audio: true,
      });

      localStreamRef.current = stream;
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }

      // Update call session to connected
      await fetch(`/api/calls/${incomingCall._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'connected' }),
      });

      setActiveCall(incomingCall);
      setIncomingCall(null);
    } catch (err) {
      console.error('Failed to answer call with media:', err);
      // Fallback answer
      setActiveCall(incomingCall);
      setIncomingCall(null);
    }
  };

  const rejectCall = async () => {
    if (!incomingCall) return;

    await fetch(`/api/calls/${incomingCall._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'rejected' }),
    });

    setIncomingCall(null);
  };

  const endCall = async () => {
    if (activeCall) {
      await fetch(`/api/calls/${activeCall._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'ended' }),
      });
    }

    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((track) => track.stop());
      localStreamRef.current = null;
    }

    setActiveCall(null);
    setIncomingCall(null);
  };

  const toggleAudio = () => {
    if (localStreamRef.current) {
      const audioTrack = localStreamRef.current.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setIsAudioMuted(!audioTrack.enabled);
      }
    }
  };

  const toggleVideo = () => {
    if (localStreamRef.current) {
      const videoTrack = localStreamRef.current.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        setIsVideoOff(!videoTrack.enabled);
      }
    }
  };

  return (
    <>
      {/* Incoming Call Popup Notification */}
      {incomingCall && !activeCall && (
        <div className="fixed top-6 right-6 z-50 glass-panel p-5 border border-pink-500/40 shadow-2xl shadow-pink-500/30 animate-bounce max-w-sm w-full">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-pink-500 flex-shrink-0">
              <img
                src={incomingCall.callerId?.photos?.[0] || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200'}
                alt={incomingCall.callerId?.name}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex-1">
              <h4 className="font-bold text-white text-base">{incomingCall.callerId?.name || 'Incoming Caller'}</h4>
              <p className="text-xs text-pink-400 font-semibold animate-pulse">
                Incoming {incomingCall.type === 'video' ? 'Video' : 'Audio'} Call...
              </p>
            </div>
          </div>

          <div className="flex gap-3 mt-4">
            <button
              onClick={rejectCall}
              className="flex-1 py-2.5 rounded-xl bg-red-500/20 text-red-400 hover:bg-red-500 hover:text-white border border-red-500/40 flex items-center justify-center gap-2 font-bold text-sm transition-all"
            >
              <PhoneOff className="w-4 h-4" />
              Decline
            </button>
            <button
              onClick={answerCall}
              className="flex-1 py-2.5 rounded-xl bg-emerald-500 text-white hover:bg-emerald-600 shadow-lg shadow-emerald-500/30 flex items-center justify-center gap-2 font-bold text-sm transition-all animate-pulse"
            >
              <Phone className="w-4 h-4" />
              Accept
            </button>
          </div>
        </div>
      )}

      {/* Active Call Modal Overlay */}
      {activeCall && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-xl flex flex-col items-center justify-between p-6">
          {/* Header */}
          <div className="w-full max-w-4xl flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full border border-pink-500 overflow-hidden">
                <img
                  src={activeCall.callerId?.photos?.[0] || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200'}
                  alt="User"
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <h3 className="font-bold text-white text-lg">
                  {activeCall.callerId?.name || activeCall.receiverId?.name || 'Call in Progress'}
                </h3>
                <span className="text-xs text-emerald-400 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                  Live Connected
                </span>
              </div>
            </div>
          </div>

          {/* Video Grid */}
          <div className="w-full max-w-4xl flex-1 my-6 relative rounded-3xl overflow-hidden bg-gray-900 border border-white/10 flex items-center justify-center shadow-2xl">
            {/* Remote Feed Simulated Display */}
            <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-b from-gray-900 via-indigo-950/40 to-gray-900">
              <div className="w-28 h-28 rounded-full border-4 border-pink-500/60 overflow-hidden shadow-2xl shadow-pink-500/40 mb-4 animate-float">
                <img
                  src={activeCall.callerId?.photos?.[0] || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400'}
                  alt="Remote User"
                  className="w-full h-full object-cover"
                />
              </div>
              <h2 className="text-2xl font-extrabold text-white mb-1">
                {activeCall.callerId?.name || 'Partner'}
              </h2>
              <p className="text-sm text-gray-400">High-Definition WebRTC Streaming</p>
            </div>

            {/* Local Video Picture-in-Picture */}
            <div className="absolute bottom-4 right-4 w-36 h-48 sm:w-44 sm:h-60 rounded-2xl overflow-hidden border-2 border-pink-500/50 bg-black shadow-2xl">
              <video
                ref={localVideoRef}
                autoPlay
                playsInline
                muted
                className={`w-full h-full object-cover ${isVideoOff ? 'hidden' : ''}`}
              />
              {isVideoOff && (
                <div className="w-full h-full flex items-center justify-center text-xs text-gray-400 bg-gray-800">
                  Camera Off
                </div>
              )}
            </div>
          </div>

          {/* Call Controls */}
          <div className="flex items-center gap-4 bg-white/10 backdrop-blur-md px-6 py-3 rounded-full border border-white/20">
            <button
              onClick={toggleAudio}
              className={`p-3.5 rounded-full transition-all ${
                isAudioMuted ? 'bg-red-500 text-white' : 'bg-white/10 text-white hover:bg-white/20'
              }`}
              title={isAudioMuted ? 'Unmute' : 'Mute'}
            >
              {isAudioMuted ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
            </button>

            <button
              onClick={toggleVideo}
              className={`p-3.5 rounded-full transition-all ${
                isVideoOff ? 'bg-red-500 text-white' : 'bg-white/10 text-white hover:bg-white/20'
              }`}
              title={isVideoOff ? 'Turn Video On' : 'Turn Video Off'}
            >
              {isVideoOff ? <VideoOff className="w-6 h-6" /> : <Video className="w-6 h-6" />}
            </button>

            <button
              onClick={endCall}
              className="p-4 rounded-full bg-red-600 hover:bg-red-700 text-white shadow-xl shadow-red-600/40 transition-all hover:scale-105"
              title="End Call"
            >
              <PhoneOff className="w-7 h-7" />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
