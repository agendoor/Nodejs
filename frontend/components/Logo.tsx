'use client';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  variant?: 'default' | 'light' | 'dark';
}

const sizeMap = {
  sm: { fontSize: 20, height: 28 },
  md: { fontSize: 28, height: 36 },
  lg: { fontSize: 36, height: 48 },
  xl: { fontSize: 48, height: 64 }
};

export default function Logo({ size = 'md', className = '', variant = 'default' }: LogoProps) {
  const dimensions = sizeMap[size];
  
  const getColors = () => {
    switch (variant) {
      case 'light':
        return { marca: '#FFFFFF', ai: '#10B981' };
      case 'dark':
        return { marca: '#1E293B', ai: '#059669' };
      default:
        return { marca: '#1E293B', ai: '#10B981' };
    }
  };
  
  const colors = getColors();

  return (
    <div 
      className={`relative flex items-center justify-center ${className}`}
      style={{ height: dimensions.height }}
    >
      <svg 
        viewBox="0 0 160 40" 
        height={dimensions.height}
        className="w-auto block mx-auto"
        aria-label="MarcaAI - Sistema Financeiro"
      >
        <defs>
          <linearGradient id="aiGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#10B981" />
            <stop offset="100%" stopColor="#059669" />
          </linearGradient>
        </defs>
        <text
          x="50%"
          y="50%"
          dominantBaseline="middle"
          textAnchor="middle"
          fontFamily="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
          fontWeight="700"
          fontSize="32"
          letterSpacing="-0.5"
        >
          <tspan fill={colors.marca}>Marca</tspan>
          <tspan fill="url(#aiGradient)" fontWeight="800">AI</tspan>
        </text>
      </svg>
    </div>
  );
}

export function LogoIcon({ size = 24, className = '' }: { size?: number; className?: string }) {
  return (
    <div className={`relative ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 40 40"
        fill="none"
        aria-label="MarcaAI"
      >
        <defs>
          <linearGradient id="iconGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#10B981" />
            <stop offset="100%" stopColor="#059669" />
          </linearGradient>
        </defs>
        <rect width="40" height="40" rx="10" fill="url(#iconGradient)" />
        <text
          x="50%"
          y="50%"
          dominantBaseline="central"
          textAnchor="middle"
          fontFamily="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
          fontWeight="800"
          fontSize="18"
          fill="white"
        >
          M
        </text>
      </svg>
    </div>
  );
}
