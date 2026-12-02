import React, { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Box, OutlinedInput, Typography } from '@mui/material';
import { CheckCircle as ValidIcon, Cancel as InvalidIcon } from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import { FieldLabel, InfoItem, inputSx, Notice, PageTitle, PrimaryButton, SupportLine } from '../components/ui';
import LanguageSelector from '../components/LanguageSelector';
import OrgName from '../components/layout/OrgName';
import { apiService } from '../services/api';
import { ReceiptCheck } from '../types';
import { formatMoney } from '../utils/price';
import { modernColors, statusColors } from '../theme/modernTheme';

/** "sf4 6a8" -> "SF4-6A8" (kiritayotganda). Backend o'zi ham tozalaydi. */
const formatInput = (raw: string) => {
  const chars = raw.replace(/[^0-9a-z]/gi, '').toUpperCase().slice(0, 6);
  return chars.length > 3 ? `${chars.slice(0, 3)}-${chars.slice(3)}` : chars;
};

/** "2026-11-05" -> "05.11.2026" (Date ga aylantirilmaydi — vaqt zonasi kunni surmasin) */
const isoDate = (value: string | null) => (value ? value.split('-').reverse().join('.') : '—');

type Outcome = { kind: 'found'; data: ReceiptCheck } | { kind: 'not_found' | 'too_many' | 'error' };

const VerifyCheckPage: React.FC = () => {
  const { t } = useTranslation();
  const [params, setParams] = useSearchParams();
  const queryCode = params.get('code') || '';
  const [code, setCode] = useState(formatInput(queryCode));
  const [loading, setLoading] = useState(false);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [attempt, setAttempt] = useState(0);
  const requestId = useRef(0);

  // ?code= (QR yoki forma) o'zgarsa — darhol tekshiriladi
  useEffect(() => {
    const id = ++requestId.current; // eski so'rov javobi endi yozilmaydi
    if (!queryCode) {
      setOutcome(null);
      setLoading(false);
      return;
    }
    setCode(formatInput(queryCode));
    setOutcome(null); // yangi kod tekshirilayotganda eski natija ko'rinib turmasin
    setLoading(true);
    apiService
      .verifyReceipt(queryCode)
      .then((data) => id === requestId.current && setOutcome({ kind: 'found', data }))
      .catch((err) => {
        if (id !== requestId.current) return;
        const status = err?.response?.status;
        setOutcome({ kind: status === 404 ? 'not_found' : status === 429 ? 'too_many' : 'error' });
      })
      .finally(() => id === requestId.current && setLoading(false));
  }, [queryCode, attempt]);

  const ready = code.replace('-', '').length === 6;

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!ready) return;
    const clean = code.replace('-', '');
    if (clean === queryCode) setAttempt((n) => n + 1);
    else setParams({ code: clean }, { replace: true });
  };

  const data = outcome?.kind === 'found' ? outcome.data : null;
  const badge = data && (data.valid ? statusColors.success : statusColors.error);
  const BadgeIcon = data?.valid ? ValidIcon : InvalidIcon;

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: modernColors.surface.body, display: 'flex', flexDirection: 'column' }}>
      <Box
        component="header"
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 2,
          px: { xs: 2, sm: 3 },
          py: 1.5,
          backgroundColor: '#FFFFFF',
          borderBottom: `1px solid ${modernColors.gray[200]}`,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0 }}>
          <img src="/ilmiy-logo.png" alt="" style={{ width: 42, height: 30, objectFit: 'contain', flexShrink: 0 }} />
          <OrgName compact lineSx={{ fontSize: { xs: '13px', sm: '14px' }, fontWeight: 700, lineHeight: 1.3, color: modernColors.gray[900] }} />
        </Box>
        <LanguageSelector />
      </Box>

      <Box component="main" sx={{ flex: 1, width: '100%', maxWidth: 560, mx: 'auto', boxSizing: 'border-box', px: 2, py: { xs: 3, sm: 5 }, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
        <Box
          component="form"
          onSubmit={submit}
          noValidate
          sx={{ p: { xs: 2.5, sm: 3.5 }, backgroundColor: '#FFFFFF', border: `1px solid ${modernColors.gray[200]}`, borderRadius: '16px', display: 'flex', flexDirection: 'column', gap: 2.25 }}
        >
          <PageTitle title={t('verify.title')} subtitle={t('verify.subtitle')} />
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75 }}>
            <FieldLabel htmlFor="receipt-code">{t('verify.code_label')}</FieldLabel>
            <OutlinedInput
              id="receipt-code"
              value={code}
              onChange={(e) => {
                setCode(formatInput(e.target.value));
                setOutcome(null); // natija faqat ekrandagi kodga tegishli bo'lsin
              }}
              placeholder="SF4-6A8"
              autoComplete="off"
              inputProps={{ autoCapitalize: 'characters', spellCheck: false, maxLength: 7 }}
              sx={{ ...(inputSx as object), '& input': { fontSize: '20px', fontWeight: 700, letterSpacing: '0.12em', fontVariantNumeric: 'tabular-nums' } }}
            />
          </Box>
          <PrimaryButton type="submit" fullWidth loading={loading} disabled={!ready}>
            {t('verify.check')}
          </PrimaryButton>
        </Box>

        {outcome?.kind === 'not_found' && <Notice kind="error">{t('verify.not_found')}</Notice>}
        {outcome?.kind === 'too_many' && <Notice kind="warning">{t('verify.too_many')}</Notice>}
        {outcome?.kind === 'error' && <Notice kind="error">{t('common.error')}</Notice>}

        {data && badge && (
          <Box
            role="status"
            sx={{ backgroundColor: '#FFFFFF', border: `1px solid ${badge.border}`, borderRadius: '16px', overflow: 'hidden' }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, p: { xs: 2, sm: 2.5 }, backgroundColor: badge.bg, color: badge.text }}>
              <BadgeIcon sx={{ fontSize: 32, flexShrink: 0 }} />
              <Box sx={{ minWidth: 0 }}>
                <Typography sx={{ m: 0, fontSize: '20px', fontWeight: 700 }}>{t(data.valid ? 'verify.valid' : 'verify.invalid')}</Typography>
                <Typography sx={{ m: 0, fontSize: '14px' }}>{t(data.valid ? 'verify.valid_sub' : 'verify.invalid_sub')}</Typography>
              </Box>
            </Box>
            <Box sx={{ p: { xs: 2, sm: 2.5 }, display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
              <InfoItem label={t('verify.full_name')} value={data.full_name || '—'} strong sx={{ gridColumn: '1 / -1' }} />
              <InfoItem label={t('verify.exam')} value={data.exam || '—'} strong />
              <InfoItem label={t('verify.exam_date')} value={isoDate(data.exam_date)} />
              <InfoItem label={t('verify.region')} value={data.region || '—'} />
              <InfoItem label={t('verify.invoice')} value={data.invoice} />
              <InfoItem label={t('verify.amount')} value={`${formatMoney(data.amount)} ${t('payment.currency')}`} strong />
              <InfoItem label={t('verify.paid_at')} value={isoDate(data.paid_at)} />
              <InfoItem label={t('verify.recipient')} value={data.recipient} sx={{ gridColumn: '1 / -1' }} />
              <InfoItem label={t('verify.number')} value={`№ ${String(data.number).padStart(6, '0')} · ${data.code}`} sx={{ gridColumn: '1 / -1' }} />
            </Box>
          </Box>
        )}

        <SupportLine />
      </Box>
    </Box>
  );
};

export default VerifyCheckPage;
