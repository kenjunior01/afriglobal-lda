import icon from '@/assets/icon.png';
import globe from '@/assets/brand-globe-ball.png';
import road from '@/assets/brand-globe-road.png';
import name from '@/assets/brand-name.png';
import { cn } from '@/lib/utils';

type BrandLogoProps = {
  variant?: 'compact' | 'auth' | 'icon';
  animated?: boolean;
  className?: string;
};

/** One brand lockup for public pages and protected panels. */
const BrandLogo = ({ variant = 'compact', animated = true, className }: BrandLogoProps) => (
  <span
    role="img"
    aria-label="AfriGlobal"
    className={cn('brand-logo', `brand-logo--${variant}`, animated && 'brand-logo--animated', className)}
  >
    <span className="brand-logo__mark" aria-hidden="true">
      {variant === 'compact' ? (
        <span className="brand-logo__globe-lockup">
          <span className="brand-logo__globe-stage">
            <img className="brand-logo__globe" src={globe} alt="" width={203} height={160} decoding="async" />
            <img className="brand-logo__globe-road" src={road} alt="" width={203} height={160} decoding="async" />
            <svg className="brand-logo__orbit" viewBox="0 0 203 160" fill="none">
              <g>
                <g className="brand-logo__orbit-vehicle">
                  {animated && <>
                    <animateMotion dur="18s" repeatCount="indefinite" rotate="auto" calcMode="linear" keyPoints="0;1;1" keyTimes="0;0.94;1" path="M 12 103 C -5 130 49 130 112 103 C 160 82 205 40 179 30" />
                    <animate attributeName="opacity" values="0;1;1;0;0" keyTimes="0;0.06;0.86;0.94;1" dur="18s" repeatCount="indefinite" />
                  </>}
                  <g transform="scale(.65)">
                    <rect className="brand-truck__tyres" x="-20" y="-13" width="10" height="5" rx="2" />
                    <rect className="brand-truck__tyres" x="-20" y="8" width="10" height="5" rx="2" />
                    <rect className="brand-truck__tyres" x="9" y="-13" width="10" height="5" rx="2" />
                    <rect className="brand-truck__tyres" x="9" y="8" width="10" height="5" rx="2" />
                    <rect className="brand-truck__cargo" x="-26" y="-10" width="32" height="20" rx="3" />
                    <path className="brand-truck__detail" d="M-19-6V6M-12-6V6M-5-6V6" />
                    <rect className="brand-truck__cab" x="7" y="-10" width="17" height="20" rx="4" />
                    <path className="brand-truck__window" d="M13-7H19V7H13Z" />
                    <path className="brand-truck__lights" d="M23-8V-4M23 4V8" />
                  </g>
                </g>
              </g>
            </svg>
          </span>
          <img className="brand-logo__wordmark" src={name} alt="" width={379} height={160} decoding="async" />
        </span>
      ) : <img src={icon} alt="" width={256} height={256} decoding="async" />}
      {variant !== 'compact' && <span className="brand-logo__light" />}
      {variant !== 'compact' && animated && (
        <svg className="brand-logo__journey" viewBox="0 0 256 256" fill="none" aria-hidden="true">
          <g className="brand-logo__truck">
            {/* Overhead delivery truck: cargo box, cab, windscreen and wheels. */}
            <rect className="brand-truck__tyres" x="-15" y="-19" width="5" height="12" rx="2" />
            <rect className="brand-truck__tyres" x="10" y="-19" width="5" height="12" rx="2" />
            <rect className="brand-truck__tyres" x="-15" y="9" width="5" height="12" rx="2" />
            <rect className="brand-truck__tyres" x="10" y="9" width="5" height="12" rx="2" />
            <rect className="brand-truck__cargo" x="-11" y="-7" width="22" height="32" rx="3" />
            <path className="brand-truck__detail" d="M-7 0H7M-7 7H7M-7 14H7" />
            <rect className="brand-truck__cab" x="-11" y="-25" width="22" height="17" rx="4" />
            <path className="brand-truck__window" d="M-7-20H7L6-13H-6Z" />
            <path className="brand-truck__lights" d="M-8-24H-4M4-24H8" />
          </g>
        </svg>
      )}
    </span>
    {variant === 'auth' && (
      <span className="brand-logo__name" aria-hidden="true">
        <span className="text-primary">Afri</span><span className="text-secondary">Global</span>
      </span>
    )}
  </span>
);

export default BrandLogo;