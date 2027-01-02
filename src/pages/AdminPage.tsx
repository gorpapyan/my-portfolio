import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { ArrowLeft, Code2, Download, Eye, FileUp, Lock } from 'lucide-react';
import { Link, useBlocker } from 'react-router-dom';
import aboutData from '../content/about.data.json';
import { AboutDataSchema, type AboutData } from '../data/cv.schema';
import { copyAboutData, DocumentOperationError, exportAboutData, localDocumentTools, readAboutData,
  readDocumentFile, rebuildCv, saveAboutData } from '../admin/persist';
import { documentChanges, documentSections, documentText, validateDocument,
  type DocumentIssue, type DocumentSection } from '../admin/documentModel';
import { DocumentFields } from '../admin/DocumentFields';
import { DocumentChanges, DocumentIssues, DocumentPreview } from '../admin/DocumentReview';
import { AdminAccessFrame } from '../components/auth/AdminAccessFrame';
import { Brand } from '../components/PublicNavigation';
import { Button } from '../components/shared/Button';
import { ConfirmDialog } from '../components/shared/ConfirmDialog';
import { Feedback, type Notice } from '../components/shared/Feedback';
import { Field } from '../components/shared/Field';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import '../styles/admin-dashboard.css';
import '../styles/document-editor.css';

let bundled = AboutDataSchema.parse(aboutData);

if (import.meta.hot) {
  import.meta.hot.accept('../content/about.data.json', next => {
    if (next) bundled = AboutDataSchema.parse(next.default);
  });
}
const storagePrefix = 'about-document-draft:';
type Operation = 'source' | 'save' | 'rebuild' | 'copy' | 'export' | 'import';

function readRecovery(key: string) {
  try { return sessionStorage.getItem(key); } catch { return null; }
}
function writeRecovery(key: string, raw: string | null) {
  try {
    if (raw === null) sessionStorage.removeItem(key);
    else sessionStorage.setItem(key, raw);
  } catch { /* The current working copy remains available in memory. */ }
}

function Editor({ editorId }: { editorId: string }) {
  const { t, language } = useLanguage();
  const text = (key: string) => t('portfolio.document.' + key);
  const storageKey = storagePrefix + editorId;
  const [recovery, setRecovery] = useState(() => readRecovery(storageKey));
  const [raw, setRaw] = useState(() => documentText(bundled));
  const [structured, setStructured] = useState(bundled);
  const [safeFields, setSafeFields] = useState(true);
  const [source, setSource] = useState<AboutData>();
  const [exported, setExported] = useState<AboutData>();
  const [section, setSection] = useState<DocumentSection>('profile');
  const [showPreview, setShowPreview] = useState(false);
  const [review, setReview] = useState<'changes' | 'reset'>();
  const [candidate, setCandidate] = useState<AboutData>();
  const [importIssues, setImportIssues] = useState<DocumentIssue[]>([]);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [failure, setFailure] = useState<Operation>();
  const [pending, setPending] = useState<Operation>();
  const active = useRef<Operation>();
  const edited = useRef(false);
  const file = useRef<HTMLInputElement>(null);
  const importButton = useRef<HTMLButtonElement>(null);
  const validation = useMemo(() => validateDocument(raw), [raw]);
  const baseline = source ?? bundled;
  const changed = validation.ok ? documentChanges(baseline, validation.data).length > 0 : true;
  const dirty = validation.ok ? documentChanges(exported ?? baseline, validation.data).length > 0 : true;
  const blocker = useBlocker(({ currentLocation, nextLocation }) =>
    (localDocumentTools ? changed : dirty) && currentLocation.pathname !== nextLocation.pathname);

  useEffect(() => {
    document.documentElement.lang = language === 'am' ? 'hy' : language;
    document.title = t('portfolio.document.title') + ' | ' + t('portfolio.name');
  }, [language, t]);

  useEffect(() => {
    if (!localDocumentTools) return;
    // Availability and source version are read from the same local helper that handles saves.
    let current = true;
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 3000);
    active.current = 'source';
    setPending('source');
    void readAboutData(controller.signal).then(data => {
      if (!current) return;
      setSource(data);
      if (!edited.current) {
        setStructured(data);
        setRaw(documentText(data));
      }
    }).catch(() => {
      if (current) setFailure('source');
    }).finally(() => {
      window.clearTimeout(timer);
      if (current) {
        active.current = undefined;
        setPending(undefined);
      }
    });
    return () => { current = false; window.clearTimeout(timer); controller.abort(); };
  }, []);

  function applyRaw(next: string, data?: AboutData) {
    edited.current = true;
    setRaw(next);
    setImportIssues([]);
    setNotice(null);
    setFailure(undefined);
    setRecovery(null);
    writeRecovery(storageKey, next === documentText(baseline) ? null : next);
    setSafeFields(Boolean(data));
    if (data) setStructured(data);
  }

  function updateRaw(next: string) {
    const check = validateDocument(next);
    applyRaw(next, check.ok ? check.data : undefined);
  }

  function editFields(data: AboutData) {
    applyRaw(documentText(data), data);
  }

  async function run(operation: Operation, selected?: File) {
    if (active.current) return;
    if (operation !== 'import' && operation !== 'source' && !validation.ok) return;
    active.current = operation;
    setPending(operation);
    setNotice(null);
    setFailure(undefined);
    setImportIssues([]);
    try {
      if (operation === 'import') {
        if (!selected) return;
        const check = validateDocument(await readDocumentFile(selected));
        if (check.ok) setCandidate(check.data);
        else {
          setImportIssues(check.issues);
          setNotice({ kind: 'error', message: text('importInvalid') });
          setFailure('import');
        }
      } else if (operation === 'source') {
        const data = await readAboutData(AbortSignal.timeout(3000));
        setSource(data);
        if (!edited.current) {
          setStructured(data);
          setRaw(documentText(data));
        }
      } else if (validation.ok) {
        const data = validation.data;
        if (operation === 'export') {
          exportAboutData(data);
          setExported(data);
          setNotice({ kind: 'success', message: text('exported') });
        } else if (operation === 'copy') {
          await copyAboutData(data);
          setNotice({ kind: 'success', message: text('copied') });
        } else if (operation === 'save' && source) {
          await saveAboutData(data, source);
          setSource(data);
          if (readRecovery(storageKey) === raw) writeRecovery(storageKey, null);
          setNotice({ kind: 'success', message: text('saved') });
        } else if (operation === 'rebuild' && source && !changed) {
          await rebuildCv(source);
          setNotice({ kind: 'success', message: text('built') });
        }
      }
    } catch (error) {
      const code = error instanceof DocumentOperationError ? error.status : undefined;
      const message = operation === 'source' ? 'helper'
        : operation === 'import' ? (code === 413 ? 'tooLarge' : 'importError')
        : code === 409 ? 'conflict' : 'operationError';
      setNotice({ kind: 'error', message: text(message) });
      setFailure(code === 409 ? 'source' : operation);
    } finally {
      setPending(undefined);
      active.current = undefined;
    }
  }

  const retry = failure && failure !== 'import' && (failure === 'source' || validation.ok)
    ? <Button variant="secondary" onClick={() => void run(failure)}>
      {failure === 'source' && source ? text('reload') : t('controls.retry')}
    </Button> : null;

  function selectSection(next: DocumentSection) {
    setSection(next);
    setShowPreview(false);
  }

  return <div className="document-editor control-section">
    <header className="document-editor-header">
      <Brand />
      <Link to="/admin/dashboard" className="btn btn-quiet"><ArrowLeft aria-hidden />{text('back')}</Link>
    </header>
    <main className="document-editor-main">
      <div className="document-heading document-title">
        <div><h1>{text('title')}</h1><p>{text(localDocumentTools ? 'development' : 'production')}</p></div>
        <div className="document-actions">
          <input ref={file} type="file" id="document-import" hidden accept="application/json,.json"
            onChange={event => {
              const selected = event.currentTarget.files?.[0];
              event.currentTarget.value = '';
              if (selected) void run('import', selected);
            }} />
          <Button ref={importButton} variant="secondary" aria-disabled={Boolean(pending)}
            onClick={() => { if (!active.current) file.current?.click(); }}>
            <FileUp aria-hidden />{text('import')}
          </Button>
          <Button variant="secondary" disabled={!validation.ok || Boolean(pending)} onClick={() => void run('copy')}>{text('copy')}</Button>
        </div>
      </div>
      <div className="document-feedback">
        <Feedback notice={pending ? { kind: 'loading', message: pending === 'import' ? text('importing') : t('controls.loading') }
          : notice ?? (failure === 'source' && !source ? { kind: 'error', message: text('helper') } : null)} />
        {retry}
        {failure === 'import' && <>
          <DocumentIssues issues={importIssues} text={text} />
          <Button variant="secondary" onClick={() => file.current?.click()}>{text('retryImport')}</Button>
        </>}
        {recovery !== null && <div className="document-recovery">
          <p>{text('restored')}</p>
          <Button variant="secondary" onClick={() => {
            updateRaw(recovery);
            selectSection('json');
          }}>{text('restore')}</Button>
        </div>}
      </div>
      <div className="document-compact-actions">
        <label>{text('sections')} <select className="admin-select" value={section}
          onChange={event => selectSection(event.currentTarget.value as DocumentSection)}>
          {documentSections.map(id => <option key={id} value={id} disabled={id !== 'json' && !safeFields}>{text(id)}</option>)}
        </select></label>
        <Button variant="secondary" aria-pressed={showPreview} onClick={() => setShowPreview(value => !value)}>
          <Eye aria-hidden />{text(showPreview ? 'edit' : 'preview')}
        </Button>
      </div>
      <div className="document-layout" data-preview={showPreview}>
        <nav className="document-nav" aria-label={text('sections')}>
          {documentSections.map(id => <Button key={id} variant="quiet" aria-current={id === section ? 'true' : undefined}
            disabled={id !== 'json' && !safeFields} onClick={() => selectSection(id)}>
            {id === 'json' && <Code2 aria-hidden />}{text(id)}
          </Button>)}
        </nav>
        <section className="document-panel document-fields" aria-labelledby="document-section-title">
          <h2 id="document-section-title">{text(section)}</h2>
          {!validation.ok && <div className="document-validation">
            <p>{text('invalid')}</p><DocumentIssues issues={validation.issues} text={text} />
          </div>}
          {section === 'json' ? <Field as="textarea" id="about-json" label={text('source')} rows={20}
            value={raw} spellCheck={false} aria-invalid={!validation.ok} onChange={event => updateRaw(event.target.value)} />
            : <DocumentFields section={section} data={structured} change={editFields} text={text} />}
        </section>
        <DocumentPreview draft={validation.ok ? validation.data : undefined} baseline={baseline} local={Boolean(source)} text={text} />
      </div>
      <footer className="document-footer">
        <p role="status">{text(!validation.ok ? 'invalid' : (localDocumentTools ? changed : dirty)
          ? (localDocumentTools ? 'sourceDirty' : 'dirty') : 'valid')}</p>
        <div className="document-actions">
          <Button variant="quiet" disabled={!validation.ok || !changed} onClick={() => setReview('changes')}>{text('changes')}</Button>
          <Button variant="quiet" disabled={raw === documentText(baseline)} onClick={() => setReview('reset')}>{text('reset')}</Button>
          <Button disabled={!validation.ok || Boolean(pending)} onClick={() => void run('export')}><Download aria-hidden />{text('export')}</Button>
          {localDocumentTools && <>
            <Button variant="secondary" busy={pending === 'save'} disabled={!validation.ok || !source || !changed || Boolean(pending)}
              onClick={() => void run('save')}>{text('save')}</Button>
            <Button variant="secondary" busy={pending === 'rebuild'} disabled={!source || changed || Boolean(pending)}
              aria-describedby={changed ? 'document-build-requires-save' : undefined} onClick={() => void run('rebuild')}>{text('rebuild')}</Button>
          </>}
        </div>
        {localDocumentTools && changed && <p id="document-build-requires-save">{text('buildNeedsSave')}</p>}
      </footer>

      {candidate && <ConfirmDialog item="" actionLabel={text('replace')} actionVariant="primary"
        consequence={text('importDetail')} onConfirm={async () => undefined} onCancel={() => {
          setCandidate(undefined);
          importButton.current?.focus({ preventScroll: true });
        }}
        onSuccess={() => {
          editFields(candidate);
          setNotice({ kind: 'success', message: text('imported') });
          setCandidate(undefined);
          importButton.current?.focus({ preventScroll: true });
        }}>
        <h3>{text('importReview')}</h3>
        {validation.ok
          ? <DocumentChanges before={validation.data} after={candidate} text={text} />
          : <><p>{text('invalidWorking')}</p><DocumentChanges before={baseline} after={candidate} text={text} /></>}
      </ConfirmDialog>}
      {review === 'changes' && validation.ok && <ConfirmDialog item="" actionLabel={text('changes')}
        actionVariant="primary" consequence={text('source')} onConfirm={async () => undefined}
        onCancel={() => setReview(undefined)} onSuccess={() => setReview(undefined)}>
        <DocumentChanges before={baseline} after={validation.data} text={text} />
      </ConfirmDialog>}
      {review === 'reset' && <ConfirmDialog item="" actionLabel={text('reset')} consequence={text('resetDetail')}
        onConfirm={async () => undefined} onCancel={() => setReview(undefined)}
        onSuccess={() => { editFields(baseline); setReview(undefined); }} />}
      {blocker.state === 'blocked' && <ConfirmDialog item="" actionLabel={text('leave')} consequence={text('leaveDetail')}
        onConfirm={async () => undefined} onCancel={blocker.reset} onSuccess={blocker.proceed} />}
    </main>
  </div>;
}

export function AdminPage() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const text = (key: string) => t('portfolio.document.' + key);
  const [key, setKey] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [rejected, setRejected] = useState(false);
  const input = useRef<HTMLFormElement>(null);
  const configured = import.meta.env.VITE_ADMIN_KEY;
  function unlock(event: FormEvent) {
    event.preventDefault();
    if (!configured || key !== configured) {
      setRejected(true);
      input.current?.querySelector('input')?.focus();
      return;
    }
    setKey('');
    setUnlocked(true);
  }

  return unlocked && user ? <Editor key={user.id} editorId={user.id} /> : (
    <AdminAccessFrame title={text('title')}>
      <h1 id="admin-access-title">{text('access')}</h1>
      <form className="admin-sign-in" ref={input} onSubmit={unlock}>
        <Field id="admin-key" type="password" autoComplete="off" label={text('key')} value={key}
          disabled={!configured} error={rejected ? text('keyInvalid') : undefined}
          onChange={event => { setKey(event.target.value); setRejected(false); }} />
        <Feedback notice={!configured ? { kind: 'warning', message: text('keyUnavailable') } : null} />
        <Button type="submit" disabled={!configured}><Lock aria-hidden />{text('enter')}</Button>
        <Link className="btn btn-quiet" to="/admin/dashboard"><ArrowLeft aria-hidden />{text('back')}</Link>
      </form>
    </AdminAccessFrame>
  );
}
