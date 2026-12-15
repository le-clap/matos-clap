import { ClipboardList, Package, ShoppingBag } from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { Logo } from '@/components/Logo';
import { UserMenu } from '@/components/UserMenu';
import { BookingDatesButton } from '@/features/cart/BookingDates';
import { useCart } from '@/features/cart/CartContext';
import { CartSheet } from '@/features/cart/CartSheet';
import { cn } from '@/lib/utils';

const links = [
  { to: '/catalog', label: 'Catalogue', icon: Package },
  { to: '/my/requests', label: 'Mes demandes', icon: ClipboardList },
  { to: '/my/loans', label: 'Mes prêts', icon: ShoppingBag },
];

export function AppLayout() {
  const { count } = useCart();
  const [cartOpen, setCartOpen] = useState(false);
  // The request form already shows the cart and its dates.
  const onRequestPage = useLocation().pathname === '/request';

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-30 border-b border-border bg-bg">
        <div className="mx-auto flex h-15 max-w-6xl items-center gap-7 px-4 sm:px-6">
          <Logo />
          <nav className="hidden items-stretch gap-6 self-stretch md:flex">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  cn(
                    'flex items-center border-b-2 pt-0.5 text-[15px] font-medium transition-colors',
                    isActive
                      ? 'border-primary text-content'
                      : 'border-transparent text-content-muted hover:text-content',
                  )
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-2">
            {!onRequestPage && (
              <>
                <BookingDatesButton className="hidden sm:inline-flex" />
                <button
                  type="button"
                  onClick={() => setCartOpen(true)}
                  className="relative inline-flex h-9 items-center gap-2 rounded-lg bg-content px-3.5 text-sm font-semibold text-bg transition-colors hover:bg-ink-100"
                >
                  <ShoppingBag className="size-4" />
                  <span className="hidden sm:inline">Ma demande</span>
                  {count > 0 && (
                    <span className="flex min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[11px] font-bold text-white tabular-nums">
                      {count}
                    </span>
                  )}
                </button>
              </>
            )}
            <UserMenu context="app" />
          </div>
        </div>

        {/* Mobile nav */}
        <nav className="flex items-center gap-1 overflow-x-auto border-t border-border px-3 py-1.5 md:hidden">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                cn(
                  'inline-flex items-center gap-1.5 whitespace-nowrap border-b-2 px-2 py-1.5 text-sm font-medium transition-colors',
                  isActive
                    ? 'border-primary text-content'
                    : 'border-transparent text-content-muted',
                )
              }
            >
              <link.icon className="size-4" />
              {link.label}
            </NavLink>
          ))}
        </nav>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-7 sm:px-6">
        <Outlet />
      </main>
      <CartSheet open={cartOpen} onClose={() => setCartOpen(false)} />

      <footer className="border-t border-border py-6 text-center text-xs text-content-faint">
        Centrale Lille Audiovisuel Production.{' '}
        <Link to="/mentions-legales" className="underline-offset-2 hover:underline">
          Mentions légales
        </Link>
      </footer>
    </div>
  );
}
