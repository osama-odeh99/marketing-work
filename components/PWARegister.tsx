'use client';

import { useEffect, useState } from 'react';
import { WifiOff } from 'lucide-react';

export function PWARegister() {
  const [isOffline, setIsOffline] = useState(false);

  useEffect(() => {
    // 1. Register Service Worker
    if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker
          .register('/sw.js')
          .then((registration) => {
            console.log('[PWA] Service Worker registered with scope:', registration.scope);
          })
          .catch((error) => {
            console.warn('[PWA] Service Worker registration failed:', error);
          });
      });
    }

    // 2. Track online/offline status
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);

    if (typeof window !== 'undefined') {
      setIsOffline(!navigator.onLine);
      window.addEventListener('online', handleOnline);
      window.addEventListener('offline', handleOffline);
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (!isOffline) return null;

  return (
    <div className="fixed top-0 left-0 right-0 z-50 bg-amber-600 text-white text-xs font-black py-1.5 px-4 text-center flex items-center justify-center gap-2 shadow-lg animate-fade-in print:hidden">
      <WifiOff className="w-4 h-4 animate-pulse flex-shrink-0" />
      <span>أنت الآن في وضع عدم الاتصال (أوفلاين) - التصفح متاح للبيانات والخطط المحفوظة محلياً</span>
    </div>
  );
}
