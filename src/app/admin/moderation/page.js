'use client';

import React, { useState, useEffect } from 'react';
import { Flag, ShieldAlert, CheckCircle, Ban, Trash2, Eye } from 'lucide-react';

export default function AdminModerationPage() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchReports = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/admin/moderation');
      if (res.ok) {
        const data = await res.json();
        setReports(data.reports || []);
      }
    } catch (e) {
      console.error('Fetch reports error:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleAction = async (reportId, action, banUser = false, deleteContent = false) => {
    try {
      const res = await fetch('/api/admin/moderation', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reportId, action, banUser, deleteContent }),
      });

      if (res.ok) {
        fetchReports();
      }
    } catch (e) {
      console.error('Moderation action error:', e);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-white mb-1 flex items-center gap-2">
          <Flag className="w-7 h-7 text-red-400" />
          Content & Safety Moderation
        </h1>
        <p className="text-xs sm:text-sm text-gray-400">
          Review reported users, inappropriate posts, scam marketplace listings, and abuse tickets
        </p>
      </div>

      {loading ? (
        <div className="py-20 text-center">
          <div className="w-8 h-8 border-4 border-purple-500/20 border-t-purple-500 rounded-full animate-spin mx-auto mb-2" />
          <p className="text-xs text-gray-400">Loading reports...</p>
        </div>
      ) : reports.length === 0 ? (
        <div className="glass-panel p-12 text-center border border-white/10 rounded-3xl">
          <CheckCircle className="w-12 h-12 text-emerald-400 mx-auto mb-3 opacity-40" />
          <h3 className="text-base font-bold text-white mb-1">No Pending Reports</h3>
          <p className="text-xs text-gray-400">The community is clean and safe.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {reports.map((report) => (
            <div
              key={report._id}
              className="glass-panel p-6 border border-white/10 rounded-3xl shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6"
            >
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <span className="px-3 py-1 rounded-full uppercase text-[10px] font-extrabold bg-red-500/20 text-red-400 border border-red-500/30">
                    {report.reason.replace('_', ' ')}
                  </span>
                  <span className="text-xs text-gray-400">
                    Type: <strong className="text-white uppercase">{report.contentType}</strong>
                  </span>
                </div>

                <div className="flex items-center gap-6 text-xs text-gray-300 mb-3">
                  <div>
                    Reporter: <strong className="text-white">{report.reporterId?.name || 'Member'}</strong>
                  </div>
                  {report.reportedId && (
                    <div>
                      Reported User:{' '}
                      <strong className="text-white">{report.reportedId?.name || 'Member'}</strong>
                    </div>
                  )}
                </div>

                {report.details && (
                  <p className="text-xs text-gray-400 bg-white/5 p-3 rounded-xl border border-white/5 mb-3">
                    "{report.details}"
                  </p>
                )}
              </div>

              <div className="flex flex-wrap sm:flex-col gap-2 w-full sm:w-auto">
                <button
                  onClick={() => handleAction(report._id, 'dismissed')}
                  className="secondary-btn py-2 px-4 text-xs font-bold"
                >
                  Dismiss Report
                </button>

                <button
                  onClick={() => handleAction(report._id, 'resolved', false, true)}
                  className="py-2 px-4 rounded-xl bg-amber-500/20 text-amber-400 hover:bg-amber-500 hover:text-white border border-amber-500/30 text-xs font-bold transition-all"
                >
                  Delete Offending Content
                </button>

                <button
                  onClick={() => handleAction(report._id, 'resolved', true, true)}
                  className="py-2 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-lg shadow-red-600/30 transition-all"
                >
                  Ban Abuser & Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
