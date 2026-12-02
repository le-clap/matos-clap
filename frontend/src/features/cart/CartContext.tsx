import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import dayjs, { type Dayjs } from 'dayjs';
import { defaultBookingEnd, defaultBookingStart } from '@/lib/dateRange';

export interface CartLine {
  catalogId: number;
  name: string;
  imagePath?: string | null;
  quantity: number;
}

interface CartContextValue {
  lines: CartLine[];
  count: number;
  add: (line: Omit<CartLine, 'quantity'>, quantity?: number) => void;
  setQuantity: (catalogId: number, quantity: number) => void;
  remove: (catalogId: number) => void;
  clear: () => void;
  has: (catalogId: number) => boolean;
  /** Booking window shared by the catalogue, detail pages and the request form. */
  start: Dayjs | null;
  end: Dayjs | null;
  setStart: (value: Dayjs | null) => void;
  setEnd: (value: Dayjs | null) => void;
  /** True when both dates are set and start < end. */
  datesValid: boolean;
}

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = 'matos-clap.cart';
const DATES_KEY = 'matos-clap.cart-dates';

function load(): CartLine[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as CartLine[]) : [];
  } catch {
    return [];
  }
}

/** Saved dates, unless the saved start is already past: then fresh defaults. */
function loadDates(): { start: Dayjs; end: Dayjs } {
  try {
    const raw = localStorage.getItem(DATES_KEY);
    if (raw) {
      const { start, end } = JSON.parse(raw) as { start: string; end: string };
      const s = dayjs(start);
      const e = dayjs(end);
      if (s.isValid() && e.isValid() && s.isAfter(dayjs()) && s.isBefore(e)) {
        return { start: s, end: e };
      }
    }
  } catch {
    // fall through to defaults
  }
  return { start: defaultBookingStart(), end: defaultBookingEnd() };
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>(load);
  const [initialDates] = useState(loadDates);
  const [start, setStart] = useState<Dayjs | null>(initialDates.start);
  const [end, setEnd] = useState<Dayjs | null>(initialDates.end);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  }, [lines]);

  useEffect(() => {
    if (start && end) {
      localStorage.setItem(DATES_KEY, JSON.stringify({ start, end }));
    }
  }, [start, end]);

  const add = useCallback((line: Omit<CartLine, 'quantity'>, quantity = 1) => {
    setLines((prev) => {
      const existing = prev.find((l) => l.catalogId === line.catalogId);
      if (existing) {
        return prev.map((l) =>
          l.catalogId === line.catalogId ? { ...l, quantity: l.quantity + quantity } : l,
        );
      }
      return [...prev, { ...line, quantity }];
    });
  }, []);

  const setQuantity = useCallback((catalogId: number, quantity: number) => {
    setLines((prev) =>
      quantity <= 0
        ? prev.filter((l) => l.catalogId !== catalogId)
        : prev.map((l) => (l.catalogId === catalogId ? { ...l, quantity } : l)),
    );
  }, []);

  const remove = useCallback((catalogId: number) => {
    setLines((prev) => prev.filter((l) => l.catalogId !== catalogId));
  }, []);

  const clear = useCallback(() => setLines([]), []);

  const value = useMemo<CartContextValue>(
    () => ({
      lines,
      count: lines.reduce((sum, l) => sum + l.quantity, 0),
      add,
      setQuantity,
      remove,
      clear,
      has: (catalogId) => lines.some((l) => l.catalogId === catalogId),
      start,
      end,
      setStart,
      setEnd,
      datesValid: !!start && !!end && start.isBefore(end),
    }),
    [lines, add, setQuantity, remove, clear, start, end],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
