import { cn } from "../../utils/cn";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

/**
 * Card component - Reusable card container with consistent styling
 *
 * Provides a glassmorphic card design with hover effects.
 * Used across the application for content grouping.
 */
export function Card({ className, children, ...props }: CardProps) {
  return (
    <div
      className={cn(
        'bg-[var(--surface)] backdrop-blur-sm rounded-[var(--radius-lg)] p-[var(--space-24)] border border-[var(--border)] shadow-[var(--shadow-sm)] transition-colors duration-300 hover:bg-[var(--surface-strong)]',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
