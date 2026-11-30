# Baseline Pemeriksaan Teknis

## Cara membaca baseline

Working tree telah mengandung perubahan sebelum audit. Karena itu:

1. `git diff` terhadap HEAD digunakan untuk mengidentifikasi perubahan yang sudah ada.
2. Perintah pemeriksaan dijalankan terhadap working tree saat ini.
3. Hasil di bawah bukan hasil pengujian pada checkout bersih HEAD dan tidak boleh disebut sebagai perbandingan pra-perbaikan vs pasca-perbaikan.

## Hasil aktual pada working tree

| Pemeriksaan | Perintah | Hasil |
|---|---|---|
| ESLint seluruh repository | `npm.cmd run lint` | FAIL: 9 error dan 15 warning. Error berada di file yang tidak termasuk 16 file source yang berubah pada working tree. |
| ESLint file berubah | ESLint pada 16 file TypeScript/TSX yang berubah | PASS: tidak menghasilkan error atau warning. |
| TypeScript | `.\node_modules\.bin\tsc.cmd --noEmit` | PASS, exit code 0. |
| Production build | `npm.cmd run build` | PASS pada percobaan ulang: kompilasi, pemeriksaan TypeScript, pembuatan halaman, dan finalisasi selesai. Build menampilkan peringatan bahwa versi Next.js terpasang terdampak kerentanan keamanan dan merekomendasikan upgrade. Upgrade tidak dijalankan. |
| Pemeriksaan whitespace patch | `git diff --check` | PASS, tidak ada output kesalahan. |
| Workbook ekspor backend | Uji in-memory memakai fixture sintetis dan membaca ulang buffer dengan ExcelJS | PASS: workbook `.xlsx` terbentuk, worksheet `CF` dan baris transaksi dapat dibaca. Tidak membuat file pada disk. |
| Unit/integration/API test | Tidak tersedia script atau suite yang dapat dijalankan | NOT RUN. |

### Rincian ESLint seluruh repository

Sembilan error dilaporkan pada:

- `src/backend/modules/content/router.ts`
- `src/frontend/(pelanggan)/components/custom/sections/RequestForm/RequestForm.tsx`
- `src/frontend/Manager/(marketing)/components/pesanan/sections/CustomRequestsSection/CustomRequestsSection.tsx`
- `src/frontend/Manager/(marketing)/components/pesanan/sections/PesananSection/PesananSection.tsx`
- `src/frontend/auth/LoginForm.tsx`

Lima belas warning dilaporkan pada `check_services.ts`, modul PM, dashboard Drafter, komponen upload Drafter, detail PM, dan `src/services/supabaseHydrate.ts`. File-file tersebut tidak termasuk daftar file source yang telah berubah. Tidak ada perbaikan pada temuan lint di luar cakupan audit.

Percobaan build pertama berhenti setelah peringatan keamanan Next.js. Percobaan ulang melanjutkan proses dan selesai dengan exit code 0, tetapi peringatannya tetap berlaku. Upgrade dependency tidak dilakukan karena lingkup yang dikonfirmasi adalah audit dan laporan tanpa perubahan source.
