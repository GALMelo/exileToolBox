// Build de distribuição: `tauri build` + portátil + checagem de privacidade.
// Distribution build: `tauri build` + portable + privacy check.
//
// O Rust guarda no EXE o caminho dos arquivos-fonte das bibliotecas (para mensagens de erro), o que
// levaria a pasta do usuário (C:\Users\<nome>\.cargo\...) para dentro do EXE. --remap-path-prefix troca
// esses caminhos por nomes genéricos. Os caminhos são lidos da máquina na hora: nada pessoal fica no repositório.
import { spawnSync } from 'node:child_process';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const cargoHome = process.env.CARGO_HOME || join(homedir(), '.cargo');
const rustupHome = process.env.RUSTUP_HOME || join(homedir(), '.rustup');

const remaps = [
  `--remap-path-prefix=${cargoHome}=cargo`,
  `--remap-path-prefix=${rustupHome}=rustup`,
  `--remap-path-prefix=${root}=exile-toolbox`,
  `--remap-path-prefix=${homedir()}=home`,
];
// CARGO_ENCODED_RUSTFLAGS separa por \x1f: aceita caminhos com espaço.
const prev = process.env.CARGO_ENCODED_RUSTFLAGS;
const env = { ...process.env, CARGO_ENCODED_RUSTFLAGS: [prev, ...remaps].filter(Boolean).join('\x1f') };
delete env.RUSTFLAGS; // ignorado quando o ENCODED existe; evita confusão

const run = (cmd, args, opts = {}) => {
  const r = spawnSync(cmd, args, { cwd: root, stdio: 'inherit', shell: process.platform === 'win32', ...opts });
  if (r.status !== 0) process.exit(r.status ?? 1);
};

run('npx tauri build', [], { env, shell: true });
// Portátil (.exe solto) só existe no Windows; no Linux o "portátil" é o AppImage, gerado pelo Tauri.
if (process.platform === 'win32') run(process.execPath, [join(root, 'scripts', 'make-portable.mjs')], { shell: false });
run(process.execPath, [join(root, 'scripts', 'privacy-check.mjs')], { shell: false });
