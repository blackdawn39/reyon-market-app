import { screen, waitFor } from '@testing-library/react';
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

it('adda rakamı, uzun adresi kabul etmez', async () => {
  const store = await open();
  await userEvent.type(screen.getByLabelText('Ad'), '1234');
  await userEvent.click(screen.getByLabelText('Adres'));
  await userEvent.paste('a'.repeat(251));
  await submit();
  expect(await screen.findByText('Rakam kullanmayın')).toBeInTheDocument();
  expect(screen.getByText('En fazla 250 karakter girin')).toBeInTheDocument();
  expect(store.getState().addresses.items).toEqual([]);
});

const fillAddress = async () => {
  await userEvent.type(screen.getByLabelText('Ad'), 'Deniz');
  await userEvent.type(screen.getByLabelText('Soyad'), 'Kaya');
  await userEvent.type(screen.getByLabelText('Telefon numarası'), '0532 123 45 67');
  await userEvent.type(screen.getByLabelText('Şehir'), 'İzmir');
  await userEvent.type(screen.getByLabelText('İlçe'), 'Konak');
  await userEvent.type(screen.getByLabelText('Adres'), 'Örnek Sokak 1');
};

it('geçerli adresi listeye ekler, seçer ve listeye götürür', async () => {
  await open();
  await fillAddress();
  await submit();

  expect(await screen.findByRole('radio', { name: /Deniz Kaya/ })).toBeChecked();
  expect(screen.getByText('+90 532 123 45 67')).toBeInTheDocument();
  expect(screen.getByLabelText('Ad')).toHaveValue('');
  expect(screen.getByRole('heading', { name: 'Kayıtlı adresler' })).toHaveFocus();
});

it('Enter ile kaydettikten sonra yeni adrese hatasız başlanır', async () => {
  await open();
  await fillAddress();
  await userEvent.type(screen.getByLabelText('İlçe'), '{Enter}');
  await screen.findByRole('radio', { name: /Deniz Kaya/ });
  await waitFor(() => expect(screen.getByLabelText('Ad')).toHaveValue(''));
  // İkinci adrese başlanınca, henüz uğranmamış alanlar hata göstermemeli.
  await userEvent.type(screen.getByLabelText('Ad'), 'Ada');
  expect(screen.queryByText('Bu alan zorunludur')).not.toBeInTheDocument();
});

it('aynı adresi ikinci kez eklemez', async () => {
  const { getState } = await open();
  for (let round = 0; round < 2; round += 1) {
    await fillAddress();
    await submit();
    await waitFor(() => expect(screen.getByLabelText('Ad')).toHaveValue(''));
  }
  expect(getState().addresses.items).toHaveLength(1);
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
