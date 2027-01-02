import { AsyncContent } from '../../components/shared/AsyncContent';
import { ConfirmDialog } from '../../components/shared/ConfirmDialog';
import { Button, IconButton } from '../../components/shared/Button';
import { Feedback, type Notice } from '../../components/shared/Feedback';
import { Field, SearchField } from '../../components/shared/Field';
import { useLayoutEffect, useRef, useState, type FormEvent } from 'react';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import { useFeatureFlagService } from '../../lib/services/useFeatureFlagService';
import type { FeatureFlagInsert, FeatureFlag } from '../../types/database.types';
import { useLanguage } from '../../context/LanguageContext';
import { NoMatches, Pagination } from './Collection';
import { matchesQuery, usePagination } from './collectionState';
import { AdminDeletion } from './AdminDeletion';
import { useAdminDeletion } from './useAdminDeletion';

const types = [
  ['section', 'admin.featureFlags.filter.sections'],
  ['blog_post', 'admin.featureFlags.filter.blogPosts'],
  ['project', 'admin.featureFlags.filter.projects'],
] as const;

function FlagDialog({ flag, close, save }: {
  flag: FeatureFlag | null; close: () => void; save: (data: FeatureFlagInsert) => Promise<unknown>;
}) {
  const { t } = useLanguage();
  const dialog = useRef<HTMLDialogElement>(null);
  const pending = useRef(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  useLayoutEffect(() => {
    const node = dialog.current!;
    node.showModal();
    return () => node.close();
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current) return;
    const data = new FormData(event.currentTarget);
    const contentType = types.find(([key]) => key === data.get('content_type'))?.[0];
    const flagKey = String(data.get('flag_key') ?? '').trim();
    if (!contentType || !flagKey) {
      setFailed(true);
      return;
    }
    pending.current = true;
    setBusy(true);
    setFailed(false);
    try {
      await save({
        flag_key: flagKey, content_type: contentType, content_id: String(data.get('content_id') ?? '').trim() || null,
        description: String(data.get('description') ?? '').trim(), enabled: data.has('enabled'),
      });
      close();
    } catch {
      setFailed(true);
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  return <dialog className="confirm-dialog admin-flag-dialog" ref={dialog} aria-labelledby="flag-editor-title"
    onCancel={event => { event.preventDefault(); if (!pending.current) close(); }}>
    <h2 id="flag-editor-title">{t(flag ? 'controls.edit' : 'admin.featureFlags.button.addFlag')}</h2>
    <form className="control-form" onSubmit={submit}>
      <fieldset disabled={busy} className="control-form">
        <Field label={t('admin.featureFlags.form.flagKey')} name="flag_key" required defaultValue={flag?.flag_key} />
        <label>{t('admin.featureFlags.form.contentType')}
          <select name="content_type" className="admin-select" defaultValue={flag?.content_type ?? 'section'}>
            {types.map(([key, label]) => <option key={key} value={key}>{t(label)}</option>)}
          </select>
        </label>
        <Field label={t('admin.featureFlags.form.contentId')} name="content_id" defaultValue={flag?.content_id ?? ''} />
        <Field label={t('admin.featureFlags.form.description')} name="description" as="textarea" rows={3}
          required defaultValue={flag?.description} />
        <label className="admin-flag-checkbox"><input type="checkbox" name="enabled" defaultChecked={flag?.enabled ?? true} />
          {t('admin.featureFlags.form.enabled')}</label>
      </fieldset>
      <Feedback notice={failed ? { kind: 'error', message: t('portfolio.dashboard.saveError') } : null} />
      <div className="confirm-actions">
        <Button variant="secondary" disabled={busy} onClick={close}>{t('controls.cancel')}</Button>
        <Button type="submit" busy={busy}>{t('save')}</Button>
      </div>
    </form>
  </dialog>;
}

export function FeatureFlagAdmin() {
  const { t } = useLanguage();
  const { featureFlags, isLoading, error, createFeatureFlag, updateFeatureFlag, deleteFeatureFlag,
    refreshFeatureFlags } = useFeatureFlagService();
  const [editor, setEditor] = useState<FeatureFlag | null>();
  const [query, setQuery] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [notice, setNotice] = useState<Notice | null>(null);
  const [visibility, setVisibility] = useState<FeatureFlag>();
  const deletion = useAdminDeletion();
  const filtered = featureFlags.filter(flag => matchesQuery(query, flag.flag_key, flag.description)
    && (filterType === 'all' || flag.content_type === filterType));
  const page = usePagination(filtered);
  return <section className="control-section">
    <div className="admin-section-heading">
      <h2 ref={deletion.heading} tabIndex={-1}>{t('admin.featureFlags.title')}</h2>
      <Button onClick={() => setEditor(null)}><Plus aria-hidden />{t('admin.featureFlags.button.addFlag')}</Button>
    </div>
    <AdminDeletion deletion={deletion} consequence={t('controls.deleteFlag')} />
    <Feedback notice={notice} />
    {visibility && <ConfirmDialog item={visibility.flag_key} actionLabel={t('portfolio.dashboard.applyFlag')}
      consequence={t('portfolio.dashboard.flagImpact')} busyMessage={t('controls.loading')}
      failureMessage={t('controls.updateError')}
      onCancel={() => setVisibility(undefined)} onConfirm={async () => {
        const saved = await updateFeatureFlag(visibility.id, { enabled: !visibility.enabled });
        setNotice({ kind: 'success', message: saved.flag_key + ' · ' +
          t(saved.enabled ? 'admin.featureFlags.status.enabled' : 'admin.featureFlags.status.disabled') });
      }} onSuccess={() => setVisibility(undefined)} />}
    {editor !== undefined && <FlagDialog flag={editor} close={() => setEditor(undefined)}
      save={data => editor ? updateFeatureFlag(editor.id, data) : createFeatureFlag(data)} />}
    <AsyncContent isLoading={isLoading && !featureFlags.length} error={error} onRetry={refreshFeatureFlags}>
      <div className="admin-collection-tools">
        <SearchField label={t('admin.featureFlags.search.placeholder')} value={query}
          onChange={value => { setQuery(value); page.setPage(1); }} count={filtered.length} />
        <select aria-label={t('controls.filter')} value={filterType}
          onChange={event => { setFilterType(event.currentTarget.value); page.setPage(1); }} className="admin-select">
          <option value="all">{t('admin.featureFlags.filter.all')}</option>
          {types.map(([key, label]) => <option key={key} value={key}>{t(label)}</option>)}
        </select>
      </div>
      {page.rows.length ? <ul className="admin-records">
        {page.rows.map(flag => <li key={flag.id} className="admin-record">
          <div><h3>{flag.flag_key}</h3><p>{flag.description}</p><code>{flag.content_type}</code></div>
          <Button variant="quiet" compact role="switch" aria-checked={flag.enabled}
            aria-label={flag.flag_key} onClick={() => { setNotice(null); setVisibility(flag); }}
            className="control-switch">
            <span aria-hidden className="switch-track" />
            {t(flag.enabled ? 'admin.featureFlags.status.enabled' : 'admin.featureFlags.status.disabled')}
          </Button>
          <div className="admin-row-actions">
            <IconButton aria-label={t('controls.edit') + ' ' + flag.flag_key}
              onClick={() => setEditor(flag)}><Edit2 aria-hidden /></IconButton>
            <IconButton aria-label={t('controls.delete') + ' ' + flag.flag_key}
              onClick={() => deletion.ask(flag.flag_key, () => deleteFeatureFlag(flag.id))}><Trash2 aria-hidden /></IconButton>
          </div>
        </li>)}
      </ul> : <NoMatches clear={query || filterType !== 'all' ? () => {
        setQuery(''); setFilterType('all'); page.setPage(1);
      } : undefined} />}
      <Pagination {...page} />
    </AsyncContent>
  </section>;
}
