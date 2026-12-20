import { describe, expect, it } from 'vitest';
import { makeProduct } from '@/test/utils';
import { filterProducts } from './filterProducts';
import type { Product, SortOption } from './types';

const products = [
  makeProduct({ id: 1, title: 'iPhone 13', price: 900, rating: 3, discountPercentage: 8 }),
  makeProduct({ id: 2, title: 'Selfie Lamp', description: 'For your phone', price: 15, rating: 5 }),
  makeProduct({ id: 3, title: 'iPhone 6', price: 300, rating: 4, discountPercentage: 12 }),
];
const ids = (list: Product[], search: string, sort: SortOption, category = '') =>
  filterProducts(list, { search, sort, category }).map((product) => product.id);

describe('filterProducts', () => {
  it('yalnızca ürün adında arar', () => {
    expect(ids(products, 'phone', 'default')).toEqual([1, 3]);
  });

  it.each(['IPHONE', 'İPHONE', ' ıphone '])('"%s" aramasında harf farkını yok sayar', (search) => {
    expect(ids(products, search, 'default')).toEqual([1, 3]);
  });

  it('kategoriye göre süzer, aramayla birlikte çalışır', () => {
    const list = [...products, makeProduct({ id: 4, title: 'iPhone kılıfı', category: 'mobile' })];
    expect(ids(list, '', 'default', 'mobile')).toEqual([4]);
    expect(ids(list, 'lamp', 'default', 'mobile')).toEqual([]);
  });

  it('fiyata, önem derecesine ve indirime göre sıralar', () => {
    expect(ids(products, '', 'price-asc')).toEqual([2, 3, 1]);
    expect(ids(products, '', 'price-desc')).toEqual([1, 3, 2]);
    expect(ids(products, '', 'rating-desc')).toEqual([2, 3, 1]);
    expect(ids(products, '', 'discount-desc')).toEqual([3, 1, 2]);
  });
});
