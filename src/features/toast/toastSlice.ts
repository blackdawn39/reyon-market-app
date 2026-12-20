import { createSlice, nanoid, type PayloadAction, type UnknownAction } from '@reduxjs/toolkit';

type ToastTone = 'success' | 'error';

export interface ToastData {
  id: string;
  message: string;
  tone: ToastTone;
  /** Verilirse bildirimde "Geri al" düğmesi çıkar ve bu eylemi gönderir. */
  undo?: UnknownAction;
}

const toastSlice = createSlice({
  name: 'toast',
  initialState: { current: null } as { current: ToastData | null },
  reducers: {
    toastShown: {
      prepare: (
        message: string,
        { tone = 'success', undo }: { tone?: ToastTone; undo?: UnknownAction } = {},
      ) => ({ payload: { id: nanoid(), message, tone, undo } }),
      reducer(state, action: PayloadAction<ToastData>) {
        state.current = action.payload;
      },
    },
    toastDismissed(state) {
      state.current = null;
    },
  },
});

export const { toastShown, toastDismissed } = toastSlice.actions;
export const toastReducer = toastSlice.reducer;
