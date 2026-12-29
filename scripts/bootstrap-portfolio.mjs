// Run from the repo root: node scripts/bootstrap-portfolio.mjs <output.sql>
// Review the result and run once, as postgres, in an EMPTY Supabase project.
// No API keys, network access, user accounts or messages are needed.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import ts from 'typescript';

const read = path => readFileSync(path, 'utf8').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
const migrations = 'supabase/migrations';
const files = readdirSync(migrations).sort();
const sql = ['begin;', 'set local search_path = public, pg_catalog;', 'set local standard_conforming_strings = on;'];

// Read literal data without executing the legacy scripts' database clients.
function literal(node) {
  if (ts.isStringLiteralLike(node)) return node.text;
  if (ts.isNumericLiteral(node)) return Number(node.text);
  if (node.kind === ts.SyntaxKind.TrueKeyword) return true;
  if (node.kind === ts.SyntaxKind.FalseKeyword) return false;
  if (ts.isArrayLiteralExpression(node)) return node.elements.map(literal);
  if (ts.isObjectLiteralExpression(node)) return Object.fromEntries(
    node.properties.map(p => [p.name.text, literal(p.initializer)])
  );
  throw new Error('Expected a literal in the repository seed data');
}

function data(file, name) {
  const source = ts.createSourceFile(file, read(file), ts.ScriptTarget.Latest);
  const declaration = source.statements.filter(ts.isVariableStatement)
    .flatMap(s => [...s.declarationList.declarations]).find(d => d.name.text === name);
  if (!declaration) throw new Error('Missing ' + name + ' in ' + file);
  return literal(declaration.initializer);
}

function value(v) {
  if (v == null) return 'null';
  if (typeof v !== 'string') return String(v);
  return "'" + v.replaceAll("'", "''") + "'";
}

function insert(table, columns, rows, conflict = '') {
  const body = rows.map(row => '(' + row.map(value).join(',') + ')').join(',\n');
  sql.push('insert into public.' + table + ' (' + columns + ') values\n' + body + conflict + ';');
}

// Only reuse the original table and index declarations. Historical policies
// allow any authenticated user to edit content or read private messages.
const tables = [];
for (const file of files.filter(f => /^(20241014|20241016|20251020|20251021|20251022130000|20260118090000|20260301).*\.sql$/.test(f))) {
  const source = read(migrations + '/' + file);
  for (const match of source.matchAll(/^create (table|index) if not exists (?:public\.)?(\w+)[^;]*;/gim)) {
    const [, kind, name] = match;
    if (kind.toLowerCase() === 'table') tables.push(name);
    // The later migrations add skills.category and remove the single-column
    // slug constraint so technologies can be represented in three languages.
    if (name === 'idx_skills_category') sql.push("alter table skills add column category text not null default 'General';");
    let statement = match[0].replace(/if not exists /i, '');
    if (name === 'technologies') statement = statement.replace('slug TEXT NOT NULL UNIQUE', 'slug TEXT NOT NULL');
    sql.push(statement);
  }
}
if (tables.length !== 26) throw new Error('Review the schema before bootstrapping: ' + tables.join(', '));

sql.push(`
create function public.set_updated_at() returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end $$;
revoke execute on function public.set_updated_at() from public, anon, authenticated;
create function public.sync_translation_key() returns trigger language plpgsql set search_path = '' as $$
begin
  insert into public.translation_keys (key, category) values (new.key, new.category)
    on conflict (key) do nothing;
  return new;
end $$;
revoke execute on function public.sync_translation_key() from public, anon, authenticated;
create trigger sync_translation_keys before insert or update of key, category on translations
  for each row execute function public.sync_translation_key();
alter table translations add foreign key (key) references translation_keys(key) on update cascade on delete restrict;
alter table contact_submissions add constraint contact_fields check (
  char_length(trim(from_name)) between 1 and 100 and char_length(from_email) <= 255
  and from_email like '%_@_%._%' and char_length(message) between 10 and 2000
);
grant usage on schema public to anon, authenticated;`);

// This claim can only be assigned by the project administrator via Auth,
// never by changing user metadata or registering an email address.
const admin = "((select auth.jwt()) -> 'app_metadata' ->> 'portfolio_admin') = 'true'";
for (const table of tables) {
  sql.push(`alter table ${table} enable row level security;
revoke all on ${table} from public, anon, authenticated;
grant select, insert, update, delete on ${table} to authenticated;
create policy portfolio_admin on ${table} for all to authenticated using (${admin}) with check (${admin});`);
  if (table === 'contact_submissions') {
    sql.push(`grant insert (from_name, from_email, message, status) on contact_submissions to anon;
create policy send_message on contact_submissions for insert to anon, authenticated
  with check (status = 'new');`);
    continue;
  }
  let visible = 'true';
  if (table === 'blog_posts') visible = 'published is true';
  if (table === 'blog_post_translations') visible = 'exists (select 1 from blog_posts where id = blog_post_id and published is true)';
  sql.push(`grant select on ${table} to anon;
create policy read_published on ${table} for select to anon, authenticated using (${visible});
create trigger set_updated_at before update on ${table} for each row execute function public.set_updated_at();`);
}
sql.push(`
insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types) values
  ('images','images',true,5242880,array['image/png','image/jpeg','image/webp','image/gif']),
  ('documents','documents',true,5242880,array['application/pdf']);
create policy portfolio_media_admin on storage.objects for all to authenticated
  using (bucket_id in ('images','documents') and ${admin})
  with check (bucket_id in ('images','documents') and ${admin});
insert into site_assets (key,url) values ('about_portrait','/my-portfolio/portrait.jpg');`);

// Keep the import atomic. Do not replay old schema changes or sample data.
for (const path of ['supabase/seed_profile.sql', 'supabase/seed_about_translations_full.sql',
  ...files.filter(f => /^2026011[56]_.*\.sql$/.test(f)).map(f => migrations + '/' + f)]) {
  const source = read(path).replace(/^(begin|commit);/gim, '');
  sql.push(source);
}
const strings = [];
for (const lang of ['en', 'ru', 'am']) {
  for (const [key, text] of Object.entries(data('src/translations/' + lang + '.ts', lang))) {
    strings.push([key, lang, text, key.split('.')[0]]);
  }
}
insert('translations', 'key,language,value,category', strings,
  ' on conflict (key,language) do update set value = excluded.value, category = excluded.category');

// Some English login, dashboard and error labels only exist in older seeds.
// Keep current translations and skip the legacy UPDATEs and transaction wrappers.
const fallbackRows = [];
for (const file of ['add_missing_translation_keys.sql', 'add_hardcoded_text_translations.sql',
  '20251022133000_add_about_admin_translations.sql', 'seed_translations.sql']) {
  const source = read(migrations + '/' + file);
  const row = /^[ \t]*\('((?:[^']|'')+)',\s*'(en|ru|am)',\s*'((?:[^']|'')*)',\s*'((?:[^']|'')+)'\),?$/gm;
  const matches = [...source.matchAll(row)];
  if (!matches.length || matches.length !== source.match(/^[ \t]*\('/gm)?.length) {
    throw new Error('Review translation rows in ' + file);
  }
  for (const match of matches) fallbackRows.push(match.slice(1).map(s => s.replaceAll("''", "'")));
}
insert('translations', 'key,language,value,category', fallbackRows, ' on conflict (key,language) do nothing');

const flags = data('src/scripts/seedFeatureFlags.ts', 'initialFeatureFlags');
insert('feature_flags', 'flag_key,content_type,description,enabled', flags.map(f => [f.flag_key,f.content_type,f.description,f.enabled]));
const projects = data('src/pages/WorkPage/projectsData.ts', 'projects');
insert('projects', 'title,description,image,tags,live_url,github_url,order_index,featured',
  projects.map((p,i) => [p.title,p.description,p.image,'{' + p.tags.join(',') + '}',p.liveUrl,p.githubUrl,i,i < 2]));
const posts = [...data('src/scripts/seedCaseStudies.ts', 'caseStudies'), ...data('src/scripts/migrateBlogPostsToTranslations.ts', 'blogPostsData')];
for (const [index, post] of posts.entries()) {
  // Images hosted in a different, unavailable project must not be requested.
  const image = post.image?.includes('.supabase.co/') ? null : post.image;
  const time = typeof post.read_time === 'number' ? post.read_time + ' min read' : post.read_time;
  sql.push(`insert into blog_posts(id,title,slug,excerpt,content,image,read_time,published,created_at)
    values (coalesce(${value(post.id)}::uuid, gen_random_uuid()),${[post.title,post.slug,post.excerpt,post.content,image,time,post.published ?? true].map(value).join(',')},now() - interval '${index} seconds');`);
}
sql.push(`insert into blog_post_translations(blog_post_id,language,title,excerpt,content)
  select id,'en',title,excerpt,content from blog_posts;
notify pgrst, 'reload schema';
commit;
select (select count(*) from projects) as projects, (select count(*) from blog_posts) as articles,
       (select count(*) from translations) as translations, (select count(*) from feature_flags) as flags;`);
writeFileSync(process.argv[2], sql.join('\n') + '\n', { flag: 'wx' });
