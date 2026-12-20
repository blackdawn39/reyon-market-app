import type { Page } from '@playwright/test';

const product = (id: number, title: string, category: string, rest = {}) => ({
  id,
  title,
  category,
  description: `${title} description`,
  price: 10,
  discountPercentage: 0,
  rating: 4.5,
  stock: 20,
  thumbnail: '',
  ...rest,
});

const products = [
  product(1, 'Red Lipstick', 'beauty', { price: 80, discountPercentage: 20 }),
  product(2, 'Powder Canister', 'beauty'),
  product(3, 'Apple', 'groceries', { price: 1.99 }),
  // Uzun listede kaydırma ve sabit çubuklar da denensin.
  ...Array.from({ length: 20 }, (_, index) =>
    product(index + 10, `Grocery Item ${index + 1}`, 'groceries'),
  ),
];

const details = {
  images: [],
  thumbnail: '',
  brand: 'Reyon',
  shippingInformation: 'Ships overnight',
  warrantyInformation: '1 year warranty',
  returnPolicy: '30 days return policy',
  reviews: [
    {
      rating: 5,
      comment: 'Would buy again!',
      date: '2025-04-30T09:41:02.053Z',
      reviewerName: 'Ada',
    },
  ],
};

/** API'yi taklit eder; testler dış servisin o anki durumuna ve verisine bağlı kalmaz. */
export async function mockApi(page: Page) {
  await page.route('https://dummyjson.com/**', (route) => {
    const isList = new URL(route.request().url()).pathname === '/products';
    return route.fulfill({ json: isList ? { products } : details });
  });
}

const address = {
  id: 'a',
  firstName: 'Deniz',
  lastName: 'Kaya',
  phone: '5321234567',
  city: 'İzmir',
  district: 'Konak',
  addressLine: 'Örnek Sokak 1',
  doorNumber: '4',
};

/** Sepeti, favorisi ve adresi dolu bir kullanıcıyla başlatır. */
export async function seedUser(
  page: Page,
  settings: { theme: string; language: string },
  cartProduct = {},
) {
  const state = {
    cart: { items: [{ product: { ...products[0], ...cartProduct }, quantity: 2 }] },
    favorites: { items: [products[1]] },
    orders: {
      items: [
        {
          id: 'RM-1',
          placedAt: '2026-01-01T10:00:00.000Z',
          items: [{ product: products[0], quantity: 99_999 }],
          address,
        },
      ],
    },
    addresses: { items: [address], selectedId: address.id },
    settings,
  };
  await page.addInitScript(
    (saved) => localStorage.setItem('reyon-market', saved),
    JSON.stringify(state),
  );
}
