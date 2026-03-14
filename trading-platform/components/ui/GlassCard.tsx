'use client';

import { motion } from 'framer-motion';
import { ReactNode } from 'react';

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  neonBorder?: boolean;
  animate?: boolean;
  delay?: number;
}

export default function GlassCard({ children, className = '', neonBorder = false, animate = true, delay = 0 }: GlassCardProps) {
  const style: React.CSSProperties = {
    background: 'linear-gradient(135deg, rgba(10, 25, 47, 0.85) 0%, rgba(5, 15, 30, 0.9) 100%)',
    backdropFilter: 'blur(20px)',
    WebkitBackdropFilter: 'blur(20px)',
    border: neonBorder
      ? '1px solid rgba(0, 255, 136, 0.3)'
      : '1px solid rgba(255, 255, 255, 0.06)',
    boxShadow: neonBorder
      ? '0 0 20px rgba(0,255,136,0.1), 0 4px 24px rgba(0,0,0,0.4)'
      : '0 4px 24px rgba(0,0,0,0.4)',
  };

  if (!animate) {
    return <div className={`rounded-xl ${className}`} style={style}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay, ease: 'easeOut' }}
      className={`rounded-xl ${className}`}
      style={style}
    >
      {children}
    </motion.div>
  );
}
