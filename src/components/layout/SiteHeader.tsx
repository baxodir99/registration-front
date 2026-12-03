import React from 'react';
import { Box, Link } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { Phone as PhoneIcon } from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import OrgName from './OrgName';
import { SUPPORT_PHONE_TEL } from '../../constants';
import { modernColors } from '../../theme/modernTheme';

interface SiteHeaderProps {
  /** O'ng tomonda "Yordam" telefonidan keyin turadigan tugmalar (til, kabinet va h.k.) */
  children?: React.ReactNode;
  /** Sahifa kontenti bilan bir chiziqda tursin */
  maxWidth?: number;
}

/** Barcha sahifalar tepasidagi bir xil sarlavha: ikki logotip, markaz nomi, "Yordam" telefoni */
const SiteHeader: React.FC<SiteHeaderProps> = ({ children, maxWidth = 1200 }) => {
  const { t } = useTranslation();

  return (
    <Box
      component="header"
      sx={{
        backgroundColor: modernColors.surface.primary,
        borderBottom: `1px solid ${modernColors.gray[200]}`,
      }}
    >
      <Box
        sx={{
          maxWidth,
          mx: 'auto',
          boxSizing: 'border-box',
          px: { xs: 2, sm: 3 },
          py: { xs: 1.5, sm: 2 },
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: { xs: 1, sm: 2 },
        }}
      >
        <Link
          component={RouterLink}
          to="/"
          underline="none"
          sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1, sm: 1.75 }, minWidth: 0, color: modernColors.gray[900] }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexShrink: 0 }}>
            <Box component="img" src="/ilmiy-logo.png" alt="" sx={{ width: { xs: 42, sm: 56 }, height: { xs: 30, sm: 40 }, objectFit: 'contain' }} />
            <Box component="img" src="/uzbmb.svg" alt="" sx={{ display: { xs: 'none', sm: 'block' }, width: 44, height: 44, objectFit: 'contain' }} />
          </Box>
          <OrgName compact lineSx={{ fontSize: { xs: '14px', md: '15px' }, fontWeight: 700, lineHeight: 1.3 }} />
        </Link>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 0.75, sm: 1.25 }, flexShrink: 0 }}>
          <Link
            href={`tel:${SUPPORT_PHONE_TEL}`}
            underline="hover"
            sx={{
              display: { xs: 'none', md: 'flex' },
              minHeight: 44,
              px: 1,
              alignItems: 'center',
              gap: 1,
              fontSize: '14px',
              fontWeight: 500,
              whiteSpace: 'nowrap',
            }}
          >
            <PhoneIcon sx={{ fontSize: 18 }} />
            {t('header.help')}
          </Link>
          {children}
        </Box>
      </Box>
    </Box>
  );
};

export default SiteHeader;
