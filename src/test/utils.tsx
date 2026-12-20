import { render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { routes } from '@/app/routes';
import { createStore, type RootState } from '@/app/store';
import type { Product } from '@/features/products/types';

export const makeProduct = (overrides: Partial<Product> = {}): Product => ({
  id: 1,
  title: 'Elma',
  description: '',
  category: 'groceries',
  price: 1.99,
  rating: 4,
  stock: 10,
  thumbnail: '',
  ...overrides,
});

/** Uygulamayı gerçek rotalar ve store ile verilen adreste açar. */
export function renderApp(path: string, preloadedState?: Partial<RootState>) {
  const store = createStore(preloadedState);
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  render(
    <Provider store={store}>
      <RouterProvider router={router} />
    </Provider>,
  );
  return { ...store, router };
}
