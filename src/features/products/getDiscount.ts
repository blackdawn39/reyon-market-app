import type { Product } from './types';

/** API'deki %0,04 gibi oranlar indirim diye gösterilmeye değmez. */
const MIN_PERCENT = 5;

/** Gösterilecek indirim; yoksa null. Eski fiyat, güncel fiyat ve orandan hesaplanır. */
export function getDiscount({ price, discountPercentage = 0 }: Product) {
  if (discountPercentage < MIN_PERCENT || discountPercentage >= 100) return null;
  return {
    rate: Math.round(discountPercentage) / 100,
    oldPrice: Math.round((price * 100) / (1 - discountPercentage / 100)) / 100,
  };
}
