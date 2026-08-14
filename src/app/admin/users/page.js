'use client';

import React, { useState, useEffect } from 'react';
import { Users, Search, Shield, Ban, CheckCircle, Award, Sparkles } from 'lucide-react';

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('all');
  const [loading, setLoading] = useState(true);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const query = new URLSearchParams();
      if (search) query.append('search', search);
      if (role !== 'all') query.append('role', role);

      const res = await fetch(`/api/admin/users?${query.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setUsers(data.users || []);
      }
    } catch (e) {
      console.error('Fetch users error:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [role]);

  const handleUpdateUser = async (userId, updates) => {
    try {
      const res = await fetch('/api/admin/users', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, ...updates }),
      });

      if (res.ok) {
        setUsers(users.map((u) => (u._id === userId ? { ...u, ...updates } : u)));
      }
    } catch (e) {
      console.error('Update user error:', e);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-white mb-1 flex items-center gap-2">
          <Users className="w-7 h-7 text-purple-400" />
          User Management
        </h1>
        <p className="text-xs sm:text-sm text-gray-400">
          Manage member accounts, permissions, bans, verification badges, and subscriptions
        </p>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email or username..."
            className="custom-input pl-11 py-2.5 text-sm"
          />
        </div>

        <div className="flex gap-2">
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="custom-input py-2.5 text-sm w-auto"
          >
            <option value="all" className="bg-gray-900">All Roles</option>
            <option value="user" className="bg-gray-900">Users</option>
            <option value="admin" className="bg-gray-900">Admins</option>
          </select>

          <button onClick={fetchUsers} className="gradient-btn py-2.5 px-5 text-sm font-bold">
            Filter
          </button>
        </div>
      </div>

      {/* Users Table */}
      <div className="glass-panel border border-white/10 rounded-3xl overflow-hidden shadow-xl">
        {loading ? (
          <div className="py-20 text-center">
            <div className="w-8 h-8 border-4 border-purple-500/20 border-t-purple-500 rounded-full animate-spin mx-auto mb-2" />
            <p className="text-xs text-gray-400">Loading user accounts...</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-gray-300">
              <thead className="bg-white/5 uppercase text-[10px] tracking-wider text-gray-400 font-bold border-b border-white/10">
                <tr>
                  <th className="p-4">User</th>
                  <th className="p-4">Role</th>
                  <th className="p-4">Tier</th>
                  <th className="p-4">KYC Status</th>
                  <th className="p-4">Karma</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {users.map((u) => (
                  <tr key={u._id} className="hover:bg-white/5 transition-colors">
                    <td className="p-4 flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full overflow-hidden border border-purple-500/40 flex-shrink-0">
                        <img
                          src={
                            u.photos?.[0] ||
                            'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100'
                          }
                          alt={u.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div>
                        <span className="font-bold text-white block flex items-center gap-1">
                          {u.name}
                          {u.isVerified && (
                            <Sparkles className="w-3.5 h-3.5 text-blue-400 fill-blue-400" />
                          )}
                        </span>
                        <span className="text-gray-500 text-[11px]">{u.email}</span>
                      </div>
                    </td>

                    <td className="p-4">
                      <select
                        value={u.role}
                        onChange={(e) => handleUpdateUser(u._id, { role: e.target.value })}
                        className="bg-gray-900 border border-white/20 rounded-lg px-2 py-1 text-white font-bold"
                      >
                        <option value="user">User</option>
                        <option value="moderator">Moderator</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>

                    <td className="p-4">
                      <span className="uppercase font-bold text-amber-400 px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/30">
                        {u.subscriptionTier || 'Free'}
                      </span>
                    </td>

                    <td className="p-4">
                      <span
                        className={`capitalize font-bold text-[10px] px-2 py-0.5 rounded-full ${
                          u.kycStatus === 'approved'
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                            : u.kycStatus === 'pending'
                            ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                            : 'bg-gray-800 text-gray-400'
                        }`}
                      >
                        {u.kycStatus || 'Not Started'}
                      </span>
                    </td>

                    <td className="p-4 font-mono font-bold text-white">{u.profileScore || 100}</td>

                    <td className="p-4">
                      {u.isBanned ? (
                        <span className="px-2 py-0.5 rounded-full bg-red-500/20 text-red-400 border border-red-500/30 font-bold text-[10px]">
                          Suspended
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-bold text-[10px]">
                          Active
                        </span>
                      )}
                    </td>

                    <td className="p-4 text-right space-x-2">
                      <button
                        onClick={() => handleUpdateUser(u._id, { isVerified: !u.isVerified })}
                        className="px-2.5 py-1 rounded-lg bg-blue-500/20 text-blue-400 hover:bg-blue-500 hover:text-white border border-blue-500/30 font-bold text-[11px]"
                      >
                        {u.isVerified ? 'Unverify' : 'Verify'}
                      </button>

                      <button
                        onClick={() => handleUpdateUser(u._id, { isBanned: !u.isBanned })}
                        className={`px-2.5 py-1 rounded-lg font-bold text-[11px] ${
                          u.isBanned
                            ? 'bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500 hover:text-white border border-emerald-500/30'
                            : 'bg-red-500/20 text-red-400 hover:bg-red-500 hover:text-white border border-red-500/30'
                        }`}
                      >
                        {u.isBanned ? 'Unban' : 'Ban User'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
