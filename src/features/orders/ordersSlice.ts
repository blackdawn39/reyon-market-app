import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { Address } from '@/features/addresses/addressesSlice';
import type { CartItem } from '@/features/cart/cartSlice';

/** Sipariş anındaki kopya; ürün ya da adres sonradan değişse de aynı kalır. */
export interface Order {
  id: string;
  /** ISO tarih. */
  placedAt: string;
  items: CartItem[];
  address: Address;
}

export interface OrdersState {
  /** En yenisi başta. */
  items: Order[];
}

/** Kayıt alanı sınırlı; dolarsa sepet de saklanamaz. */
const MAX_ORDERS = 50;

const initialState: OrdersState = { items: [] };

const ordersSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    /** Sepet de bu eylemi dinler ve boşalır. */
    orderPlaced: {
      prepare: (order: Pick<Order, 'items' | 'address'>) => {
        const now = new Date();
        const id = `RM-${now.getTime().toString(36).toUpperCase()}`;
        return { payload: { ...order, id, placedAt: now.toISOString() } };
      },
      reducer(state, action: PayloadAction<Order>) {
        state.items = [action.payload, ...state.items].slice(0, MAX_ORDERS);
      },
    },
  },
});

export const { orderPlaced } = ordersSlice.actions;
export const ordersReducer = ordersSlice.reducer;

export const selectOrders = (state: { orders: OrdersState }) => state.orders.items;
