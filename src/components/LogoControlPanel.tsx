import React from 'react';
import { DEFAULT_ADIX_LOGO_DATA_URL } from '../utils/defaultLogoData';

interface AdixBrandLogoProps {
  logoDataUrl: string | null;
  placement: 'header' | 'hero' | 'footer';
  testId: string;
}

export const AdixBrandLogo: React.FC<AdixBrandLogoProps> = ({
  logoDataUrl,
  placement,
  testId,
}) => {
  const effectiveLogoUrl = logoDataUrl || DEFAULT_ADIX_LOGO_DATA_URL;

  const sizeClasses =
    placement === 'header'
      ? 'h-12 md:h-14 w-auto max-w-[210px]'
      : placement === 'hero'
        ? 'h-16 md:h-20 w-auto max-w-[280px] mb-3'
        : 'h-20 md:h-24 w-auto max-w-[280px] mx-auto';

  return (
    <img
      src={effectiveLogoUrl}
      alt="ADIX Media"
      data-testid={testId}
      data-logo-mode={logoDataUrl ? 'custom' : 'default-bundled'}
      className={`${sizeClasses} object-contain bg-transparent block select-none`}
      style={{ objectFit: 'contain', backgroundColor: 'transparent' }}
    />
  );
};
