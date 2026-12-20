import { useEffect } from 'react';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { i18n } from '@/i18n';
import { useAppSelector } from './hooks';
import { routes } from './routes';

const router = createBrowserRouter(routes);

export function App() {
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
    document.documentElement.lang = language;
    void i18n.changeLanguage(language);
  }, [language]);

  return <RouterProvider router={router} />;
}
