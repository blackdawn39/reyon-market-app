import { normalizeText } from '@/utils/normalizeText';
import type { ProductFilters } from './filtersSlice';
import type { Product, SortOption } from './types';

const comparators: Record<Exclude<SortOption, 'default'>, (a: Product, b: Product) => number> = {
  'discount-desc': (a, b) => (b.discountPercentage ?? 0) - (a.discountPercentage ?? 0),
  'rating-desc': (a, b) => b.rating - a.rating,
  'price-asc': (a, b) => a.price - b.price,
  'price-desc': (a, b) => b.price - a.price,
};

/**
 * Yalnızca ürün adında arar. API'nin /search ucu açıklamada da eşleştiği için
 * ("phone" aramasında selfie ışığı gibi) filtreleme istemcide yapılıyor.
 */
export function filterProducts(
  products: Product[],
  { search, category, sort }: ProductFilters,
): Product[] {
  const query = normalizeText(search.trim());
  const matches = products.filter(
    (product) =>
      (!category || product.category === category) && normalizeText(product.title).includes(query),
  );
  return sort === 'default' ? matches : matches.sort(comparators[sort]);
}
