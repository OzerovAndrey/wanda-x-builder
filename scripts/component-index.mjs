import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const read = id => readFileSync('docs/components/' + id + '.md', 'utf8');
const entries = [];
for (const [, name, id, summary] of read('README').matchAll(/^\| \[([^\]]+)\]\(([-\w]+)\.md\) \| (.*) \|$/gm)) {
  const sets = [];
  let title = name;
  let node = '';
  const lines = read(id).split(/\r?\n/);
  for (const [i, line] of lines.entries()) {
    if (/^#{2,} /.test(line)) {
      title = line.match(/`([^`]+)`/)?.[1] ?? name;
      node = '';
    }
    if (line.startsWith('Node ')) node = line.match(/\d+:\d+/)?.[0] ?? '';
    if (!line.startsWith('| Властивість |')) continue;
    const rows = [];
    for (let j = i + 2; lines[j]?.startsWith('|'); j++) {
      const row = lines[j].slice(1,-1).split('|').map(v => v.trim().replaceAll('`',''));
      rows.push(row);
    }
    sets.push({ title, node, rows });
  }
  entries.push({name, id, summary, sets});
}
if (!entries.length) throw Error('Empty component index');
mkdirSync('src/generated', {recursive:true});
writeFileSync('src/generated/components.json', JSON.stringify(entries));
