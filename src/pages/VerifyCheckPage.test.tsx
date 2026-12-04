import React from 'react';
import { MemoryRouter } from 'react-router-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import VerifyCheckPage from './VerifyCheckPage';
import { apiService } from '../services/api';

jest.mock('../services/api', () => ({ apiService: { verifyReceipt: jest.fn() } }));
jest.mock('../components/LanguageSelector', () => () => null);

const found = {
  valid: true, number: 1, code: 'AAA-AAA', full_name: 'Test Nomzod', invoice: 1, exam: 'TKT Module 1',
  exam_date: '2026-12-12', region: 'Toshkent', amount: '750000.00', paid_at: '2026-11-05', recipient: 'Markaz',
};

test('yangi kod terilganda eski natija ekrandan olinadi', async () => {
  (apiService.verifyReceipt as jest.Mock).mockResolvedValue(found);
  render(
    <MemoryRouter initialEntries={['/verify-check?code=AAAAAA']}>
      <VerifyCheckPage />
    </MemoryRouter>,
  );
  expect(await screen.findByText('Test Nomzod')).toBeInTheDocument();

  fireEvent.change(screen.getByRole('textbox'), { target: { value: 'BBB' } });

  expect(screen.queryByText('Test Nomzod')).not.toBeInTheDocument();
});

const renderWith = async (data: object) => {
  (apiService.verifyReceipt as jest.Mock).mockResolvedValue(data);
  render(
    <MemoryRouter initialEntries={['/verify-check?code=AAAAAA']}>
      <VerifyCheckPage />
    </MemoryRouter>,
  );
  await screen.findByText('Test Nomzod');
};

test("tug'ilgan sana bo'lsa ko'rsatiladi", async () => {
  await renderWith({ ...found, birth_date: '2000-01-02' });
  expect(screen.getByText('02.01.2000')).toBeInTheDocument();
});

test("eski ma'lumotnomada tug'ilgan sana qatori yo'q", async () => {
  await renderWith({ ...found, birth_date: null });
  expect(screen.queryByText('verify.birth_date')).not.toBeInTheDocument();
  expect(screen.queryByText(/Tugʻilgan sana/)).not.toBeInTheDocument();
});
