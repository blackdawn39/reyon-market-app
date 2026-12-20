import { act, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { addedToCart, quantityChanged } from '@/features/cart/cartSlice';
import { makeProduct, renderApp } from '@/test/utils';

it('sepet rozeti yalnızca sayı artınca zıplar', () => {
  const product = makeProduct();
  const { dispatch } = renderApp('/favorites', { cart: { items: [{ product, quantity: 2 }] } });
  expect(screen.getByText('2').className).not.toContain('bump');

  act(() => void dispatch(addedToCart({ product, quantity: 1 })));
  expect(screen.getByText('3').className).toContain('bump');

  act(() => void dispatch(quantityChanged({ id: product.id, quantity: 1 })));
  expect(screen.getByText('1').className).not.toContain('bump');
});
