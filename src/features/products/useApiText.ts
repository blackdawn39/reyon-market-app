import { useAppSelector } from '@/app/hooks';
import { apiTextsTr } from './apiTexts';

/** API metnini seçili dilde verir; tanınmayan metin olduğu gibi kalır. */
export function useApiText() {
  const language = useAppSelector((state) => state.settings.language);
  return (text: string) => (language === 'tr' ? (apiTextsTr[text] ?? text) : text);
}
