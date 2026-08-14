# EuroMeet Online 2.0: Fullstack Social & Dating Super App

## 🌟 Overview

Welcome to **EuroMeet Online 2.0**! The entire project has been converted into a unified, high-performance **Fullstack Next.js** application. It combines the best of social media, dating applications, reels, peer-to-peer marketplaces, and community engagement.

All Supabase and Firebase dependencies have been completely replaced with **MongoDB**, **JWT authentication**, **GridFS/MongoDB media storage**, and standards-compliant **Web Push (VAPID)** notifications.

---

## ✨ Key Features & Architecture

### 👤 Core & Account
- **Fullstack Next.js App Router:** Server and client components running seamlessly on a single port (`3000`).
- **Secure JWT Authentication:** HTTP-only cookies and Bearer tokens with bcrypt password hashing.
- **Edge Middleware Security:** Route protection for user sessions and administrator role verification.
- **Detailed Profiles:** Photo uploads directly to MongoDB storage, bios, interests, karma score, and social timelines.
- **KYC Verification:** Identity document and live selfie uploads with admin review pipeline.
- **Privacy Controls:** Online presence, last seen visibility, and messaging restrictions.

### 💬 Social & Communication
- **Smart Matchmaking & Dating:** Swipe right to like, instant mutual match notifications, and match lists.
- **Real-time Chat & Groups:** 1-to-1 and group chat rooms with live polling and unread indicators.
- **View-Once Media:** Self-destructing disappearing photos and media messages.
- **WebRTC HD Video Calling:** Peer-to-peer audio and video calling with live picture-in-picture, mute, and camera toggles.
- **AI Algorithmic Feed:** Dynamic post ranking algorithm factoring engagement, recency, and boosts.
- **Reels & Short Videos:** Vertical short video player with auto-loop, likes, comments, and creator discovery.

### 💸 Monetization & Economy
- **Built-in User Wallet:** Multi-currency balance (USD, NGN, EUR, GBP), transaction histories, and instant transfers.
- **Payment Processing:** Integrated Paystack checkout and instant webhook/reference verification.
- **Virtual Gifting:** Send 3D virtual gifts (Roses, Yachts, Champagne, Diamonds) directly in chat.
- **Post & Profile Boosting:** Boost posts to the top of the AI feed with gold highlights.
- **Subscription Tiers:** Free, VIP Gold, and Elite Super VIP plans.

### 🛍️ Marketplace
- **Buy & Sell:** Community product catalog with image galleries, price filtering, and category browsing.
- **Direct Seller Communication:** Instant one-click chat initiation with product sellers.

### 🛡️ Unified Admin Portal (`/admin`)
- **Dashboard Metrics:** Real-time KPI statistics for users, revenue, KYC queues, and content reports.
- **User Management:** Search, role modification, account bans, and verified badge management.
- **KYC Verification Queue:** Image inspection for identity documents and selfies with approve/reject workflows.
- **Safety & Content Moderation:** Review report tickets, ban abusers, and remove flagged content.
- **Marketplace Management:** Take down fraudulent listings.
- **Analytics & Settings:** Breakdown of engagement, revenue channels, and platform feature flags.

### 🔔 Web Push Notifications
- **VAPID Web Push Protocol:** Standards-compliant browser push notifications via `web-push` and Service Worker (`/sw.js`).

---

## 🛠️ Tech Stack

* **Framework:** [Next.js 15](https://nextjs.org/) (App Router, React 19)
* **Database & Storage:** [MongoDB](https://www.mongodb.com/) (Mongoose models, GridFS / Binary media storage)
* **Authentication:** JWT (`jose`, `jsonwebtoken`) & `bcryptjs`
* **Push Notifications:** Web Push API (`web-push` + VAPID) & Service Worker
* **Payments:** [Paystack](https://paystack.com/) & Wallet Subsystem
* **Icons & UI:** [Lucide React](https://lucide.dev/), Modern Glassmorphic CSS Design System

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- Node.js (v18+)
- MongoDB running locally (`mongodb://127.0.0.1:27017/epicdateapp`) or MongoDB Atlas URI

### 2. Configure Environment Variables
Ensure `.env.local` exists in the root directory:
```env
MONGODB_URI=mongodb://127.0.0.1:27017/epicdateapp
JWT_SECRET=super-secret-jwt-key-change-this-in-production-euromeet-2026
NEXT_PUBLIC_VAPID_PUBLIC_KEY=BEl62iUYgUivxIkv69yViEuiBIa-Ib9-SkvMeAtA3LFgDzkrxZJjSgSnfckj0bEwt3QpxyNV9GBLMNq43P8VQPE
VAPID_PRIVATE_KEY=EEwGszx-nN_49U-2bWz_b9P0K-Q3T3W8-c4qN_6mP8w
VAPID_SUBJECT=mailto:support@euromeet.app
PAYSTACK_SECRET_KEY=sk_test_placeholder_key
NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY=pk_test_placeholder_key
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 3. Seed Database (Optional)
Populate initial admin account, virtual gifts catalog, demo profiles, and sample posts:
```bash
npm run seed
```
- **Admin Account:** `admin@euromeet.com` / `admin123456`
- **Demo User:** `elena@example.com` / `password123`

### 4. Run Locally
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.
- **Client App:** `http://localhost:3000/`
- **Admin Portal:** `http://localhost:3000/admin`
