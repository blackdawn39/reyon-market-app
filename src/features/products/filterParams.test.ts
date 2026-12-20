import { expect, it } from 'vitest';
import { fromSearchParams, toSearchParams } from './filterParams';

it('filtreleri adrese yazar ve geri okur', () => {
  const filters = { search: 'kırmızı & ruj', category: 'beauty', sort: 'price-asc' } as const;
  expect(fromSearchParams(toSearchParams(filters))).toEqual(filters);
});

it('varsayılanları adrese yazmaz, geçersiz sıralamayı yok sayar', () => {
  expect(toSearchParams({ search: ' ', category: '', sort: 'default' })).toBe('');
  expect(fromSearchParams('?sort=bozuk').sort).toBe('default');
});
