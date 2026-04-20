"use client";

import { ReactNode, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAppStore } from '@/lib/store';
import { useStateSync } from '@/lib/useSync';
import { Sidebar } from './Sidebar';
import { TopNav } from './TopNav';

export function ClientLayout({ children }: { children: ReactNode }) {
  useStateSync(); // Real-time WebSocket sync between tabs
  const pathname = usePathname();
  const router = useRouter();
  const currentUser = useAppStore((state) => state.currentUser);

  useEffect(() => {
    // If not logged in and not on login page, redirect to login
    if (!currentUser && pathname !== '/login') {
      router.push('/login');
    }
  }, [currentUser, pathname, router]);

  // If on login page, just render the content without nav
  if (pathname === '/login') {
    return <main>{children}</main>;
  }

  // If not logged in and not on login page, render nothing while redirecting
  if (!currentUser) return null;

  return (
    <div className="flex min-h-screen bg-zinc-50/50">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <TopNav />
        <main className="flex-1 p-6 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
