import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { productsApi } from '@/features/products/productsApi';
import type { Product } from '@/features/products/types';

export interface FavoritesState {
  items: Product[];
}

const initialState: FavoritesState = { items: [] };

const favoritesSlice = createSlice({
  name: 'favorites',
  initialState,
  reducers: {
    addedToFavorites(state, action: PayloadAction<Product>) {
      if (!state.items.some((product) => product.id === action.payload.id)) {
        state.items.push(action.payload);
      }
    },
    /** Çıkarmayı geri alır: ürün listedeki eski yerine döner. */
    favoriteRestored(state, action: PayloadAction<{ product: Product; index: number }>) {
      const { product, index } = action.payload;
      if (state.items.some((item) => item.id === product.id)) return;
      state.items.splice(index, 0, product);
    },
    removedFromFavorites(state, action: PayloadAction<number>) {
      state.items = state.items.filter((product) => product.id !== action.payload);
    },
  },
  // Favoriler de ürün kopyası tutar; katalogdaki değişiklikleri izler.
  extraReducers: (builder) => {
    builder
      .addMatcher(productsApi.endpoints.getProducts.matchFulfilled, (state, { payload }) => {
        const catalog = new Map(payload.map((product) => [product.id, product]));
        state.items = state.items.map((product) => catalog.get(product.id) ?? product);
      })
      .addMatcher(productsApi.endpoints.updateProduct.matchFulfilled, (state, { payload }) => {
        state.items = state.items.map((product) => (product.id === payload.id ? payload : product));
      })
      .addMatcher(productsApi.endpoints.deleteProduct.matchFulfilled, (state, { payload }) => {
        state.items = state.items.filter((product) => product.id !== payload);
      });
  },
});

export const { addedToFavorites, favoriteRestored, removedFromFavorites } = favoritesSlice.actions;
export const favoritesReducer = favoritesSlice.reducer;

type WithFavorites = { favorites: FavoritesState };

export const selectFavorites = (state: WithFavorites) => state.favorites.items;

export const selectIsFavorite = (state: WithFavorites, productId: number) =>
  state.favorites.items.some((product) => product.id === productId);
