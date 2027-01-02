import { useState, type CSSProperties } from 'react';
import { FileText } from 'lucide-react';
import type { AboutData } from '../data/cv.schema';
import { mapAboutToCV } from '../content/cv.map';
import { renderCvMarkdown } from '../lib/utils/renderCvMarkdown';
import { documentChanges, type DocumentIssue } from './documentModel';

type Text = (key: string) => string;

export function DocumentIssues({ issues, text }: { issues: DocumentIssue[]; text: Text }) {
  return <ul className="document-issues">{issues.map(({ path, kind }, index) =>
    <li key={path + index}>{path && <code>{path}</code>} {text(kind)}</li>)}</ul>;
}

export function DocumentChanges({ before, after, text }: { before: AboutData; after: AboutData; text: Text }) {
  const changes = documentChanges(before, after);
  const display = (value: unknown) => value === undefined ? text('absent') : JSON.stringify(value);
  return changes.length ? <ul className="document-changes" tabIndex={0} aria-label={text('changes')}>{changes.map(change =>
    <li key={change.path}><code>{change.path}</code><dl>
      <div><dt>{text('before')}</dt><dd>{display(change.before)}</dd></div>
      <div><dt>{text('after')}</dt><dd>{display(change.after)}</dd></div>
    </dl></li>)}</ul> : <p>{text('noChanges')}</p>;
}

export function DocumentPreview({ draft, baseline, local, text }: {
  draft?: AboutData; baseline: AboutData; local: boolean; text: Text;
}) {
  const [version, setVersion] = useState('draft');
  const [zoom, setZoom] = useState('100');
  const current = version === 'draft' ? draft : baseline;
  const markdown = current && renderCvMarkdown(mapAboutToCV(undefined, current));
  const blocks = markdown?.trim().split(/\n\n+/) ?? [];
  return <aside id="document-preview" className="document-panel document-preview" aria-labelledby="document-preview-title">
    <div className="document-heading">
      <h2 id="document-preview-title"><FileText aria-hidden />{text('preview')}</h2>
      <select className="admin-select" aria-label={text('preview')} value={version}
        onChange={event => setVersion(event.target.value)}>
        <option value="draft">{text('draft')}</option>
        <option value="baseline">{text(local ? 'savedSource' : 'baseline')}</option>
      </select>
      <select className="admin-select" aria-label={text('zoom')} value={zoom}
        onChange={event => setZoom(event.target.value)}>
        <option value="85">85%</option><option value="100">100%</option><option value="125">125%</option>
      </select>
    </div>
    {markdown ? <>
      <div className="document-paper" lang="en" style={{ '--document-zoom': Number(zoom) / 100 } as CSSProperties}>
        {blocks.map((block, index) => {
          const lines = block.split('\n');
          const heading = /^(#{1,2}) (.+)$/.exec(lines[0]);
          const body = (heading ? lines.slice(1) : lines).join('\n');
          const visible = body.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/_([^_]+)_/g, '$1');
          return <div key={index}>
            {heading && <h3>{heading[2]}</h3>}
            {body && <p>{visible.split(/\*\*([^*]+)\*\*/).map((part, position) =>
              position % 2 ? <strong key={position}>{part}</strong> : part)}</p>}
          </div>;
        })}
      </div>
      <section className="document-publication">
        <h3>{text('publication')}</h3><p>{text('identity')}</p>
        {/\bTODO\b/i.test(markdown) && <p>{text('placeholders')}</p>}
      </section>
    </> : <p>{text('blockedPreview')}</p>}
  </aside>;
}
