import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, FileText, X } from 'lucide-react';
import { studies, type Study } from '../content/studies';
import { useLanguage } from '../context/LanguageContext';
import { CaseLabel, StudyEvidence, StudyGraphic } from './StudyEvidence';

// Scope restoration to the originating Work entry. A fresh visit starts at the top.
let origin: { key: string; id: string; y: number; width: number } | undefined;

function EvidenceDialog({ study, close }: { study: Study; close: () => void }) {
  const { t } = useLanguage();
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const node = dialog.current!;
    node.showModal();
    return () => node.close();
  }, []);

  return (
    <dialog ref={dialog} className={`case-dialog case-${study.id}`} aria-labelledby="proof-heading"
      onCancel={close} onClick={event => { if (event.target === event.currentTarget) close(); }}>
      <div>
        <div className="proof-heading">
          <h2 id="proof-heading">{t(`portfolio.${study.id}.title`)}</h2>
          <button type="button" onClick={close} aria-label={t('close')}><X aria-hidden /></button>
        </div>
        <p>{t(`portfolio.${study.id}.evidence`)}</p>
        <StudyEvidence study={study} />
      </div>
    </dialog>
  );
}

export function Studies() {
  const { t } = useLanguage();
  const { key, state } = useLocation();
  const [selected, setSelected] = useState<Study>();
  const trigger = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const saved = origin;
    if (!saved || (saved.key !== key && saved.key !== state?.workKey)) return;
    const frame = requestAnimationFrame(() => {
      const link = document.getElementById('open-' + saved.id);
      if (!link) return;
      link.focus({ preventScroll: true });
      window.scrollTo(0, saved.y);
      const rect = link.getBoundingClientRect();
      if (saved.width !== innerWidth || rect.bottom < 0 || rect.top > innerHeight) {
        link.scrollIntoView({ block: 'center' });
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [key, state]);

  return (
    <div className="studies">
      {studies.map(study => {
        const { id, stack } = study;
        return (
          <article className={`study study-${id} case-${id}`} key={id}>
            <div className="study-intro">
              <CaseLabel study={study} />
              <h2 id={`title-${id}`}>{t(`portfolio.${id}.title`)}</h2>
              <p>{t(`portfolio.${id}.risk`)}</p>
            </div>
            <StudyGraphic study={study} />
            <div className="study-details">
              {id !== 'checkout' && <p>{t(`portfolio.${id}.outcome`)}</p>}
              <p className="study-ownership">
                <strong>{t('portfolio.myContribution')}:</strong>{' '}{t(`portfolio.${id}.ownership`)}
              </p>
              <p className="case-stack">{stack}</p>
              <div className="actions">
                <Link className={id === 'checkout' ? 'action primary' : 'text-link'} id={`open-${id}`}
                  aria-labelledby={`open-${id} title-${id}`} to={`/work/${id}`} state={{ workKey: key }}
                  onClick={() => { origin = { key, id, y: scrollY, width: innerWidth }; }}>
                  {t('portfolio.read')}<ArrowRight size={17} aria-hidden />
                </Link>
                <button type="button" id={`inspect-${id}`} className="text-link" aria-haspopup="dialog"
                  aria-labelledby={`inspect-${id} title-${id}`}
                  onClick={event => { trigger.current = event.currentTarget; setSelected(study); }}>
                  <FileText size={16} aria-hidden />{t(id === 'events' ? 'portfolio.criteria' : 'portfolio.inspect')}
                </button>
              </div>
            </div>
          </article>
        );
      })}
      {selected && <EvidenceDialog study={selected} close={() => {
        setSelected(undefined);
        requestAnimationFrame(() => trigger.current?.focus({ preventScroll: true }));
      }} />}
    </div>
  );
}
