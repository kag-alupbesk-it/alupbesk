# Data Teknis untuk BAB IV

## Lingkungan yang dapat dibuktikan

| Aspek | Data |
|---|---|
| Tanggal audit | 2026-11-30 |
| Branch | `update-6.4` |
| HEAD | `101d5d98f32a39dbfed46d3d0c1f759224394e60` |
| Node.js / npm | `v24.18.0` / `11.16.0` |
| Framework | Next.js `16.4.3`, React `19.3.1`, TypeScript tersedia |
| Package manager | npm |
| Database target | Belum diverifikasi; `.env.local` tidak dibaca |
| Akun uji | Tidak digunakan pada audit kode |
| Tool | ESLint, TypeScript compiler, Next build, ExcelJS in-memory |

## Hasil teknis audit saat ini

- TypeScript: lulus.
- Lint seluruh repository: 9 error dan 15 warning, pada file di luar daftar perubahan pengguna.
- Lint 16 file source yang berubah: lulus.
- Build produksi: selesai pada percobaan kedua; Next.js menampilkan peringatan versi terdampak kerentanan keamanan dan merekomendasikan upgrade.
- Workbook backend: buffer XLSX sintetis berhasil dibuat dan dibuka kembali melalui ExcelJS.
- Unit/integration/API/regression test: belum dijalankan.
- Tidak ada source code atau data aplikasi yang diubah oleh audit ini.

## Hasil black-box awal dari data pengguna

Angka berikut adalah rekap yang diberikan pengguna dan tidak diuji ulang dalam audit:

| Role | PASS | FAIL | Tidak konklusif (NOT EXECUTED, UNAVAILABLE, atau kebijakan) | Total |
|---|---:|---:|---:|---:|
| Keuangan | 14 | 5 | 1 | 20 |
| Manajer | 7 | 1 | 3 | 11 |
| Owner | 6 | 4 | 3 | 13 |
| Total | 27 | 10 | 7 | 44 |

Persentase FAIL adalah 22,7% dari seluruh skenario (10/44), atau 27,0% dari skenario yang dapat dinilai tegas PASS/FAIL (10/37). Dengan kriteria semua skenario harus PASS, hasil awal belum memenuhi kriteria. Perbedaan status awal dan status audit source harus dipisahkan dalam laporan.

## Keterbatasan penulisan laporan

Jangan menyebut temuan statis sebagai hasil API test, jangan mengklaim perbaikan telah lulus regression, dan jangan menyatakan project Supabase testing telah terverifikasi. Catat bahwa perubahan working tree sudah ada sebelum audit. Upgrade Next.js, perubahan kebijakan akses, dan koreksi histori keuangan memerlukan keputusan/otorisasi terpisah.
