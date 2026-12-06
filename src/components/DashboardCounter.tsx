import { useEffect, useState } from 'react';
import { useReducedMotion } from 'motion/react';

export default function DashboardCounter({ value, locale }: { value: number; locale: string }) {
  const reduce = useReducedMotion();
  const [display, setDisplay] = useState(value);
  useEffect(() => {
    if (reduce) { setDisplay(value); return; }
    const start = performance.now();
    let frame = 0;
    const tick = (time: number) => {
      const progress = Math.min((time - start) / 700, 1);
      setDisplay(Math.round(value * (1 - Math.pow(1 - progress, 3))));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, reduce]);
  return <span aria-label={value.toLocaleString(locale)}>{display.toLocaleString(locale)}</span>;
}