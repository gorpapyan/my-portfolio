import { motion, useReducedMotion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { TranslationText } from '../../shared/TranslationText';

export function HeroScroll() {
  const reducedMotion = useReducedMotion();
  return (
    <motion.div
      className="absolute bottom-[var(--space-32)] inset-x-0 flex justify-center text-[var(--text-muted)]"
      animate={reducedMotion ? undefined : { y: [0, 10, 0] }}
      transition={{ repeat: Infinity, duration: 2 }}
    >
      <div className="flex flex-col items-center gap-[var(--space-8)] rounded-full px-[var(--space-16)] py-[var(--space-8)] bg-[var(--surface)] border border-[var(--border)] backdrop-blur-sm">
        <TranslationText translationKey="hero.scrollDown" as="span" className="text-[length:var(--font-100)] uppercase tracking-[var(--tracking-wide)]" shimmerWidth="100px" />
        <ChevronDown className="w-[var(--space-16)] h-[var(--space-16)] text-accent" />
      </div>
    </motion.div>
  );
}

