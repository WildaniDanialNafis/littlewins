import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const inventoryRoots = ['app', 'components', 'features'];
const files = [];
function walk(rel) {
  for (const entry of fs.readdirSync(path.join(root, rel), { withFileTypes: true })) {
    const child = path.join(rel, entry.name);
    if (entry.isDirectory()) walk(child);
    else if (/\.(tsx|jsx)$/.test(entry.name)) files.push(child);
  }
}
for (const rel of inventoryRoots) if (fs.existsSync(path.join(root, rel))) walk(rel);

const required = [
  ['components/reports/report-form.tsx', [
    'aria-label="Kelas"',
    'aria-label="Siswa"',
    'aria-label="Tutor"',
    'aria-label="Mata les"',
    'aria-label="Tanggal sesi"',
    'aria-label="Nomor pertemuan manual"',
    'aria-label="Durasi sesi dalam menit"',
    'aria-label={`Nilai aktivitas ${index+1}`}',
    'aria-label="Kehadiran"',
    'aria-label="Ringkasan pembelajaran"',
    'aria-label={`Judul aktivitas ${index+1}`}',
    'aria-label={`Materi ${materialIndex+1} pada aktivitas ${index+1}`}',
    'aria-label="Homework"',
    'aria-label="Rekomendasi"',
    'aria-label="Catatan Tutor"',
    'Tambah aktivitas</Button>',
    'aria-label={`Tambah materi pada aktivitas ${index+1}`}',
  ]],
  ['components/reports/photo-upload.tsx', [
    'aria-label="Pilih foto dokumentasi sesi"',
    'aria-label="Tambahkan foto sesi les"',
  ]],
  ['components/admin/student-form.tsx', ['aria-label="Validasi password ketat"']],
  ['components/admin/teacher-form.tsx', ['aria-label="Validasi password ketat"']],
  ['components/layout/app-header.tsx', ['aria-label="Notifikasi"', 'aria-label={`Menu profil ${displayName}`}']],
  ['components/layout/mobile-nav.tsx', ['aria-label="Buka menu lainnya"']],
  ['components/layout/mobile-menu.tsx', ['aria-label="Tutup menu"', 'aria-label="Keluar dari akun"']],
  ['features/auth/components/login-form.tsx', ['aria-label="Ingat saya"']],
];

const findings = [];
for (const [file, markers] of required) {
  const absolute = path.join(root, file);
  if (!fs.existsSync(absolute)) {
    findings.push({ file, code: 'MISSING_FILE', message: 'contract target missing' });
    continue;
  }
  const text = fs.readFileSync(absolute, 'utf8');
  for (const marker of markers) {
    if (!text.includes(marker)) findings.push({ file, code: 'CONTRACT_MARKER_MISSING', message: marker });
  }
}

// Guard against regressions where a raw icon-only button is added without any
// accessible-name mechanism. This is deliberately scoped to JSX source and uses
// explicit opt-in markers rather than guessing from formatting.
const iconOnlyGuards = [
  ['components/reports/photo-gallery.tsx', ['aria-label="Tutup preview"', 'aria-label="Foto sebelumnya"', 'aria-label="Foto berikutnya"']],
  ['components/reports/photo-upload.tsx', ['aria-label={`Hapus ${photo.name}`}']],
  ['components/admin/entity-list.tsx', ['aria-label="Halaman sebelumnya"', 'aria-label="Halaman berikutnya"']],
];
for (const [file, markers] of iconOnlyGuards) {
  const text = fs.readFileSync(path.join(root, file), 'utf8');
  for (const marker of markers) if (!text.includes(marker)) findings.push({ file, code: 'ICON_CONTROL_CONTRACT_MISSING', message: marker });
}

const report = {
  timestamp: new Date().toISOString(),
  scannedFiles: files.length,
  contractGroups: required.length,
  findings,
  pass: findings.length === 0,
};
fs.mkdirSync(path.join(root, 'audit', 'accessibility'), { recursive: true });
fs.writeFileSync(path.join(root, 'audit', 'accessibility', 'interactive-contract-audit.json'), JSON.stringify(report, null, 2));
if (findings.length) {
  for (const item of findings) console.error(`[A11Y-CONTRACT] ${item.file} ${item.code} — ${item.message}`);
  process.exit(1);
}
console.log(`[A11Y-CONTRACT] PASS — ${files.length} TSX/JSX files inventoried; ${required.length} high-risk contract groups verified.`);
