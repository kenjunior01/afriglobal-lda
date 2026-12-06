import type { ReactNode } from 'react';
import { motion, useReducedMotion } from 'motion/react';

/** Reveal once, without replaying when users return to a section. */
export default function DashboardReveal({ children, className = '' }: { children: ReactNode; className?: string }) {
  const reduce = useReducedMotion();
  return <motion.div className={className} initial={reduce ? false : { opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.12 }} transition={{ duration: reduce ? 0 : 0.55, ease: 'easeOut' }}>{children}</motion.div>;
}