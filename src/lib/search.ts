import type { Locale } from '@/lib/i18n';
import { productName, type Product } from '@/lib/store';

/** Make search forgiving of accents and common German spelling alternatives. */
export function normalizeSearchText(value: string) {
  return value
    .toLocaleLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ß/g, 'ss');
}

export function searchProducts(products: Product[], query: string, locale: Locale) {
  const terms = normalizeSearchText(query).trim().split(/\s+/).filter(Boolean);
  if (!terms.length) return products;

  return products
    .map(product => {
      const name = normalizeSearchText(productName(product, locale));
      const haystack = normalizeSearchText([
        product.name_en,
        product.name_de,
        product.description_en,
        product.description_de,
        product.category,
        product.color,
        product.kind,
        ...product.style_tags,
      ].join(' '));
      if (!terms.every(term => haystack.includes(term))) return null;
      const score = terms.reduce((total, term) => total + (name.startsWith(term) ? 4 : name.includes(term) ? 2 : 1), 0);
      return { product, score };
    })
    .filter((match): match is { product: Product; score: number } => match !== null)
    .sort((a, b) => b.score - a.score || a.product.sort - b.product.sort)
    .map(match => match.product);
}
