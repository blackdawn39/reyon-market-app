export const paths = {
  products: '/',
  product: '/products/:id',
  favorites: '/favorites',
  cart: '/cart',
  addresses: '/addresses',
  checkout: '/checkout',
  orders: '/orders',
  orderComplete: '/order-complete',
} as const;

export const productPath = (id: number) => `/products/${id}`;
