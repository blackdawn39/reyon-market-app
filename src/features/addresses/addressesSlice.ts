import { createSlice, nanoid, type PayloadAction } from '@reduxjs/toolkit';

export interface Address {
  id: string;
  firstName: string;
  lastName: string;
  /** Ülke kodu olmadan 10 hane. */
  phone: string;
  city: string;
  district: string;
  addressLine: string;
  doorNumber: string;
}

interface AddressesState {
  items: Address[];
  selectedId: string | null;
}

const initialState: AddressesState = { items: [], selectedId: null };

const addressesSlice = createSlice({
  name: 'addresses',
  initialState,
  reducers: {
    addressAdded: {
      prepare: (address: Omit<Address, 'id'>) => ({ payload: { ...address, id: nanoid() } }),
      reducer(state, action: PayloadAction<Address>) {
        const key = ({ id: _id, ...fields }: Address) =>
          JSON.stringify(Object.entries(fields).sort());
        const same = state.items.find((item) => key(item) === key(action.payload));
        // Aynı adres ikinci kez kaydedilmez, yalnızca seçilir.
        if (!same) state.items.unshift(action.payload);
        state.selectedId = (same ?? action.payload).id;
      },
    },
    addressSelected(state, action: PayloadAction<string>) {
      state.selectedId = action.payload;
    },
    addressRemoved(state, action: PayloadAction<string>) {
      state.items = state.items.filter((address) => address.id !== action.payload);
      if (state.selectedId === action.payload) state.selectedId = state.items[0]?.id ?? null;
    },
    /** Silmeyi geri alır: adres eski yerine ve gerekiyorsa seçili hale döner. */
    addressRestored(
      state,
      action: PayloadAction<{ address: Address; index: number; selected: boolean }>,
    ) {
      const { address, index, selected } = action.payload;
      if (state.items.some((item) => item.id === address.id)) return;
      state.items.splice(index, 0, address);
      if (selected) state.selectedId = address.id;
    },
  },
});

export const { addressAdded, addressSelected, addressRemoved, addressRestored } =
  addressesSlice.actions;
export const addressesReducer = addressesSlice.reducer;

export const selectDeliveryAddress = (state: { addresses: AddressesState }) =>
  state.addresses.items.find((address) => address.id === state.addresses.selectedId);
