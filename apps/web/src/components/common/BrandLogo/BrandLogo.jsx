import React from 'react';
import { BRAND_CONFIG } from '../../../constants/brand.config';
import './BrandLogo.css';

const BrandLogo = ({
  variant = 'light',
  size = 'navbar',
  className = '',
  loading = 'eager',
}) => (
  <span className={`se-brand-logo se-brand-logo--${variant} se-brand-logo--${size} ${className}`.trim()}>
    <img
      src={BRAND_CONFIG.mascotNavbar || BRAND_CONFIG.mascot}
      alt=""
      aria-hidden="true"
      className="se-brand-logo__mascot"
      width="40"
      height="39"
      loading={loading}
      decoding="async"
    />
    <span className="se-brand-logo__wordmark">
      <span className="se-brand-logo__super">SUPER</span>
      <span className="se-brand-logo__ez">EZ</span>
      <span className="se-brand-logo__tour">TOUR</span>
    </span>
  </span>
);

export default BrandLogo;
