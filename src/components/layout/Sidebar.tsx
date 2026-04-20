import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, FileText, Monitor, FileSpreadsheet, CreditCard, Clock, Bell, User } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAppStore } from '@/lib/store';

const ALL_NAV_ITEMS = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard, roles: ['Initiator', 'FA Team', 'IT Team', 'Non-IT Team', 'Admin'] },
  { name: 'Requests', href: '/requests', icon: FileText, roles: ['Initiator', 'FA Team', 'IT Team', 'Non-IT Team', 'Admin'] },
  { name: 'Assets', href: '/assets', icon: Monitor, roles: ['Initiator', 'FA Team', 'IT Team', 'Non-IT Team', 'Admin'] },
  { name: 'Quotations', href: '/quotations', icon: FileSpreadsheet, roles: ['Initiator', 'Admin'] },
  { name: 'Payments', href: '/payments', icon: CreditCard, roles: ['Initiator', 'FA Team'] },
  { name: 'Activity Logs', href: '/activity', icon: Clock, roles: ['Initiator', 'FA Team', 'IT Team', 'Non-IT Team', 'Admin'] },
];

const BOTTOM_NAV_ITEMS = [
  { name: 'Notifications', href: '/notifications', icon: Bell },
  { name: 'Profile', href: '/profile', icon: User },
];

export function Sidebar() {
  const pathname = usePathname();
  const currentUser = useAppStore((state) => state.currentUser);

  if (!currentUser) return null;

  const accessibleNavItems = ALL_NAV_ITEMS.filter((item) => item.roles.includes(currentUser.role));

  return (
    <div className="flex flex-col w-64 border-r border-zinc-200 bg-zinc-50/50 min-h-screen p-4">
      <div className="flex items-center gap-2 mb-8 px-2">
        <div className="w-8 h-8 rounded bg-primary text-primary-foreground flex items-center justify-center font-bold">
          AS
        </div>
        <span className="font-semibold text-lg tracking-tight">Asset Scrap</span>
      </div>

      <nav className="flex-1 space-y-1">
        {accessibleNavItems.map((item) => {
          const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors",
                isActive 
                  ? "bg-zinc-200/60 text-zinc-900" 
                  : "text-zinc-600 hover:bg-zinc-200/40 hover:text-zinc-900"
              )}
            >
              <item.icon className="w-4 h-4" />
              {item.name}
            </Link>
          );
        })}
      </nav>

      <div className="mt-8 space-y-1">
        {BOTTOM_NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors",
                isActive 
                  ? "bg-zinc-200/60 text-zinc-900" 
                  : "text-zinc-600 hover:bg-zinc-200/40 hover:text-zinc-900"
              )}
            >
              <item.icon className="w-4 h-4" />
              {item.name}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
