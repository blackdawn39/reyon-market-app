import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export type Theme = 'light' | 'dark';
export type Language = 'tr' | 'en';

interface SettingsState {
  theme: Theme;
  /** Kullanıcı temayı kendisi seçene kadar cihazın teması izlenir. */
  themeChosen: boolean;
  language: Language;
}

const initialState: SettingsState = { theme: 'light', themeChosen: false, language: 'tr' };

const settingsSlice = createSlice({
  name: 'settings',
  initialState,
  reducers: {
    themeToggled(state) {
      state.theme = state.theme === 'light' ? 'dark' : 'light';
      state.themeChosen = true;
    },
    systemThemeChanged(state, action: PayloadAction<Theme>) {
      if (!state.themeChosen) state.theme = action.payload;
    },
    languageChanged(state, action: PayloadAction<Language>) {
      state.language = action.payload;
    },
  },
});

export const { themeToggled, systemThemeChanged, languageChanged } = settingsSlice.actions;
export const settingsReducer = settingsSlice.reducer;
