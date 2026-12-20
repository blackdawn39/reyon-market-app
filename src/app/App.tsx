import { useEffect } from 'react';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { systemThemeChanged } from '@/features/settings/settingsSlice';
import { i18n } from '@/i18n';
import { useAppDispatch, useAppSelector } from './hooks';
import { routes } from './routes';

// GitHub Pages'te uygulama /reyon-market-app/ altında çalışır.
const router = createBrowserRouter(routes, { basename: import.meta.env.BASE_URL });

export function App() {
  const dispatch = useAppDispatch();
  const { theme, language } = useAppSelector((state) => state.settings);

  // Redux'taki ayarları React dışındaki sistemlere (DOM ve i18next) yansıtır.
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    // Telefonda tarayıcı çubuğu da üst menüyle aynı renkte olsun.
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', getComputedStyle(root).getPropertyValue('--surface').trim());
  }, [theme]);

  useEffect(() => {
    const query = window.matchMedia('(prefers-color-scheme: dark)');
    const follow = () => dispatch(systemThemeChanged(query.matches ? 'dark' : 'light'));
    query.addEventListener('change', follow);
    return () => query.removeEventListener('change', follow);
  }, [dispatch]);

  useEffect(() => {
    document.documentElement.lang = language;
    void i18n.changeLanguage(language);
  }, [language]);

  return <RouterProvider router={router} />;
}
