import { useId } from 'react';
import { useReducedMotion } from 'motion/react';

/** Shared tracking-road canvas across every dashboard. */
type Variant = 'account' | 'seller' | 'shopper' | 'driver' | 'admin';
const road = 'M-20 820 C120 600 280 520 200 300 S300 40 440 -20';

const PanelBackground = ({ variant }: { variant: Variant }) => {
  const routeId = `panel-route-${useId().replace(/:/g, '')}`;
  const reduce = useReducedMotion();
  return (
  <div className={`panel-canvas panel-canvas--${variant} fixed inset-0 -z-10 pointer-events-none overflow-hidden`} aria-hidden="true">
    <svg className="panel-road" viewBox="0 0 400 800" preserveAspectRatio="none">
      <defs><path id={routeId} d={road} /></defs>
      <path className="panel-road-bed" d={road} />
      <path className="panel-road-edge" d={road} />
      <path className="panel-road-line" d={road} />
      {!reduce && [0, 1, 2].map(index => <g key={index} className={`panel-vehicle panel-vehicle--${index}`}>
        <animateMotion dur="16s" begin={`${-index * 16 / 3}s`} repeatCount="indefinite" rotate="auto" calcMode="paced"><mpath href={`#${routeId}`} /></animateMotion>
        <rect className="panel-vehicle-wheel" x="-10" y="-8" width="5" height="3" rx="1" />
        <rect className="panel-vehicle-wheel" x="-10" y="5" width="5" height="3" rx="1" />
        <rect className="panel-vehicle-wheel" x="7" y="-8" width="4" height="3" rx="1" />
        <rect className="panel-vehicle-wheel" x="7" y="5" width="4" height="3" rx="1" />
        <rect className="panel-vehicle-load" x="-15" y="-6" width="20" height="12" rx="2" />
        <rect className="panel-vehicle-cab" x="6" y="-6" width="9" height="12" rx="2.5" />
        <rect className="panel-vehicle-window" x="10" y="-4" width="3" height="8" rx="1" />
        <rect className="panel-vehicle-detail" x="-12" y="-3" width="13" height="1" rx=".5" />
        <rect className="panel-vehicle-detail" x="-12" y="2" width="13" height="1" rx=".5" />
      </g>)}
    </svg>
  </div>
  );
};

export default PanelBackground;
