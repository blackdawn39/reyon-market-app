import { screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { renderApp } from '@/test/utils';

vi.mock('./AddressesPage', () => ({
  AddressesPage: () => {
    throw new Error('parça indirilemedi');
  },
}));

it('sayfa açılamazsa menüyü koruyup yenilemeyi önerir', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  renderApp('/addresses');
  expect(await screen.findByRole('button', { name: 'Sayfayı yenile' })).toBeInTheDocument();
  expect(screen.getByRole('navigation', { name: 'Ana menü' })).toBeInTheDocument();
});
