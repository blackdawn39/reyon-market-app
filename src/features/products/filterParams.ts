import type { ProductFilters } from './filtersSlice';
import { SORT_OPTIONS } from './types';

/** Yalnızca varsayılandan farklı olanları yazar; filtresiz adres sade kalır. */
export function toSearchParams({ search, category, sort }: ProductFilters): string {
  const params = new URLSearchParams();
  if (search.trim()) params.set('q', search.trim());
  if (category) params.set('category', category);
  if (sort !== 'default') params.set('sort', sort);
  return params.toString();
}

export function fromSearchParams(query: string): ProductFilters {
  const params = new URLSearchParams(query);
  return {
    search: params.get('q') ?? '',
    category: params.get('category') ?? '',
    sort: SORT_OPTIONS.find((option) => option === params.get('sort')) ?? 'default',
  };
}
