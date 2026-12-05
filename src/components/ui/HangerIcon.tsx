import React from 'react';

interface HangerIconProps {
  className?: string;
}

export const HangerIcon: React.FC<HangerIconProps> = ({ className = 'w-5 h-5' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.1"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M12 6a2 2 0 1 0-2-2" />
    <path d="M12 6v2.2" />
    <path d="M12 8.2 3.4 14.5A1.8 1.8 0 0 0 4.5 17.8h15a1.8 1.8 0 0 0 1.1-3.3L12 8.2Z" />
  </svg>
);
