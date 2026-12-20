import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeAll, expect, it } from 'vitest';
import { renderApp } from '@/test/utils';

// Sayfa lazy; ilk derlemesi yavaş makinede findBy süresini aşmasın.
beforeAll(() => import('./AddressesPage'));

const open = async () => {
  const store = renderApp('/addresses');
  await screen.findByRole('heading', { name: 'Yeni adres' });
  return store;
};
const submit = () => userEvent.click(screen.getByRole('button', { name: 'Adresi kaydet' }));

it('kapı numarası dışındaki altı alanı zorunlu tutar', async () => {
  const store = await open();
  await submit();
  expect(await screen.findAllByText('Bu alan zorunludur')).toHaveLength(6);
  expect(screen.getByLabelText('Kapı numarası (isteğe bağlı)')).toBeValid();
  expect(store.getState().addresses.items).toEqual([]);
  expect(screen.getByLabelText('Ad')).toHaveFocus();
});

it('ad ve soyadda en az 2 karakter ister', async () => {
  await open();
  await userEvent.type(screen.getByLabelText('Ad'), 'A');
  await userEvent.type(screen.getByLabelText('Soyad'), 'B ');
  await submit();
  expect(await screen.findAllByText('En az 2 karakter girin')).toHaveLength(2);
});

it('geçerli adresi listeye ekler ve seçer', async () => {
  await open();
  await userEvent.type(screen.getByLabelText('Ad'), 'Deniz');
  await userEvent.type(screen.getByLabelText('Soyad'), 'Kaya');
  await userEvent.type(screen.getByLabelText('Telefon numarası'), '0532 123 45 67');
  await userEvent.type(screen.getByLabelText('Şehir'), 'İzmir');
  await userEvent.type(screen.getByLabelText('İlçe'), 'Konak');
  await userEvent.type(screen.getByLabelText('Adres'), 'Örnek Sokak 1');
  await submit();

  expect(await screen.findByRole('radio', { name: /Deniz Kaya/ })).toBeChecked();
  expect(screen.getByText('+90 532 123 45 67')).toBeInTheDocument();
  expect(screen.getByLabelText('Ad')).toHaveValue('');
});

it('silinen adres geri alınınca yerine ve seçimine döner', async () => {
  const base = { lastName: 'K', phone: '5321234567', city: '', district: '', addressLine: '' };
  const addresses = {
    items: ['a', 'b'].map((id) => ({ ...base, id, firstName: id, doorNumber: '' })),
    selectedId: 'b',
  };
  const store = renderApp('/addresses', { addresses });
  await userEvent.click(await screen.findByRole('button', { name: 'Adresi sil: b K' }));
  expect(store.getState().addresses.selectedId).toBe('a');
  await userEvent.click(screen.getByRole('button', { name: 'Geri al' }));
  expect(store.getState().addresses).toEqual(addresses);
});
