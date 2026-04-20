import { ReactNode } from 'react';
import { useAppStore, UserRole } from '@/lib/store';

interface RoleGuardProps {
  allowedRoles: UserRole[];
  children: ReactNode;
  fallback?: ReactNode;
}

export function RoleGuard({ allowedRoles, children, fallback = null }: RoleGuardProps) {
  const currentUser = useAppStore((state) => state.currentUser);

  if (!currentUser) return fallback;

  // Fix 4: Employee Active Status Verification
  if (currentUser.isActive === false) {
    return <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-md p-3">Your account is inactive. Contact your administrator.</div>;
  }

  if (allowedRoles.includes(currentUser.role)) {
    return <>{children}</>;
  }

  return <>{fallback}</>;
}
