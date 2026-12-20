import '@fontsource-variable/bricolage-grotesque';
import '@fontsource-variable/figtree';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { App } from '@/app/App';
import { loadState, persistStore } from '@/app/persistence';
import { createStore } from '@/app/store';
import { i18n } from '@/i18n';
import '@/styles/global.scss';

const store = createStore(loadState());
persistStore(store);
// İlk boyamadan önce ayarlanır; yoksa İngilizce kullanıcı bir an Türkçe görür.
void i18n.changeLanguage(store.getState().settings.language);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </StrictMode>,
);
