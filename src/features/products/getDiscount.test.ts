import { expect, it } from 'vitest';
import { makeProduct } from '@/test/utils';
import { getDiscount } from './getDiscount';

it('eski fiyatı güncel fiyat ve orandan hesaplar', () => {
  expect(getDiscount(makeProduct({ price: 80, discountPercentage: 20 }))).toEqual({
    rate: 0.2,
    oldPrice: 100,
  });
});

it.each([undefined, 0, 4.99, 100])('%s oranını indirim saymaz', (discountPercentage) => {
  expect(getDiscount(makeProduct({ discountPercentage }))).toBeNull();
});
