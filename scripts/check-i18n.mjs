// Confere o i18n: mesmas chaves em pt-BR e en, e nenhum texto fixo nos templates (.html).
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

/** Abreviações e nomes do jogo (iguais em qualquer idioma da interface). */
const GAME_TERMS = new Set(['div', 'c', 'Chaos Orb', 'Divine Orb', 'T17']);

const keys = (f) => [...readFileSync(f, 'utf8').matchAll(/^\s*'([\w.]+)':/gm)].map((m) => m[1]);
const pt = new Set(keys('src/app/i18n/pt-BR.ts'));
const en = new Set(keys('src/app/i18n/en.ts'));
const problems = [];
for (const k of pt) if (!en.has(k)) problems.push(`falta em en.ts: ${k}`);
for (const k of en) if (!pt.has(k)) problems.push(`falta em pt-BR.ts: ${k}`);

const walk = (d) => readdirSync(d).flatMap((n) => (statSync(join(d, n)).isDirectory() ? walk(join(d, n)) : [join(d, n)]));
const TAG = /<[a-zA-Z/](?:[^"'>]|"[^"]*"|'[^']*')*>/g;

for (const f of walk('src/app').filter((f) => f.endsWith('.html'))) {
  const src = readFileSync(f, 'utf8')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/@let [^;]*;/g, '')
    .replace(/\{\{[\s\S]*?\}\}/g, '');
  // Atributos de texto visíveis.
  for (const m of src.matchAll(/\s(?:title|placeholder|alt)="([^"]*)"/g)) {
    if (/\p{L}/u.test(m[1]) && !GAME_TERMS.has(m[1])) problems.push(`atributo fixo em ${f}: "${m[1]}"`);
  }
  // Texto entre tags (tira as tags inteiras, cujos atributos podem ter ">").
  const text = src.replace(TAG, '\n').replace(/@\w+[^{\n]*\{|[{}]/g, '\n');
  for (const line of text.split('\n')) {
    const t = line.trim();
    if (/\p{L}{1,}/u.test(t) && !GAME_TERMS.has(t)) problems.push(`texto fixo em ${f}: "${t}"`);
  }
}

if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log(`i18n ok: ${pt.size} chaves em pt-BR e en.`);
