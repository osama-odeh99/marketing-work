import './globals.css';
import React from 'react';
import type { Metadata } from 'next';
import { Cairo, Outfit } from 'next/font/google';
import { ClientProvider } from '@/context/ClientContext';
import { LanguageProvider } from '@/context/LanguageContext';
import { ThemeProvider } from '@/context/ThemeContext';
import { Sidebar } from '@/components/Sidebar';
import { Header } from '@/components/Header';
import { MobileBottomNav } from '@/components/MobileNav';
import { PWARegister } from '@/components/PWARegister';

const cairo = Cairo({
  subsets: ['arabic', 'latin'],
  variable: '--font-cairo',
  display: 'swap',
});

const outfit = Outfit({
  subsets: ['latin'],
  variable: '--font-outfit',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'AI Marketing OS | Direct-Response Growth Platform',
  description: 'Enterprise AI Marketing Operating System powered by 1,796 course vectors, Qdrant, PocketBase, and Google Gemini.',
  manifest: '/manifest.json',
  icons: {
    icon: '/icons/icon-192.svg',
    apple: '/icons/icon-192.svg'
  }
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ar" dir="rtl" className={`dark ${cairo.variable} ${outfit.variable}`}>
      <head>
        <meta name="theme-color" content="#7c3aed" />
        <link rel="manifest" href="/manifest.json" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
      </head>
      <body className="antialiased selection:bg-purple-500/30 selection:text-purple-200 min-h-screen overflow-x-hidden">
        <ThemeProvider>
          <LanguageProvider>
            <ClientProvider>
              <PWARegister />
              <div className="flex min-h-screen">
                <Sidebar />
                <div className="flex-1 flex flex-col min-w-0 w-full">
                  <Header />
                  <main className="flex-1 p-3.5 sm:p-6 md:p-8 pb-24 md:pb-8 overflow-y-auto overflow-x-hidden">
                    {children}
                  </main>
                </div>
              </div>
              {/* Mobile Bottom Navigation Bar */}
              <MobileBottomNav />
            </ClientProvider>
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
