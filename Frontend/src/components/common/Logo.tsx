import React from 'react';

export interface LogoProps {
  size?: number;
  variant?: 'full' | 'icon' | 'text';
  className?: string;
}

const Logo: React.FC<LogoProps> = ({
  size = 40,
  variant = 'full',
  className = ''
}) => {
  const iconSize = variant === 'text' ? 0 : size;
  const fontSize = size * 0.6;

  if (variant === 'icon') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
      >
        {/* Fondo circular con gradiente */}
        <defs>
          <linearGradient id="logoGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" style={{ stopColor: '#3b82f6', stopOpacity: 1 }} />
            <stop offset="100%" style={{ stopColor: '#1d4ed8', stopOpacity: 1 }} />
          </linearGradient>
          <linearGradient id="accentGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" style={{ stopColor: '#60a5fa', stopOpacity: 1 }} />
            <stop offset="100%" style={{ stopColor: '#3b82f6', stopOpacity: 1 }} />
          </linearGradient>
        </defs>

        {/* Círculo de fondo */}
        <circle cx="50" cy="50" r="48" fill="url(#logoGradient)" />

        {/* N estilizada - parte izquierda */}
        <path
          d="M 30 35 L 30 65 L 35 65 L 35 45 L 55 65 L 60 65 L 60 35 L 55 35 L 55 55 L 35 35 Z"
          fill="white"
          opacity="0.95"
        />

        {/* Ícono de documento/orden - parte derecha */}
        <rect x="62" y="40" width="10" height="2" rx="1" fill="url(#accentGradient)" />
        <rect x="62" y="46" width="10" height="2" rx="1" fill="url(#accentGradient)" />
        <rect x="62" y="52" width="7" width="2" rx="1" fill="url(#accentGradient)" />

        {/* Elemento decorativo - punto de acento */}
        <circle cx="72" cy="33" r="3" fill="#fbbf24" />
      </svg>
    );
  }

  if (variant === 'text') {
    return (
      <div className={`logo-text ${className}`} style={{ fontSize: `${fontSize}px` }}>
        <span style={{
          fontWeight: 700,
          background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text'
        }}>
          NetOrder
        </span>
        <span style={{
          fontWeight: 400,
          color: '#64748b',
          marginLeft: '4px'
        }}>
          BackOffice
        </span>
      </div>
    );
  }

  // variant === 'full'
  return (
    <div className={`logo-full ${className}`} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="logoGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" style={{ stopColor: '#3b82f6', stopOpacity: 1 }} />
            <stop offset="100%" style={{ stopColor: '#1d4ed8', stopOpacity: 1 }} />
          </linearGradient>
          <linearGradient id="accentGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" style={{ stopColor: '#60a5fa', stopOpacity: 1 }} />
            <stop offset="100%" style={{ stopColor: '#3b82f6', stopOpacity: 1 }} />
          </linearGradient>
        </defs>

        <circle cx="50" cy="50" r="48" fill="url(#logoGradient)" />

        <path
          d="M 30 35 L 30 65 L 35 65 L 35 45 L 55 65 L 60 65 L 60 35 L 55 35 L 55 55 L 35 35 Z"
          fill="white"
          opacity="0.95"
        />

        <rect x="62" y="40" width="10" height="2" rx="1" fill="url(#accentGradient)" />
        <rect x="62" y="46" width="10" height="2" rx="1" fill="url(#accentGradient)" />
        <rect x="62" y="52" width="7" height="2" rx="1" fill="url(#accentGradient)" />

        <circle cx="72" cy="33" r="3" fill="#fbbf24" />
      </svg>

      <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.2 }}>
        <span style={{
          fontSize: `${fontSize}px`,
          fontWeight: 700,
          background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text'
        }}>
          NetOrder
        </span>
        <span style={{
          fontSize: `${fontSize * 0.6}px`,
          fontWeight: 500,
          color: '#64748b',
          letterSpacing: '0.5px'
        }}>
          BackOffice
        </span>
      </div>
    </div>
  );
};

export default Logo;
