import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Mountain, RotateCcw } from 'lucide-react';
import { useLanguage } from '../../../context/LanguageContext';

const models = `${import.meta.env.BASE_URL}models/`;
const step = Math.PI / 8;

export function Khustup() {
  const { t } = useLanguage();
  const canvas = useRef<HTMLCanvasElement>(null);
  const view = useRef<import('./khustupView').KhustupView>();
  const drag = useRef<{ id: number; x: number }>();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const element = canvas.current!;
    if (!window.WebGL2RenderingContext || !window.IntersectionObserver || !window.ResizeObserver) return;

    const controller = new AbortController();
    const stop = () => {
      controller.abort();
      view.current?.dispose();
      view.current = undefined;
    };
    const lost = () => {
      stop();
      setReady(false);
    };
    element.addEventListener('webglcontextlost', lost);
    const observer = new IntersectionObserver(async ([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      try {
        const { createView } = await import('./khustupView');
        if (controller.signal.aborted) return;
        const scene = await createView(element, models + 'khustup.glb', controller.signal);
        if (controller.signal.aborted) return scene.dispose();
        view.current = scene;
        setReady(true);
      } catch {
        // The poster stays visible if WebGL or the model is unavailable.
      }
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
      element.removeEventListener('webglcontextlost', lost);
      stop();
    };
  }, []);

  const controls = [
    { icon: ChevronLeft, label: 'khustup.left', action: () => view.current?.rotate(-step) },
    { icon: RotateCcw, label: 'khustup.reset', action: () => view.current?.reset() },
    { icon: ChevronRight, label: 'khustup.right', action: () => view.current?.rotate(step) },
  ];

  return (
    <figure className="relative mx-auto w-full min-w-0 max-w-xl">
      <div className="relative aspect-[7/5] bg-[radial-gradient(ellipse_at_center,rgba(111,164,193,0.15),transparent_70%)]">
        <img
          src={models + 'khustup.webp'}
          alt={t('khustup.description')}
          className={`absolute inset-0 w-full ${ready ? 'opacity-0' : ''}`}
        />
        <canvas
          ref={canvas}
          title={t('portfolio.drag')}
          aria-hidden="true"
          className={`absolute inset-0 h-full w-full ${ready ? 'cursor-grab touch-pan-y active:cursor-grabbing' : 'invisible'}`}
          onPointerDown={event => {
            if (!event.isPrimary || event.button !== 0) return;
            event.currentTarget.setPointerCapture(event.pointerId);
            drag.current = { id: event.pointerId, x: event.clientX };
          }}
          onPointerMove={event => {
            if (drag.current?.id !== event.pointerId) return;
            view.current?.rotate((event.clientX - drag.current.x) * Math.PI / event.currentTarget.clientWidth);
            drag.current.x = event.clientX;
          }}
          onLostPointerCapture={() => { drag.current = undefined; }}
        />
      </div>
      <figcaption className="mx-auto flex min-h-[var(--size-tap)] flex-wrap items-center justify-center gap-x-[var(--space-24)] gap-y-[var(--space-8)]">
        <span className="flex items-center gap-[var(--space-12)]">
          <Mountain aria-hidden="true" size={20} className="text-accent" />
          <span>
            <span className="block font-display font-medium">{t('khustup.name')}</span>
            <span className="block font-mono text-[length:var(--font-100)] text-[var(--text-muted)]">
              39.136° N · 46.332° E
            </span>
          </span>
        </span>
        {ready && (
          <span className="inline-flex items-center rounded-full border border-[var(--border)]">
            {controls.map(({ icon: Icon, label, action }) => (
              <button
                type="button"
                key={label}
                onClick={action}
                aria-label={t(label)}
                title={t(label)}
                className="grid size-[var(--size-tap)] place-items-center rounded-full hover:bg-[var(--surface-strong)] hover:text-accent"
              >
                <Icon size={18} aria-hidden="true" />
              </button>
            ))}
          </span>
        )}
      </figcaption>
    </figure>
  );
}
