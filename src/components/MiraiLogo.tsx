import React from 'react';

interface MiraiLogoProps {
  variant?: 'cobalt' | 'light' | 'dark';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showTagline?: boolean;
  className?: string;
}

export const MiraiArrowheads: React.FC<{
  className?: string;
  color?: string;
}> = ({ className = 'w-6 h-6', color = '#F1E6AD' }) => (
  <svg
    viewBox="0 0 48 48"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* Lower-left L-arrowhead */}
    <path d="M5 19H31V45H22V28H5V19Z" fill={color} />
    {/* Upper-right L-arrowhead */}
    <path d="M17 4H44V31H35V13H17V4Z" fill={color} />
  </svg>
);

export const MiraiLogo: React.FC<MiraiLogoProps> = ({
  variant = 'cobalt',
  size = 'md',
  showTagline = false,
  className = '',
}) => {
  const textColor =
    variant === 'light'
      ? 'text-[#FBFAF6]'
      : variant === 'dark'
        ? 'text-[#1A1918]'
        : 'text-[#3656A1]';

  const taglineColor =
    variant === 'light'
      ? 'text-[#FBFAF6]/85'
      : variant === 'dark'
        ? 'text-[#5C5852]'
        : 'text-[#3656A1]/80';

  const arrowColor = variant === 'light' ? '#F1E6AD' : '#E0D28B';

  const sizeMap = {
    sm: { text: 'text-[19px] tracking-[-0.03em]', arrow: 'w-4 h-4 -mt-3 -ml-0.5', tag: 'text-[10px]' },
    md: { text: 'text-[23px] tracking-[-0.035em]', arrow: 'w-5 h-5 -mt-3.5 -ml-0.5', tag: 'text-[11px]' },
    lg: { text: 'text-[30px] tracking-[-0.035em]', arrow: 'w-6 h-6 -mt-4.5 -ml-0.5', tag: 'text-[13px]' },
    xl: { text: 'text-[40px] sm:text-[48px] tracking-[-0.04em]', arrow: 'w-8 h-8 sm:w-9 sm:h-9 -mt-6 sm:-mt-7 -ml-0.5', tag: 'text-[15px]' },
  }[size];

  return (
    <span className={`inline-flex flex-col items-start leading-none select-none ${className}`}>
      <span className="inline-flex items-center">
        <span className={`font-display font-extrabold ${textColor} ${sizeMap.text}`}>
          Mirai Cafe
        </span>
        <MiraiArrowheads className={sizeMap.arrow} color={arrowColor} />
      </span>
      {showTagline && (
        <span className={`font-sans font-normal mt-0.5 tracking-[0.005em] whitespace-nowrap ${taglineColor} ${sizeMap.tag}`}>
          Life’s too short for bad coffee.
        </span>
      )}
    </span>
  );
};
