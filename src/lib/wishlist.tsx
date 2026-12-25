import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { z } from 'zod';

const KEY = 'niche-wishlist-v1';
const idsSchema = z.array(z.string().min(1).max(80)).max(200);

type WishlistContextValue = {
  ids: string[];
  count: number;
  ready: boolean;
  has: (id: string) => boolean;
  toggle: (id: string) => void;
};

const WishlistContext = createContext<WishlistContextValue | null>(null);

export function toggleWishlistId(ids: string[], id: string) {
  return ids.includes(id) ? ids.filter(item => item !== id) : [...ids, id];
}

export function WishlistProvider({ children }: { children: ReactNode }) {
  const [ids, setIds] = useState<string[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(KEY);
      if (raw) {
        const parsed = idsSchema.safeParse(JSON.parse(raw));
        if (parsed.success) setIds([...new Set(parsed.data)]);
      }
    } catch {
      // A blocked or malformed store should never prevent shopping.
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(KEY, JSON.stringify(ids));
    } catch {
      // Storage may be disabled or full; saved pieces still work for this session.
    }
  }, [ids, ready]);

  const value = useMemo<WishlistContextValue>(() => ({
    ids,
    count: ids.length,
    ready,
    has: id => ids.includes(id),
    toggle: id => setIds(current => toggleWishlistId(current, id).slice(-200)),
  }), [ids, ready]);

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist() {
  const value = useContext(WishlistContext);
  if (!value) throw new Error('useWishlist outside WishlistProvider');
  return value;
}
