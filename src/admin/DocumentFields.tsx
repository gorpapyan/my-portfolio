import { useState } from 'react';
import { ArrowDown, ArrowUp, Copy, Plus, Trash2 } from 'lucide-react';
import { Button, IconButton } from '../components/shared/Button';
import { ConfirmDialog } from '../components/shared/ConfirmDialog';
import { Field } from '../components/shared/Field';
import type { AboutData } from '../data/cv.schema';
import type { DocumentGroupName as Group, DocumentSection } from './documentModel';

type DocumentText = (key: string) => string;
type Fields = Record<string, unknown>;
type FieldSpec = readonly [name: string, kind?: 'lines' | 'numericOrText' | 'metrics'];
const groupFields: Record<Group, readonly FieldSpec[]> = {
  experience: [['company'], ['role'], ['start'], ['end'], ['location'], ['summary'], ['bullets', 'lines'], ['tech', 'lines']],
  education: [['school'], ['degree'], ['start'], ['end'], ['details', 'lines']],
  languages: [['name'], ['level']],
  keyResults: [['summary'], ['year', 'numericOrText'], ['metrics', 'metrics']],
};
const requiredFields = {
  experience: { company: '', role: '', start: '', end: '', bullets: [], tech: [] },
  education: { school: '', degree: '' },
  languages: { name: '' },
  keyResults: { summary: '' },
};

function KeyField({ name, rename, text }: { name: string; rename: (next: string) => boolean; text: DocumentText }) {
  const [label, setLabel] = useState(name);
  const [error, setError] = useState(false);
  return <Field label={text('label')} value={label} error={error ? text('invalidLabel') : undefined}
    onChange={event => { setLabel(event.target.value); setError(false); }}
    onBlur={() => {
      if (label !== name) {
        const ok = rename(label);
        setError(!ok);
        if (!ok) setLabel(name);
      }
    }} onKeyDown={event => { if (event.key === 'Enter') event.currentTarget.blur(); }} />;
}

function NumericOrText({ name, value, onChange, text }: {
  name: string; value: number | string; onChange: (value: string | number) => void; text: DocumentText;
}) {
  const numeric = typeof value === 'number';
  return <div className="document-number">
    <Field label={name} type={numeric ? 'number' : 'text'} step={numeric ? 'any' : undefined} value={value}
      onChange={event => {
        const input = event.currentTarget;
        if (!numeric || input.value === '') onChange(input.value);
        else if (Number.isFinite(input.valueAsNumber)) onChange(input.valueAsNumber);
      }} />
    <select className="admin-select" aria-label={name + ' · ' + text('value')}
      value={numeric ? 'number' : 'text'}
      onChange={event => {
        const parsed = Number(value);
        onChange(event.currentTarget.value === 'number' ? (Number.isFinite(parsed) ? parsed : 0) : String(value));
      }}>
      <option value="text">{text('textual')}</option><option value="number">{text('numeric')}</option>
    </select>
  </div>;
}

function RecordFields({ values, onChange, metrics, text }: {
  values: Record<string, string | number>;
  onChange: (values: Record<string, string | number>) => void; metrics?: boolean; text: DocumentText;
}) {
  const [removing, setRemoving] = useState<string>();
  return <div className="document-record-fields">
    {Object.entries(values).map(([name, value]) => (
      <div key={name} className="document-record-fields-row">
        <KeyField name={name} text={text} rename={label => {
          if (!label.trim() || Object.keys(values).includes(label)) return false;
          onChange(Object.fromEntries(Object.entries(values).map(([key, entry]) => [key === name ? label : key, entry])));
          return true;
        }} />
        {metrics ? <NumericOrText name={text('value')} value={value} text={text}
          onChange={next => onChange({ ...values, [name]: next })} />
          : <Field label={text('value')} value={value} onChange={event => onChange({ ...values, [name]: event.target.value })} />}
        <IconButton aria-label={text('remove') + ' ' + name} onClick={() => setRemoving(name)}><Trash2 aria-hidden /></IconButton>
      </div>
    ))}
    <Button variant="secondary" onClick={() => {
      const prefix = metrics ? 'metric' : 'link';
      let index = 1;
      while (Object.keys(values).includes(prefix + index)) index++;
      onChange({ ...values, [prefix + index]: '' });
    }}><Plus aria-hidden />{text('add')}</Button>
    {removing !== undefined && <ConfirmDialog item={removing} actionLabel={text('remove')}
      consequence={text('removeDetail')} onCancel={() => setRemoving(undefined)} onConfirm={async () => undefined}
      onSuccess={() => {
        onChange(Object.fromEntries(Object.entries(values).filter(([name]) => name !== removing)));
        setRemoving(undefined);
      }} />}
  </div>;
}

function EntryFields({ spec, data, change, text }: {
  spec: readonly FieldSpec[]; data: Fields; change: (next: Fields) => void; text: DocumentText;
}) {
  return <div className="document-field-grid">
    {spec.map(([name, kind]) => {
      const value = data[name];
      const set = (next: unknown) => change({ ...data, [name]: next });
      if (kind === 'lines') return <Field key={name} as="textarea" rows={3}
        label={text(name)} hint={text('onePerLine')} value={(value as string[] | undefined)?.join('\n') ?? ''}
        onChange={event => set(event.target.value === '' ? [] : event.target.value.split('\n'))} />;
      if (kind === 'numericOrText') return <NumericOrText key={name} name={text(name)}
        value={typeof value === 'number' ? value : String(value ?? '')} onChange={set} text={text} />;
      if (kind === 'metrics') return <fieldset key={name} className="document-metrics"><legend>{text(name)}</legend>
        <RecordFields values={(value as Record<string, string | number> | undefined) ?? {}} onChange={set} metrics text={text} />
      </fieldset>;
      return <Field key={name} label={text(name)} value={String(value ?? '')} onChange={event => set(event.target.value)} />;
    })}
  </div>;
}

function DocumentGroup({ section, data, change, text }: {
  section: Group; data: AboutData; change: (data: AboutData) => void; text: DocumentText;
}) {
  const [removing, setRemoving] = useState<number>();
  const items: Fields[] = data[section];
  const set = (next: Fields[]) => change({ ...data, [section]: next });
  const label = (item: Fields, index: number) =>
    String(item.role || item.degree || item.name || item.summary || text(section) + ' ' + (index + 1));
  function move(index: number, offset: number) {
    const next = [...items];
    [next[index], next[index + offset]] = [next[index + offset], next[index]];
    set(next);
  }
  return <>
    {items.map((entry, index) => <fieldset key={index} className="document-entry">
      <legend>{label(entry, index)}</legend>
      <div className="document-entry-actions">
        <IconButton aria-label={text('up') + ' · ' + label(entry, index)} disabled={index === 0}
          onClick={() => move(index, -1)}><ArrowUp aria-hidden /></IconButton>
        <IconButton aria-label={text('down') + ' · ' + label(entry, index)} disabled={index === items.length - 1}
          onClick={() => move(index, 1)}><ArrowDown aria-hidden /></IconButton>
        <IconButton aria-label={text('duplicate') + ' · ' + label(entry, index)}
          onClick={() => set([...items.slice(0, index + 1), entry, ...items.slice(index + 1)])}><Copy aria-hidden /></IconButton>
        <IconButton aria-label={text('remove') + ' · ' + label(entry, index)}
          onClick={() => setRemoving(index)}><Trash2 aria-hidden /></IconButton>
      </div>
      <EntryFields spec={groupFields[section]} data={entry} text={text}
        change={next => set(items.map((item, position) => position === index ? next : item))} />
    </fieldset>)}
    <Button variant="secondary" id="document-add-entry" onClick={() => set([...items, requiredFields[section]])}>
      <Plus aria-hidden />{text('add')}
    </Button>
    {removing !== undefined && <ConfirmDialog item={label(items[removing], removing)} actionLabel={text('remove')}
      consequence={text('removeDetail')} onCancel={() => setRemoving(undefined)} onConfirm={async () => undefined}
      onSuccess={() => {
        document.getElementById('document-add-entry')?.focus();
        set(items.filter((_, index) => index !== removing));
        setRemoving(undefined);
      }} />}
  </>;
}

export function DocumentFields({ section, data, change, text }: {
  section: Exclude<DocumentSection, 'json'>; data: AboutData; change: (data: AboutData) => void; text: DocumentText;
}) {
  if (section === 'profile') return <>
    <EntryFields spec={[[ 'professionalJourney', 'lines'], ['philosophy', 'lines'], ['toolbox', 'lines']]}
      data={data.aboutMe} text={text} change={aboutMe => change({ ...data, aboutMe: aboutMe as AboutData['aboutMe'] })} />
    <EntryFields spec={[[ 'titleKey'], ['subtitleKey']]} data={data.header ?? {}} text={text}
      change={header => change({ ...data, header })} />
  </>;
  if (section === 'links') return <RecordFields values={data.links} text={text}
    onChange={links => change({ ...data, links: links as AboutData['links'] })} />;
  if (section === 'skills') return <EntryFields spec={[['core', 'lines'], ['platforms', 'lines'], ['tooling', 'lines'], ['soft', 'lines']]}
    data={data.skills} text={text} change={skills => change({ ...data, skills: skills as AboutData['skills'] })} />;
  return <DocumentGroup key={section} section={section} data={data} change={change} text={text} />;
}
