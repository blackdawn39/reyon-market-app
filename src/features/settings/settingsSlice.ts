import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export type Theme = 'light' | 'dark';
export type Language = 'tr' | 'en';

interface SettingsState {
  theme: Theme;
  language: Language;
}

const initialState: SettingsState = { theme: 'light', language: 'tr' };

const settingsSlice = createSlice({
  name: 'settings',
  initialState,
  reducers: {
    themeToggled(state) {
      state.theme = state.theme === 'light' ? 'dark' : 'light';
    },
    languageChanged(state, action: PayloadAction<Language>) {
      state.language = action.payload;
    },
  },
});

export const { themeToggled, languageChanged } = settingsSlice.actions;
export const settingsReducer = settingsSlice.reducer;
