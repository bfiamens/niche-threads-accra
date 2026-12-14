import { describe, expect, it } from 'vitest';
import { toggleWishlistId } from '@/lib/wishlist';
import { searchProducts } from '@/lib/search';
import { addProductInterest, recommendedStyle, type MusicTaste } from '@/lib/music-preference';
import type { Product } from '@/lib/store';

const product = (overrides: Partial<Product>): Product => ({
  id: 'piece', name_en: 'Pleated trousers', name_de: 'Bundfaltenhose', description_en: 'Charcoal tailored trousers', description_de: '',
  category: 'Bottoms', color: 'Charcoal', kind: 'new', style_tags: ['classic'], sort: 1,
  ...overrides,
} as Product);

describe('shopping discovery', () => {
  it('finds products using a translated name and ranks a matching name first', () => {
    const products = [product({ id: 'polo', name_en: 'Cotton polo', name_de: 'Baumwoll-Polo', description_en: 'Soft cotton', category: 'Tops', sort: 0 }), product({ id: 'trousers' })];
    expect(searchProducts(products, 'Bundfalten', 'de').map(item => item.id)).toEqual(['trousers']);
    expect(searchProducts(products, 'trousers charcoal', 'en').map(item => item.id)).toEqual(['trousers']);
  });

  it('adds and removes a saved piece without duplicates', () => {
    expect(toggleWishlistId([], 'piece')).toEqual(['piece']);
    expect(toggleWishlistId(['piece'], 'piece')).toEqual([]);
  });
});

describe('adaptive shopping music', () => {
  const empty: MusicTaste = { classic: 0, streetwear: 0, athletic: 0, evening: 0 };
  const classic = product({ style_tags: ['classic'] });
  const streetwear = product({ name_en: 'Jersey tee', style_tags: ['streetwear'] });

  it('recommends the style with the strongest customer interest', () => {
    const viewed = addProductInterest(empty, classic, 'view');
    const saved = addProductInterest(viewed, streetwear, 'save');
    expect(recommendedStyle(saved)).toBe('streetwear');
  });

  it('gives ordered pieces more influence than a single view and respects quantity', () => {
    const viewed = addProductInterest(empty, streetwear, 'view');
    const ordered = addProductInterest(viewed, classic, 'order', 2);
    expect(ordered.classic).toBe(14);
    expect(recommendedStyle(ordered)).toBe('classic');
  });
});
