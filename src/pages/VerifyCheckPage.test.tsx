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
