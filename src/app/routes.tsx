import { lazy } from 'react';
import type { RouteObject } from 'react-router-dom';
import { Layout } from '@/components/Layout';
import { CartPage } from '@/pages/CartPage';
import { CheckoutPage } from '@/pages/CheckoutPage';
import { ErrorPage } from '@/pages/ErrorPage';
import { FavoritesPage } from '@/pages/FavoritesPage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { OrderCompletePage } from '@/pages/OrderCompletePage';
import { OrdersPage } from '@/pages/OrdersPage';
import { ProductPage } from '@/pages/ProductPage';
import { ProductsPage } from '@/pages/ProductsPage';
import { paths } from './paths';

// Formik ve Yup yalnızca form açılınca insin diye ayrı parçada.
const AddressesPage = lazy(() =>
  import('@/pages/AddressesPage').then((module) => ({ default: module.AddressesPage })),
);

export const routes: RouteObject[] = [
  {
    element: <Layout />,
    children: [
      {
        errorElement: <ErrorPage />,
        children: [
          { path: paths.products, element: <ProductsPage /> },
          { path: paths.product, element: <ProductPage /> },
          { path: paths.favorites, element: <FavoritesPage /> },
          { path: paths.cart, element: <CartPage /> },
          { path: paths.addresses, element: <AddressesPage /> },
          { path: paths.checkout, element: <CheckoutPage /> },
          { path: paths.orders, element: <OrdersPage /> },
          { path: paths.orderComplete, element: <OrderCompletePage /> },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
];
