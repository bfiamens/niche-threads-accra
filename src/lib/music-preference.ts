import { z } from 'zod';
import { STYLE_KEYS, styleScore, type StyleKey } from '@/lib/styling';
import type { Product } from '@/lib/store';

export const MUSIC_TASTE_KEY = 'niche-music-taste-v1';
export const MUSIC_TASTE_EVENT = 'niche:music-taste';
export type MusicInterest = 'view' | 'save' | 'bag' | 'order';
export type MusicTaste = Record<StyleKey, number>;

const weights: Record<MusicInterest, number> = { view: 1, save: 3, bag: 4, order: 7 };
const emptyTaste = (): MusicTaste => ({ classic: 0, streetwear: 0, athletic: 0, evening: 0 });
const tasteSchema = z.object({ classic: z.number().min(0).max(100000), streetwear: z.number().min(0).max(100000), athletic: z.number().min(0).max(100000), evening: z.number().min(0).max(100000) });

export function addProductInterest(taste: MusicTaste, product: Pick<Product, 'name_en' | 'style_tags'>, interest: MusicInterest, quantity = 1): MusicTaste {
  const next = { ...taste };
  const weight = weights[interest] * Math.max(1, Math.min(20, quantity));
  for (const style of STYLE_KEYS) {
    const affinity = product.style_tags.length ? (product.style_tags.includes(style) ? 1 : 0) : Math.min(1, styleScore(product, style));
    next[style] += affinity * weight;
  }
  return next;
}

export function recommendedStyle(taste: MusicTaste): StyleKey {
  return STYLE_KEYS.reduce((best, style) => taste[style] > taste[best] ? style : best, 'classic' as StyleKey);
}

export function recordProductInterest(product: Pick<Product, 'name_en' | 'style_tags'>, interest: MusicInterest, quantity = 1) {
  try {
    const raw = window.localStorage.getItem(MUSIC_TASTE_KEY);
    const parsed = tasteSchema.safeParse(raw ? JSON.parse(raw) : emptyTaste());
    const next = addProductInterest(parsed.success ? parsed.data : emptyTaste(), product, interest, quantity);
    window.localStorage.setItem(MUSIC_TASTE_KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent(MUSIC_TASTE_EVENT, { detail: next }));
  } catch {
    // Music personalisation is optional; blocked storage must not interrupt shopping.
  }
}

export function readRecommendedStyle(): StyleKey {
  try {
    const raw = window.localStorage.getItem(MUSIC_TASTE_KEY);
    const parsed = tasteSchema.safeParse(raw ? JSON.parse(raw) : emptyTaste());
    return recommendedStyle(parsed.success ? parsed.data : emptyTaste());
  } catch {
    return 'classic';
  }
}
