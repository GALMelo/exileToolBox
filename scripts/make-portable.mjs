// Gera a versão portátil depois do `tauri build`: copia o EXE solto (roda sem instalar)
// para a pasta do instalador como "<productName>-<versão>-portatil.exe".
// Generates the portable build after `tauri build`: copies the standalone EXE next to the installer.
import { copyFileSync, existsSync, readFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const conf = JSON.parse(readFileSync(join(root, 'src-tauri', 'tauri.conf.json'), 'utf8'));
const cargo = readFileSync(join(root, 'src-tauri', 'Cargo.toml'), 'utf8');
const bin = /^\s*name\s*=\s*"([^"]+)"/m.exec(cargo)?.[1];

const release = join(root, 'src-tauri', 'target', 'release');
const src = join(release, `${bin}.exe`);
const outDir = join(release, 'bundle', 'nsis');
const out = join(outDir, `${conf.productName}-${conf.version}-portatil.exe`);

if (!bin || !existsSync(src)) {
  console.error(`[portátil] EXE não encontrado: ${src}`);
  process.exit(1);
}
if (!existsSync(outDir)) {
  console.error(`[portátil] Pasta do instalador não encontrada: ${outDir}`);
  process.exit(1);
}
copyFileSync(src, out);
const mb = (statSync(out).size / 1024 / 1024).toFixed(2);
console.log(`[portátil] ${out} (${mb} MiB)`);
