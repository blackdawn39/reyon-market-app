import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { SortOption } from './types';

export interface ProductFilters {
  search: string;
  /** Boşsa tüm kategoriler. */
  category: string;
  sort: SortOption;
}

interface FiltersState extends ProductFilters {
  /** Listede şu an gösterilen en fazla ürün sayısı. */
  limit: number;
}

export const PAGE_SIZE = 24;

const initialState: FiltersState = { search: '', category: '', sort: 'default', limit: PAGE_SIZE };

const filtersSlice = createSlice({
  name: 'filters',
  initialState,
  reducers: {
    /** Filtre değişince liste yeniden ilk parçadan başlar. */
    filtersChanged: (state, action: PayloadAction<Partial<ProductFilters>>) => ({
      ...state,
      ...action.payload,
      limit: PAGE_SIZE,
    }),
    moreShown(state) {
      state.limit += PAGE_SIZE;
    },
  },
});

export const { filtersChanged, moreShown } = filtersSlice.actions;
export const filtersReducer = filtersSlice.reducer;
