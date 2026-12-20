import { describe, expect, it } from 'vitest';
import { makeProduct } from '@/test/utils';
import { addedToCart, cartReducer, quantityChanged, selectCartTotal } from './cartSlice';

const product = makeProduct({ stock: 5 });
const cartWith = (quantity: number) => ({ items: [{ product, quantity }] });

describe('cartSlice', () => {
  it('sepette olmayan ürünü ekler', () => {
    expect(cartReducer({ items: [] }, addedToCart({ product, quantity: 2 }))).toEqual(cartWith(2));
  });

  it('sepetteki ürünün miktarını eklenen kadar artırır', () => {
    expect(cartReducer(cartWith(2), addedToCart({ product, quantity: 2 }))).toEqual(cartWith(4));
  });

  it('stoğu aşmaz', () => {
    expect(cartReducer(cartWith(4), addedToCart({ product, quantity: 3 }))).toEqual(cartWith(5));
    expect(cartReducer(cartWith(4), quantityChanged({ id: 1, quantity: 9 }))).toEqual(cartWith(5));
  });

  it('stokta olmayan ürünü eklemez', () => {
    const soldOut = makeProduct({ stock: 0 });
    expect(
      cartReducer({ items: [] }, addedToCart({ product: soldOut, quantity: 1 })).items,
    ).toEqual([]);
  });

  it('toplamı kayan nokta hatası olmadan hesaplar', () => {
    const items = [
      { product: makeProduct({ id: 1, price: 0.1 }), quantity: 1 },
      { product: makeProduct({ id: 2, price: 0.2 }), quantity: 1 },
    ];
    expect(selectCartTotal({ cart: { items } })).toBe(0.3);
  });
});
