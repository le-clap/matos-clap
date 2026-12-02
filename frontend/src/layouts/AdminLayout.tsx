import {
  CalendarRange,
  ClipboardList,
  LayoutDashboard,
  Package,
  ScrollText,
  Users,
  Menu,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '@/auth/AuthContext';
import { Logo } from '@/components/Logo';
import { UserMenu } from '@/components/UserMenu';
import type { AccessLevel } from '@/client';
import { useRequests } from '@/hooks/useRequests';
import { cn } from '@/lib/utils';

interface NavItem {
  to: string;
  label: string;
  icon: typeof LayoutDashboard;
  min?: AccessLevel;
  end?: boolean;
}

const nav: NavItem[] = [
  { to: '/admin', label: "Aujourd'hui", icon: LayoutDashboard, end: true },
  { to: '/admin/requests', label: 'Demandes', icon: ClipboardList },
  { to: '/admin/loans', label: 'Prêts', icon: ScrollText },
  { to: '/admin/planning', label: 'Planning', icon: CalendarRange },
  { to: '/admin/inventory', label: 'Inventaire', icon: Package, min: 'manager' },
  { to: '/admin/users', label: 'Utilisateurs', icon: Users },
];

function NavItems({ onNavigate }: { onNavigate?: () => void }) {
  const { hasRole } = useAuth();
  const pendingRequests = useRequests({ processed: false, limit: 1 }).data?.total ?? 0;
  return (
    <nav className="flex flex-col gap-1">
      {nav
        .filter((item) => !item.min || hasRole(item.min))
        .map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-lg px-3 py-2 text-[15px] font-medium transition-colors',
                isActive
                  ? 'bg-surface-raised text-content'
                  : 'text-content-muted hover:bg-surface hover:text-content',
              )
            }
          >
            <item.icon className="size-[18px]" />
            {item.label}
            {item.to === '/admin/requests' && pendingRequests > 0 && (
              <span
                className="ml-auto text-[13px] font-semibold text-brand-400 tabular-nums"
                aria-label={`${pendingRequests} en attente`}
              >
                {pendingRequests}
              </span>
            )}
          </NavLink>
        ))}
    </nav>
  );
}

export function AdminLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex min-h-screen">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 hidden w-60 flex-col border-r border-border bg-bg lg:flex">
        <div className="flex h-15 items-center px-5">
          <Logo to="/admin" />
        </div>
        <div className="flex-1 overflow-y-auto p-3">
          <NavItems />
        </div>
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="absolute inset-0 bg-ink-950/70 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 flex w-60 animate-fade-in flex-col border-r border-border bg-bg">
            <div className="flex h-15 items-center justify-between px-5">
              <Logo to="/admin" />
              <button onClick={() => setMobileOpen(false)} aria-label="Fermer">
                <X className="size-5 text-content-muted" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-3">
              <NavItems onNavigate={() => setMobileOpen(false)} />
            </div>
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col lg:pl-60">
        <header className="sticky top-0 z-30 border-b border-border bg-bg">
          <div className="flex h-15 items-center gap-3 px-4 sm:px-6">
            <button
              className="rounded-lg p-2 text-content-muted hover:bg-surface-raised lg:hidden"
              onClick={() => setMobileOpen(true)}
              aria-label="Menu"
            >
              <Menu className="size-5" />
            </button>
            <div className="ml-auto">
              <UserMenu context="admin" />
            </div>
          </div>
        </header>
        <main className="flex-1 px-4 py-7 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
