import { describe, expect, it } from 'vitest';
import { searchProducts } from './search';
import type { Product } from './store';

function product(overrides: Partial<Product> = {}): Product {
  const base = {
    id: 'linen-shirt',
    name_en: 'Linen Shirt',
    name_de: 'Leinenhemd',
    description_en: 'Relaxed cotton-linen shirt',
    description_de: 'Lockeres Hemd aus Baumwollleinen',
    category: 'Tops',
    color: 'Cream',
    kind: 'regular',
    style_tags: ['minimal', 'summer'],
    sort: 1,
  } as Product;
  return { ...base, ...overrides } as Product;
}

describe('searchProducts', () => {
  it('returns all products for an empty query', () => {
    const items = [product(), product({ id: 'other', name_en: 'Trousers' })];
    expect(searchProducts(items, '   ', 'en')).toEqual(items);
  });

  it('matches across product details and requires every search term', () => {
    const shirt = product();
    const trousers = product({ id: 'trousers', name_en: 'Linen Trousers', category: 'Bottoms' });
    expect(searchProducts([shirt, trousers], 'cream summer', 'en')).toEqual([shirt]);
    expect(searchProducts([shirt, trousers], 'cream leather', 'en')).toEqual([]);
  });

  it('prioritises product-name matches and supports German names', () => {
    const nameMatch = product({ id: 'name', name_en: 'Cream Linen Shirt' });
    const descriptionMatch = product({ id: 'description', name_en: 'Summer Top', description_en: 'Cream linen shirt' });
    expect(searchProducts([descriptionMatch, nameMatch], 'cream', 'en')[0]).toBe(nameMatch);
    expect(searchProducts([product()], 'leinenhemd', 'de')).toHaveLength(1);
  });
});
