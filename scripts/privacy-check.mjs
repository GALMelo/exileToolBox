// Procura dados pessoais no que vai ser distribuído: o EXE (Rust) e a interface compilada (dist/).
// Looks for personal data in what gets shipped: the Rust EXE and the built frontend (dist/).
//
// Termos procurados: pasta do usuário, nome de usuário do Windows, "C:\Users" e as linhas de
// scripts/.privacy-patterns.txt (um termo por linha; o git ignora esse arquivo, ele nunca vai para o repositório).
// Sai com código 1 se achar algo. Não imprime o termo encontrado, só onde.
// Uso: node scripts/privacy-check.mjs [arquivo ...]
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { homedir, userInfo } from 'node:os';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const cargo = readFileSync(join(root, 'src-tauri', 'Cargo.toml'), 'utf8');
const bin = /^\s*name\s*=\s*"([^"]+)"/m.exec(cargo)?.[1];

const terms = new Set(['C:\\Users', 'C:/Users', 'C:\\\\Users']);
// Pasta e nome do usuário da máquina: só fora do CI. No GitHub Actions eles são genéricos ("runner"),
// não são dado pessoal e podem aparecer por acaso dentro do binário.
if (!process.env.CI) {
  terms.add(homedir());
  terms.add(userInfo().username);
}
const extra = join(root, 'scripts', '.privacy-patterns.txt');
if (existsSync(extra)) {
  for (const l of readFileSync(extra, 'utf8').split(/\r?\n/)) if (l.trim()) terms.add(l.trim());
}
const needles = [...terms].filter((t) => t.length >= 3).map((t) => t.toLowerCase());

// Sem argumentos: EXE do build + dist/. Com argumentos: só os arquivos indicados (ex.: os EXEs assinados).
const given = process.argv.slice(2);
const exe = process.platform === 'win32' ? `${bin}.exe` : bin;
const files = given.length ? given : [join(root, 'src-tauri', 'target', 'release', exe)];
const walk = (d) => {
  if (!existsSync(d)) return;
  for (const n of readdirSync(d)) {
    const p = join(d, n);
    if (statSync(p).isDirectory()) walk(p);
    else files.push(p);
  }
};
if (!given.length) walk(join(root, 'dist'));

let bad = 0;
for (const f of files) {
  if (!existsSync(f)) {
    console.error(`[privacidade] arquivo não encontrado: ${relative(root, f)}`);
    bad++;
    continue;
  }
  const buf = readFileSync(f);
  // texto em ASCII/UTF-8 e em UTF-16 (strings do Windows)
  const views = [buf.toString('latin1').toLowerCase(), buf.toString('utf16le').toLowerCase()];
  const hits = needles.filter((n) => views.some((v) => v.includes(n))).length;
  if (hits) {
    console.error(`[privacidade] ${hits} termo(s) pessoal(is) em ${relative(root, f)}`);
    bad++;
  }
}
if (bad) process.exit(1);
console.log(`[privacidade] ok: ${files.length} arquivo(s), ${needles.length} termo(s) procurados.`);
