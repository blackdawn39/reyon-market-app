import { combineReducers, configureStore, createAction } from '@reduxjs/toolkit';
import { addressesReducer } from '@/features/addresses/addressesSlice';
import { cartChanges } from '@/features/cart/cartChanges';
import { cartReducer } from '@/features/cart/cartSlice';
import { favoritesReducer } from '@/features/favorites/favoritesSlice';
import { ordersReducer } from '@/features/orders/ordersSlice';
import { filtersReducer } from '@/features/products/filtersSlice';
import { productsApi } from '@/features/products/productsApi';
import { settingsReducer } from '@/features/settings/settingsSlice';
import { toastReducer } from '@/features/toast/toastSlice';

const appReducer = combineReducers({
  [productsApi.reducerPath]: productsApi.reducer,
  addresses: addressesReducer,
  cart: cartReducer,
  favorites: favoritesReducer,
  filters: filtersReducer,
  orders: ordersReducer,
  settings: settingsReducer,
  toast: toastReducer,
});

export type RootState = ReturnType<typeof appReducer>;
export type PersistedState = Pick<
  RootState,
  'addresses' | 'cart' | 'favorites' | 'orders' | 'settings'
>;

/** Başka sekmede kaydedilen durumu bu sekmeye alır. */
export const stateSynced = createAction<Partial<PersistedState>>('app/stateSynced');

const rootReducer: typeof appReducer = (state, action) =>
  appReducer(state && stateSynced.match(action) ? { ...state, ...action.payload } : state, action);

/** Testler kendi başlangıç durumuyla ayrı bir store kurabilsin diye fabrika fonksiyonu. */
export const createStore = (preloadedState?: Partial<RootState>) =>
  configureStore({
    reducer: rootReducer,
    preloadedState,
    middleware: (getDefault) =>
      getDefault().prepend(cartChanges.middleware).concat(productsApi.middleware),
  });

export type AppStore = ReturnType<typeof createStore>;
export type AppDispatch = AppStore['dispatch'];
