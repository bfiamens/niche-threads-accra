import type { Locale } from '@/lib/i18n';
import { productName, type Product } from '@/lib/store';

export function searchProducts(products: Product[], query: string, locale: Locale) {
  const terms = query.toLocaleLowerCase().trim().split(/\s+/).filter(Boolean);
  if (!terms.length) return products;

  return products
    .map(product => {
      const name = productName(product, locale).toLocaleLowerCase();
      const haystack = [
        product.name_en,
        product.name_de,
        product.description_en,
        product.description_de,
        product.category,
        product.color,
        product.kind,
        ...product.style_tags,
      ].join(' ').toLocaleLowerCase();
      if (!terms.every(term => haystack.includes(term))) return null;
      const score = terms.reduce((total, term) => total + (name.startsWith(term) ? 4 : name.includes(term) ? 2 : 1), 0);
      return { product, score };
    })
    .filter((match): match is { product: Product; score: number } => match !== null)
    .sort((a, b) => b.score - a.score || a.product.sort - b.product.sort)
    .map(match => match.product);
}
