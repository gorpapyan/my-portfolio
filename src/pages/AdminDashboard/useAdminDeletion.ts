import { useRef, useState } from 'react';
export function useAdminDeletion() {
  const [choice, setChoice] = useState<{ name: string; remove: () => Promise<void> }>();
  const [done, setDone] = useState('');
  const heading = useRef<HTMLHeadingElement>(null);
  return {
    heading, done, choice,
    ask(name: string, remove: () => Promise<void>) {
      setDone('');
      setChoice({ name, remove });
    },
    cancel: () => setChoice(undefined),
    complete() {
      setDone(choice?.name ?? '');
      setChoice(undefined);
      heading.current?.focus();
    },
  };
}
