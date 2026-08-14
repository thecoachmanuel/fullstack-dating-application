import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import { ThemeProvider } from '@/context/ThemeContext';
import { PushProvider } from '@/context/PushContext';
import { NotificationProvider } from '@/context/NotificationContext';
import Navbar from '@/components/navigation/Navbar';
import BottomNav from '@/components/navigation/BottomNav';
import CallManager from '@/components/calls/CallManager';

export const metadata = {
  title: 'EuroMeet Online - Social, Dating & Marketplace Super App',
  description: 'Connect, chat, date, share short videos, and trade on EuroMeet Online.',
  manifest: '/manifest.json',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <head>
        <meta name="theme-color" content="#ec4899" />
        <link rel="icon" href="/favicon.ico" />
      </head>
      <body>
        <AuthProvider>
          <ThemeProvider>
            <PushProvider>
              <NotificationProvider>
                <Navbar />
                <CallManager />
                <main className="min-h-[calc(100vh-64px)] pb-16 md:pb-6">{children}</main>
                <BottomNav />
              </NotificationProvider>
            </PushProvider>
          </ThemeProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
