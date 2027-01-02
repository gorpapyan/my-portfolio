import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useBlocker } from 'react-router-dom';
import { Plus, Edit, Trash2 } from 'lucide-react';
import { AsyncContent } from '../../components/shared/AsyncContent';
import { Button, IconButton } from '../../components/shared/Button';
import { ConfirmDialog } from '../../components/shared/ConfirmDialog';
import { Feedback, type Notice } from '../../components/shared/Feedback';
import { BlogEditConflict, useBlogAdmin } from '../../lib/services/useBlogAdmin';
import { useBlogAdminState } from '../../lib/services/useBlogAdminState';
import { BlogPostForm } from '../../components/admin/BlogPostForm';
import { blogPostSchema, type BlogPostFormData } from '../../lib/schemas/blogSchema';
import { isZodError } from '../../lib/utils/zodErrorHandler';
import { useAuth } from '../../context/AuthContext';
import type { BlogPost, BlogPostInsert } from '../../types/database.types';
import { readArticleSession, writeArticleSession, type ArticleDraft, type ArticleList } from './articleSession';
import { useLanguage } from '../../context/LanguageContext';
import { AdminDeletion } from './AdminDeletion';
import { useAdminDeletion } from './useAdminDeletion';
import { CollectionTools, NoMatches, Pagination } from './Collection';
import { matchesQuery, usePagination } from './collectionState';

export function BlogAdmin({ initialQuery = '' }: { initialQuery?: string }) {
  const { t, language } = useLanguage();
  const { user } = useAuth();
  const sessionPrefix = 'article-editor:' + user?.id + ':';
  const listKey = sessionPrefix + 'list:' + initialQuery;
  const [list] = useState(() => readArticleSession<ArticleList>(listKey));
  const [recovery, setRecovery] = useState<ArticleDraft>();
  const revision = useRef<string>();
  const { blogPosts, isLoading, error, refreshBlogPosts, createBlogPost, updateBlogPost, deleteBlogPost } = useBlogAdmin();
  const { showEditor, setShowEditor, editingPost, formData, errors, resetForm, setEditingPostData,
    handleFormChange, handleValidationError, isEditing } = useBlogAdminState();
  const [query, setQuery] = useState(list?.query ?? initialQuery);
  const [status, setStatus] = useState(list?.status ?? 'all');
  const [sort, setSort] = useState(list?.sort ?? 'updated');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);
  const saveAlert = useRef<HTMLDivElement>(null);
  const [closing, setClosing] = useState(false);
  const [publication, setPublication] = useState<{
    data: BlogPostFormData;
    finish: (saved: boolean) => void;
  }>();
  const [publicationConflict, setPublicationConflict] = useState(false);
  const deletion = useAdminDeletion();
  const snapshot = useRef<string>();
  const submitting = useRef(false);
  const returning = useRef(false);
  const value = JSON.stringify(formData);
  const dirty = showEditor && snapshot.current !== undefined && snapshot.current !== value;
  const blocker = useBlocker(({ currentLocation, nextLocation }) =>
    (dirty || isSubmitting) && nextLocation.pathname !== '/admin/login' && (currentLocation.pathname !== nextLocation.pathname || currentLocation.search !== nextLocation.search));

  useEffect(() => {
    if (!showEditor) {
      snapshot.current = undefined;
      if (returning.current) {
        returning.current = false;
        deletion.heading.current?.focus();
      }
    } else if (snapshot.current === undefined) snapshot.current = value;
  }, [showEditor, value, deletion.heading]);

  useEffect(() => {
    if (notice?.kind !== 'error') return;
    const alert = saveAlert.current;
    alert?.focus({ preventScroll: true });
    alert?.scrollIntoView({ block: 'center', behavior: 'instant' });
  }, [notice]);

  const filtered = blogPosts.filter(post => matchesQuery(query, post.title, post.slug, post.excerpt) &&
    (status === 'all' || post.published === (status === 'published'))).sort((a, b) => sort === 'title'
    ? a.title.localeCompare(b.title, language === 'am' ? 'hy' : language)
    : (b.updated_at || b.created_at).localeCompare(a.updated_at || a.created_at));
  const page = usePagination(filtered, list?.size, list?.page);
  const { requestedPage, size } = page;
  const draftKey = sessionPrefix + 'draft:' + (editingPost?.id ?? 'new');

  useEffect(() => {
    writeArticleSession(listKey, { query, status, sort, page: requestedPage, size });
  }, [listKey, query, requestedPage, size, sort, status]);

  function open(post?: BlogPost) {
    setNotice(null);
    revision.current = post?.updated_at;
    setRecovery(readArticleSession<ArticleDraft>(sessionPrefix + 'draft:' + (post?.id ?? 'new')));
    if (post) setEditingPostData(post);
    else setShowEditor(true);
  }

  function change(updates: Partial<BlogPostInsert>) {
    const values = { ...formData, ...updates };
    if (JSON.stringify(values) !== value) {
      if (recovery) setRecovery(undefined);
      writeArticleSession(draftKey, JSON.stringify(values) === snapshot.current ? undefined : {
        values, revision: revision.current,
      });
    }
    handleFormChange(updates);
  }

  function restore() {
    if (!recovery) return;
    revision.current = recovery.revision;
    handleFormChange(recovery.values);
    setRecovery(undefined);
  }
  function clear() {
    setQuery('');
    setStatus('all');
    setSort('updated');
    page.setPage(1);
  }

  function close() {
    setRecovery(undefined);
    returning.current = true;
    setNotice(null);
    setClosing(false);
    resetForm();
  }

  async function persist(data: BlogPostFormData) {
    try {
      if (editingPost) await updateBlogPost(editingPost.id, data, revision.current ?? editingPost.updated_at);
      else await createBlogPost(data);
    } catch (error) {
      if (error instanceof BlogEditConflict) void refreshBlogPosts();
      throw error;
    }
  }

  function saved() {
    writeArticleSession(draftKey);
    close();
    setNotice({ kind: 'success', message: t('portfolio.dashboard.articleSaved') });
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (submitting.current) return false;
    submitting.current = true;
    setNotice(null);
    try {
      const data = blogPostSchema.parse(formData);
      if (Boolean(data.published) !== Boolean(editingPost?.published)) {
        setPublicationConflict(false);
        return await new Promise<boolean>(finish => setPublication({ data, finish }));
      }
      setIsSubmitting(true);
      await persist(data);
      saved();
      return true;
    } catch (err) {
      if (isZodError(err)) handleValidationError(err);
      else setNotice({ kind: 'error', message: t(err instanceof BlogEditConflict ?
        'portfolio.dashboard.conflict' : 'portfolio.dashboard.saveError') });
      return false;
    } finally {
      setIsSubmitting(false);
      submitting.current = false;
    }
  }

  return <section className="control-section">
    <div className="admin-section-heading">
      <h2 ref={deletion.heading} tabIndex={-1}>{t('portfolio.dashboard.articles')}</h2>
      {!showEditor && <Button onClick={() => open()}>
        <Plus aria-hidden />{t('admin.blog.addNew')}
      </Button>}
    </div>
    <AdminDeletion deletion={deletion} consequence={t('controls.deletePost')} />
    <Feedback notice={notice} alertRef={saveAlert} />
    {(closing || blocker.state === 'blocked') && !isSubmitting && <ConfirmDialog item=""
      actionLabel={t('portfolio.dashboard.discard')} consequence={t('portfolio.dashboard.discardDetail')}
      onCancel={() => {
        setClosing(false);
        if (blocker.state === 'blocked') blocker.reset();
      }}
      onConfirm={async () => undefined} onSuccess={() => {
        writeArticleSession(draftKey);
        if (blocker.state === 'blocked') blocker.proceed();
        else close();
      }} />}
    {publication && <ConfirmDialog item={publication.data.title}
      actionLabel={t(publication.data.published ? 'portfolio.dashboard.publish' : 'portfolio.dashboard.unpublish')}
      consequence={t(publication.data.published ? 'portfolio.dashboard.publishDetail' : 'portfolio.dashboard.unpublishDetail')}
      busyMessage={t('controls.loading')}
      failureMessage={t(publicationConflict ? 'portfolio.dashboard.conflict' : 'portfolio.dashboard.saveError')}
      onCancel={() => { publication.finish(false); setPublication(undefined); }}
      onConfirm={async () => {
        try {
          await persist(publication.data);
        } catch (err) {
          setPublicationConflict(err instanceof BlogEditConflict);
          throw err;
        }
      }}
      onSuccess={() => { publication.finish(true); setPublication(undefined); saved(); }} />}
    {showEditor && recovery && <div>
      <p>{t('portfolio.dashboard.draftAvailable')}</p>
      <Button variant="secondary" onClick={restore}>{t('portfolio.document.restore')}</Button>
    </div>}
    {showEditor ? <BlogPostForm autosaveLocally={false} isEditing={isEditing} editingPostId={editingPost?.id} formData={formData}
      errors={errors} onSubmit={submit} onChange={change} isSubmitting={isSubmitting}
      onCancel={() => { if (dirty) setClosing(true); else close(); }} />
      : <AsyncContent isLoading={isLoading && !blogPosts.length} error={error} onRetry={() => void refreshBlogPosts()}>
        <CollectionTools query={query} change={q => { setQuery(q); page.setPage(1); }} count={filtered.length}>
          <select className="admin-select" aria-label={t('admin.featureFlags.table.status')} value={status}
            onChange={event => { setStatus(event.currentTarget.value); page.setPage(1); }}>
            <option value="all">{t('portfolio.dashboard.all')}</option>
            <option value="published">{t('admin.blog.status.published')}</option>
            <option value="draft">{t('admin.blog.status.draft')}</option>
          </select>
          <select className="admin-select" aria-label={t('portfolio.dashboard.sort')} value={sort}
            onChange={event => { setSort(event.currentTarget.value); page.setPage(1); }}>
            <option value="updated">{t('portfolio.dashboard.newest')}</option>
            <option value="title">{t('portfolio.dashboard.alphabetical')}</option>
          </select>
        </CollectionTools>
        {page.rows.length > 0 ? <ul className="admin-records">{page.rows.map(post => (
          <li key={post.id} className="admin-record">
            <div>
              <h3>{post.title}</h3><p>{post.excerpt}</p><code>/{post.slug}</code>
            </div>
            <span className="admin-record-status" data-positive={post.published}>
              {t(post.published ? 'admin.blog.status.published' : 'admin.blog.status.draft')}
            </span>
            <div className="admin-row-actions">
              <IconButton aria-label={t('controls.edit') + ' ' + post.title}
                onClick={() => open(post)}><Edit aria-hidden /></IconButton>
              <IconButton aria-label={t('controls.delete') + ' ' + post.title}
                onClick={() => deletion.ask(post.title, () => deleteBlogPost(post.id))}><Trash2 aria-hidden /></IconButton>
            </div>
          </li>
        ))}</ul> : <NoMatches clear={query || status !== 'all' ? clear : undefined} />}
        <Pagination {...page} />
      </AsyncContent>}
  </section>;
}
