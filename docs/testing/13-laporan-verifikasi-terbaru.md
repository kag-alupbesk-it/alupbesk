# Laporan Verifikasi Pengujian Terbaru

**Pembanding:** laporan verifikasi 3 Desember 2026
**Cakupan:** perubahan source terkini, tes otomatis, pemeriksaan kualitas, production build, advisori dependensi, dan bukti Black Box tiga role.

## 1. Ringkasan perubahan terbaru

Perubahan pada worktree sejak baseline memperbaiki dua alur:

- Ekspor cash flow Keuangan kini membaca state `finance_dashboard` yang sama dengan UI, memvalidasi state dan parameter bulan, memfilter transaksi per bulan, dan menyertakan saldo awal. Jalur unduhan lama di frontend diganti dengan endpoint attachment Excel.
- Laporan Manajer kini mendukung penerapan rentang tanggal khusus; rentang parsial, tanggal tidak valid, dan tanggal mulai setelah tanggal akhir ditolak.
- Next.js dinaikkan dari 16.4.3 ke 16.5.0. Lockfile ikut diperbarui dan memuat sejumlah pembaruan transitive dependency.
- Tes route ekspor, generator workbook, dan validasi rentang tanggal ditambahkan atau diperbarui.

Tidak ditemukan perubahan skema/migrasi database maupun perubahan aturan role pada daftar perubahan yang diperiksa. Route ekspor berada di bawah `/api/keuangan`; akses tetap melalui mekanisme role yang sudah ada. Audit terbaru ini tidak menjalankan aksi mutasi data. Uji K-16 terdahulu memakai transaksi uji khusus, lalu menghapusnya; hasil sebelumnya menyatakan jumlah transaksi kembali ke kondisi awal.

## 2. Perbandingan dengan verifikasi sebelumnya

| Pemeriksaan/data | Sebelumnya (3 Des 2026) | Terbaru | Status perubahan | Bukti |
|---|---|---|---|---|
| Tes otomatis | 45/45 PASS | 45/45 PASS, 0 gagal | Tetap | `npm.cmd test` |
| TypeScript | PASS | PASS (`npx.cmd tsc --noEmit`; build juga menyelesaikan pemeriksaan TypeScript) | Tetap | Hasil perintah terbaru |
| ESLint file berubah | PASS | PASS | Tetap | Hasil perintah terbaru |
| `git diff --check` | PASS | PASS | Tetap | Hasil pemeriksaan diff |
| Production build | PASS dengan Next.js 16.5.0, 87 halaman statis | PASS; Next.js terpasang tetap 16.5.0, 87 halaman statis | Tetap | `npm.cmd run build`, `npm.cmd ls next` |
| Next.js | 16.5.0 | 16.5.0; tidak ada advisori Next.js pada hasil audit terbaru | Tetap/membaik dari baseline 16.4.3 | `package.json`, lockfile, `npm audit` |
| Black Box | 32 PASS, 2 dicegah backend, 5 perlu uji browser ulang, 3 belum dijalankan, 3 tidak tersedia, 1 menunggu kebijakan | 36 PASS penuh, 1 bukti parsial, 2 dicegah backend, 3 belum dijalankan, 3 tidak tersedia, 1 menunggu kebijakan | Membaik; satu hasil perlu dikoreksi dari klaim PASS penuh | Rekap bagian 3 |
| Advisori dependensi | Ada advisori lain, belum dihitung pada laporan sebelumnya | 11 total: 3 critical, 8 moderate; 0 high/low. Production dependencies: 0 advisori | Belum dapat dibandingkan jumlahnya; risiko dev dependency masih terbuka | `npm audit`, `npm audit --omit=dev` |

Build sukses, namun menampilkan peringatan non-fatal Node `MODULE_TYPELESS_PACKAGE_JSON` untuk `tailwind.config.ts`. Peringatan tersebut tidak menggagalkan build.

## 3. Rekapitulasi Black Box per role

| Role | Total | PASS | Bukti parsial | Dicegah backend | Belum dijalankan | Tidak tersedia | Menunggu kebijakan |
|---|---:|---:|---:|---:|---:|---:|---:|
| Keuangan | 20 | 16 | 1 | 2 | 0 | 1 | 0 |
| Manajer | 12 | 9 | 0 | 0 | 1 | 1 | 1 |
| Owner | 14 | 11 | 0 | 0 | 2 | 1 | 0 |
| **Total** | **46** | **36** | **1** | **2** | **3** | **3** | **1** |

Hitungan kategori berjumlah tepat 46. 'Bukti parsial' tidak dihitung sebagai PASS penuh.

### Lima skenario yang perlu bukti browser

| ID | Status terbaru | Bukti dan batasan |
|---|---|---|
| K-15 | **Bukti parsial; belum PASS penuh** | Klik ekspor menghasilkan respons browser HTTP 200, MIME XLSX, header attachment `CASHFLOW_DESEMBER_2026.xlsx`; fetch terpisah menerima 7.746 byte. Namun event unduhan Playwright timeout dan file lokal beserta isinya tidak diperiksa. |
| K-16 | **PASS** | Transaksi uji berhasil dibuat, diedit, dihapus; audit menampilkan Buat/Ubah/Hapus dengan target Transaksi Kas. Transaksi uji dibersihkan dan jumlah kembali ke kondisi awal. |
| M-12 | **PASS** | Rentang 18 November 2026 memberi HTTP 200, 2 pesanan, pendapatan Rp1.350.000. Rentang terbalik ditolak UI dengan pesan validasi. |
| O-03 | **PASS untuk periode tahunan yang diuji** | Overview “Tahun Ini” dan daftar Pesanan sama-sama 2. Daftar Pesanan tidak memiliki filter periode; nilai “Bulan Ini” tidak dapat dibandingkan langsung dengan total semua periode. |
| O-04 | **PASS setelah data selesai dimuat** | Overview dan Inventory sama-sama 3 barang; endpoint HTTP 200, tabel 3 baris, total stok 208. Saat pemuatan awal UI sempat menunjukkan 0 sebelum data muncul. |

## 4. Skenario yang masih tertunda

- **Belum dijalankan (3):** M-08, O-07, O-08 — belum ada data/akun uji aman yang cukup untuk menjalankan skenario.
- **Tidak tersedia untuk diverifikasi (3):** K-17, M-04, O-13 — fasilitas atau bukti pengujian yang diperlukan tidak tersedia pada pemeriksaan ini.
- **Menunggu keputusan kebijakan (1):** M-11 — perlu konfirmasi apakah Manajer memang boleh membaca endpoint Owner.
- **K-15:** perlu konfirmasi bahwa file benar-benar tersimpan dan validasi isi workbook yang diunduh.

K-11 dan K-12 dicegah backend: perubahan termin yang sudah lunas dan penghapusan invoice terkait pembayaran ditolak. Ini perlindungan yang diharapkan, bukan kegagalan tes.

## 5. Bug dan risiko yang masih ada

- **Belum ada bug baru yang terkonfirmasi** dari tes otomatis, build, dan bukti browser yang tersedia. Ini bukan pengganti audit keamanan menyeluruh.
- **Risiko akurasi workbook belum tervalidasi:** generator memperlakukan setiap jenis selain `kas_masuk` sebagai arus keluar, termasuk `kas_beredar`; ringkasan “Kas Beredar” masih bernilai tetap 0. Konfirmasi aturan bisnis diperlukan sebelum menyebutnya bug.
- **Risiko UX/data Owner:** overview inventaris sempat menampilkan 0 saat pemuatan awal sebelum data aktual muncul.
- **Batasan perbandingan O-03:** halaman Pesanan tidak menyediakan filter periode, sehingga hanya hasil tahunan pada data yang tersedia yang bisa dicocokkan.
- **Dependensi:** `npm audit` menemukan 11 advisori pada dependency tree (3 critical, 8 moderate). `vitest` adalah direct dev dependency dengan advisory critical; perbaikan yang ditawarkan memerlukan Vitest 5.1.2, upgrade major. Advisori lain mencakup `cross-spawn`, `tinypool`, dan paket ESLint/TypeScript terkait. `npm audit --omit=dev` melaporkan 0 advisori pada production dependencies. Tidak ada `npm audit fix` yang dijalankan.
- **Kebijakan akses M-11 belum diputuskan:** kode role mengizinkan Manajer membaca jalur Owner, sedangkan keputusan apakah itu sesuai kebutuhan bisnis masih tertunda.

## 6. Bukti dan lokasi file

- Manifest Next.js: `package.json`; dependency terpasang: Next.js 16.5.0.
- Endpoint ekspor dan sumber data: `src/app/api/keuangan/cashflow/export/route.ts`, `src/backend/modules/keuangan/dashboard/getFinanceDashboard.ts`.
- Generator dan tes Excel: `src/backend/modules/keuangan/export/generateCashflowExcel.ts`, `src/backend/modules/keuangan/export/generateCashflowExcel.test.ts`, `src/app/api/keuangan/cashflow/export/route.test.ts`.
- Rentang tanggal Manajer: `src/app/api/manager/financials/route.ts`, `src/frontend/Manager/(manager)/services/financials/financials.ts`, `src/frontend/Manager/(manager)/services/financials/financials.test.ts`, `src/frontend/Manager/(manager)/components/financials/sections/FinancialsSection/FinancialsSection.tsx`.
- Aturan akses role: `src/backend/auth/roles.ts`, `src/proxy.ts`.
- Inventaris Owner dan Gudang: `src/app/api/owner/overview/route.ts`, `src/app/api/gudang/inventory/route.ts`.
- Status kerja saat pemeriksaan: tidak ada file database/migrasi yang tercantum dalam perubahan; audit tidak mengubah source, konfigurasi, database, atau data pengujian.

## 7. Kesimpulan untuk BAB IV dan BAB V

Data cukup untuk memperbarui BAB IV dan BAB V dengan hasil tes otomatis yang lulus dan rekap Black Box **berdasarkan kategori secara jujur**. Data belum cukup untuk menyatakan semua 46 skenario lulus: K-15 belum membuktikan file tersimpan dan isi file, tiga skenario belum dijalankan, tiga tidak tersedia, dan M-11 masih menunggu keputusan kebijakan.

Cantumkan hasil otomatis terpisah dari browser: **45/45 tes otomatis PASS**, sementara Black Box terdiri dari **36 PASS, 1 bukti parsial, 2 perlindungan backend, 3 belum dijalankan, 3 tidak tersedia, dan 1 menunggu kebijakan**. Cantumkan pula 11 advisori pada dependency tree (0 pada production dependencies) sebagai risiko tindak lanjut.
