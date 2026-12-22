"use client";

import { type ReactNode } from "react";
import { motion } from "framer-motion";

interface BentoCardProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  id?: string;
}

export function BentoCard({ children, className = "", delay = 0, id }: BentoCardProps) {
  return (
    <motion.div
      id={id}
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.45, delay, ease: [0.22, 1, 0.36, 1] }}
      className={`rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 transition-colors duration-200 hover:border-[var(--border-hover)] ${className}`}
    >
      {children}
    </motion.div>
  );
}
