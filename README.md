# Reyon Market

A grocery and shopping app built by **Fırat Ayer**. Products come from the [DummyJSON](https://dummyjson.com/docs/products) API.

**Live demo:** https://blackdawn39.github.io/reyon-market-app/

![Product list](docs/products-light.png)

| Product detail                             | Dark theme, aisle filter                 |
| ------------------------------------------ | ---------------------------------------- |
| ![Product detail](docs/product-detail.png) | ![Dark theme](docs/products-dark-en.png) |

| Remove-from-cart confirmation          | Order summary                       |
| -------------------------------------- | ----------------------------------- |
| ![Remove confirmation](docs/modal.png) | ![Order summary](docs/checkout.png) |

| Mobile cart                     | Mobile order confirmation                |
| ------------------------------- | ---------------------------------------- |
| ![Mobile cart](docs/m-cart.png) | ![Mobile confirmation](docs/m-order.png) |

## Getting started

Requires Node.js 22.13 or later (22, 24 or 26).

```bash
npm install
npm run dev
```

| Command            | What it does                               |
| ------------------ | ------------------------------------------ |
| `npm run check`    | Runs formatting, lint, tests and the build |
| `npm test`         | Runs the unit and component tests          |
| `npm run test:e2e` | Runs the end-to-end tests                  |
| `npm run build`    | Builds for production into `dist/`         |
| `npm run preview`  | Serves the production build locally        |

## Screens

- **Products:** search by name, an aisle strip with pictures, sorting by discount, rating and price, adding to the cart with a chosen quantity, favorites, and adding, editing and deleting products.
- **Product detail:** images, brand, description, stock status, shipping, warranty and return terms, reviews, similar products, adding to the cart with a chosen quantity, and favorites.
- **Favorites:** favorite products, which can be added to the cart from here.
- **Cart:** increase and decrease quantities, remove with confirmation, live total. If the product is already a favorite, the dialog shows only the "Remove from cart" button.
- **Delivery address:** saved addresses and an address form validated with Formik and Yup.
- **Order summary and confirmation:** a final check of the address and items, then a confirmation screen with an order number.
- **My orders:** past orders with their items and delivery address.

## Tests

- **Unit and component tests** (`src/**/*.test.tsx`): Vitest and Testing Library.
- **End-to-end tests** (`e2e/`): Playwright on desktop Chromium and on WebKit at iPhone size. They cover the order flow, dialog and menu behavior that needs a real browser, accessibility (axe), and overflow at phone and tablet widths. The API is mocked. Download the browsers before the first run: `npx playwright install chromium webkit`.
- **GitHub Actions** runs both on every push.

## Tech stack

React 19, TypeScript, Redux Toolkit and RTK Query, react-router-dom, SCSS Modules, Formik + Yup, i18next, Vite, Vitest + Testing Library, Playwright, ESLint, Prettier.

## Project structure

```
src/
├── app/         store, persistence, routes
├── components/  reusable, typed components
├── features/    code by domain: products, cart, favorites, addresses, orders, settings, toast
├── pages/       screens that map to routes
├── i18n/        Turkish and English strings
├── styles/      theme variables and mixins
├── test/        test setup and helpers
└── utils/       shared helpers
```

## Decisions

- **Product changes last for the session.** DummyJSON accepts write requests but does not store them. The requests are really sent, and the result is written into the RTK Query cache. After a reload the list returns to what the API holds. A product added in the app has no record on the server, so editing and deleting it happen only on the client.
- **Search runs on the client.** The API's search endpoint also matches fields other than the product name; here only the name is searched.
- **The "rating" sort uses the product rating (`rating`).** It is the closest field the API offers.
- **Adding a product that is already in the cart increases its quantity.** No second line is created.
- **`price` is treated as the discounted price.** The API gives a discount rate but does not say whether the price already includes it. The struck-through old price is calculated from that rate. Rates below 5% are not shown, and the discount is dropped when a product's price is edited by hand.
- **The API's canned texts are translated in the app.** Shipping, warranty, returns and reviews come from a small set of English phrases (`apiTexts.ts`). Product names and descriptions stay in English, as in the API.
- **Cart quantity cannot exceed stock.** Decreasing the last unit in the cart opens the remove confirmation.
- **The saved cart is checked against the current product list.** Out-of-stock items are removed and prices and quantities are updated, with a notice. An order can only be placed once the list has loaded.
- **Search, aisle and sort live in the URL.** A filtered list can be shared, and it survives a reload and the back button. "Products" in the menu returns to the last filters; the logo clears them.
- **Actions that can be undone do not ask for confirmation.** Deleting an address and removing a favorite can be reversed with "Undo" in the notification.
- **A request that gets no answer is dropped after 20 seconds**, and the screen offers to try again instead of waiting forever.
- **Keyboard focus follows the content.** After a page change it moves to the new content; after a deletion it moves to the neighboring row.
- **An unsaved product form does not close without asking**, whether by Esc, the close button, a link or the back button. If nothing changed, it does not ask.
- **Orders are a demo.** No payment is taken, no request is sent to the API, and stock does not go down. Only the 50 most recent orders are kept, in this browser.
- **Cart, favorites, addresses, orders, theme and language are kept in `localStorage`.** The theme follows the device setting until the user picks one.

## Deployment

The live site is on GitHub Pages: **https://blackdawn39.github.io/reyon-market-app/**. After the tests pass, every push to `main` publishes it again (`.github/workflows/ci.yml`).

`vercel.json` for Vercel and `public/_redirects` for Netlify are included. Importing the repository is enough (build command `npm run build`, output directory `dist`). On those two services the full URL of the social preview image is detected automatically; elsewhere, set it with the `VITE_SITE_URL` environment variable.
