import { createSelector, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { orderPlaced } from '@/features/orders/ordersSlice';
import { productsApi } from '@/features/products/productsApi';
import type { Product } from '@/features/products/types';

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface CartState {
  items: CartItem[];
}

const initialState: CartState = { items: [] };

const clampQuantity = (quantity: number, stock: number) => Math.max(1, Math.min(quantity, stock));

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    /** Ürün sepette yoksa ekler, varsa seçilen miktarı mevcut miktarın üzerine koyar. */
    addedToCart(state, action: PayloadAction<{ product: Product; quantity: number }>) {
      const { product, quantity } = action.payload;
      if (product.stock < 1 || quantity < 1) return;
      const item = state.items.find((entry) => entry.product.id === product.id);
      if (item) {
        item.quantity = clampQuantity(item.quantity + quantity, product.stock);
      } else {
        state.items.push({ product, quantity: clampQuantity(quantity, product.stock) });
      }
    },
    quantityChanged(state, action: PayloadAction<{ id: number; quantity: number }>) {
      const item = state.items.find((entry) => entry.product.id === action.payload.id);
      if (item) item.quantity = clampQuantity(action.payload.quantity, item.product.stock);
    },
    removedFromCart(state, action: PayloadAction<number>) {
      state.items = state.items.filter((entry) => entry.product.id !== action.payload);
    },
  },
  // Sepet, ürünün bir kopyasını tutar; katalog değiştiğinde fiyat ve stok eskimesin.
  extraReducers: (builder) => {
    const refresh = (state: CartState, catalog: Map<number, Product>) => {
      state.items.forEach((item) => {
        item.product = catalog.get(item.product.id) ?? item.product;
        item.quantity = clampQuantity(item.quantity, item.product.stock);
      });
      // Stoğu biten ürün sepette ve toplamda kalmamalı.
      state.items = state.items.filter((item) => item.product.stock > 0);
    };
    builder
      .addCase(orderPlaced, (state) => {
        state.items = [];
      })
      .addMatcher(productsApi.endpoints.getProducts.matchFulfilled, (state, { payload }) => {
        refresh(state, new Map(payload.map((product) => [product.id, product])));
      })
      .addMatcher(productsApi.endpoints.updateProduct.matchFulfilled, (state, { payload }) => {
        refresh(state, new Map([[payload.id, payload]]));
      })
      .addMatcher(productsApi.endpoints.deleteProduct.matchFulfilled, (state, { payload }) => {
        state.items = state.items.filter((entry) => entry.product.id !== payload);
      });
  },
});

export const { addedToCart, quantityChanged, removedFromCart } = cartSlice.actions;
export const cartReducer = cartSlice.reducer;

type WithCart = { cart: CartState };

export const selectCartItems = (state: WithCart) => state.cart.items;

export const selectCartQuantity = (state: WithCart, productId: number) =>
  state.cart.items.find((item) => item.product.id === productId)?.quantity ?? 0;

export const countOf = (items: CartItem[]) =>
  items.reduce((count, item) => count + item.quantity, 0);

export const selectCartCount = createSelector(selectCartItems, countOf);

/** Kayan nokta hatası birikmesin diye sent üzerinden toplanır. */
export const totalOf = (items: CartItem[]) =>
  items.reduce((sum, item) => sum + Math.round(item.product.price * 100) * item.quantity, 0) / 100;

export const selectCartTotal = createSelector(selectCartItems, totalOf);
