import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach, vi } from 'vitest';
import '@/i18n';

// jsdom <dialog> metotlarını ve scrollTo'yu desteklemiyor.
HTMLDialogElement.prototype.showModal = function () {
  this.open = true;
};
HTMLDialogElement.prototype.close = function () {
  this.open = false;
};
// jsdom kapalı popover'ı gizler ama açmayı bilmez.
document.addEventListener('click', ({ target }) => {
  const id = (target as Element).closest('[popovertarget]')?.getAttribute('popovertarget');
  if (id) document.getElementById(id)!.style.display = 'block';
});
HTMLElement.prototype.hidePopover = function () {
  this.style.display = '';
};
window.scrollTo = vi.fn();
Element.prototype.scrollIntoView = vi.fn();

// Her sayfa ürün listesini ister; cevabı kendisi vermeyen test ağa çıkmasın.
beforeEach(() => void vi.stubGlobal('fetch', () => new Promise(() => {})));

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  localStorage.clear();
});
