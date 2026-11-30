# Tahap 2 — Perbaikan Source, Automated Testing, dan Bukti BAB IV

## Status pelaksanaan

- Branch: `update-6.4`
- HEAD saat mulai dan setelah pengerjaan: `101d5d98f32a39dbfed46d3d0c1f759224394e60`
- Perubahan source lama tetap dipertahankan. Dokumen laporan lama tidak ditimpa.
- Project Supabase testing belum diverifikasi. Tidak ada pengujian yang menulis ke database atau memanggil API live.
- Baseline sebelum tahap ini belum memiliki framework maupun script unit test. Hasil static check awal tetap tercatat di dokumen audit sebelumnya.

## Ringkasan perbaikan

1. **K-04 — validasi transaksi kas di server**
   - Mengganti `z.unknown()` pada elemen transaksi dengan validasi field dan batas panjang.
   - Nominal harus angka finite dari `0` sampai `9,999,999,999,999.99`; batas atas mengikuti `numeric(15,2)`.
   - Nol tetap diizinkan karena constraint database kas adalah `jumlah >= 0`; nominal negatif, string kosong, format angka nonnumerik, serta angka di atas batas ditolak.
   - Request PUT langsung diuji dengan persistence dimock; nominal negatif menghasilkan HTTP 400 dan tidak mencapai fungsi penyimpanan.

2. **K-11/K-12 — invoice, termin, dan transaksi pembayaran**
   - Server menolak perubahan/penghapusan termin yang sudah lunas, penghapusan invoice yang memiliki termin/transaksi pembayaran, perubahan/penghapusan transaksi pembayaran, serta relasi pembayaran yang tidak cocok.
   - Transaksi baru dari termin harus berupa kas masuk yang terhubung ke invoice dan termin lunas dengan nominal yang sama.
   - Reducer dan formulir juga mengunci field termin lunas. Field bukti pembayaran tetap dapat diperbarui tanpa mengubah isi finansial transaksi.
   - Kebijakan immutable mengikuti konfirmasi pengguna. Fitur pembatalan atau transaksi koreksi tidak dibuat karena akan membutuhkan keputusan bisnis baru.

3. **K-16 — audit log**
   - Mapping CREATE/EDIT/DELETE dipisahkan menjadi fungsi murni dan diuji.
   - Implementasi persistensi yang ada tetap best-effort: `auditStore` menjalankan INSERT asinkron, memeriksa objek error Supabase, lalu hanya mencatat pesan error. Jika koneksi DB tidak tersedia, insert tidak berjalan.
   - Belum ada bukti bahwa INSERT berhasil di project testing karena project belum diverifikasi. Persistensi audit berstatus BLOCKED, bukan PASS.
   - Log saat ini menyimpan actor, timestamp, target, action, dan ringkasan. Before/after belum disimpan; kebutuhan penyimpanannya perlu konfirmasi perusahaan. Tidak ada nominal transaksi yang ditambahkan ke detail audit.

4. **M-06 — Reports Manajer**
   - Periode pilihan diteruskan ke service dan menghasilkan filter rolling 1/7/30/365 hari sesuai implementasi yang ada.
   - Rentang tanggal eksplisit sekarang mencakup seluruh hari akhir, sampai sebelum tengah malam hari berikutnya.
   - Endpoint memvalidasi enum periode dan pasangan tanggal. Query error menghasilkan respons error eksplisit; UI yang ada menampilkan error dan opsi coba lagi.

5. **O-02/O-03 — periode Owner**
   - Periode kartu arus kas dan jumlah pesanan mengikuti periode kalender: hari ini, minggu Senin–Minggu, bulan berjalan, atau tahun berjalan.
   - Zona waktu disepakati `Asia/Jakarta`. Untuk periode yang sedang berjalan, arus dan pesanan dihitung sampai tanggal hari ini.
   - Pemasukan/pengeluaran/kas beredar dibatasi pada periode terpilih. Saldo adalah akumulasi bersih sampai akhir periode berjalan, termasuk saldo pembuka dari transaksi terdahulu.
   - Grafik tetap menunjukkan histori tren berlabel 7 hari/6 minggu/6 bulan/6 tahun; grafik histori ini berbeda cakupan dari kartu periode kalender dan diberi label tersendiri.
   - Jumlah pada kartu Owner kini mengikuti periode; halaman daftar pesanan tetap menampilkan keseluruhan daftar sebagai tampilan histori.

6. **O-04 — inventory Owner**
   - Test memakai fixture yang sama pada agregasi Overview dan endpoint detail Owner, lalu membandingkan jumlah barang, stok kritis, dan grup rak.
   - Ini membuktikan aturan unit pada fixture, bukan data Supabase live. Verifikasi pada project testing tetap BLOCKED.

7. **O-05 — kegagalan query Proyek/Produksi**
   - Kegagalan `listPMOrders()` tidak lagi ditelan menjadi array kosong.
   - API overview membedakan hasil kosong yang berhasil (200) dari database tidak tersedia (503) atau query gagal (500). UI menampilkan status loading atau error sesuai respons.

8. **M-11 — akses Owner**
   - Test merekam perilaku source sekarang: Manager dan Owner dapat membaca `/api/owner/overview`; Keuangan tidak.
   - Otorisasi tidak diubah. Status kebijakan tetap **PERLU KONFIRMASI** perusahaan.

9. **K-15 — generator Excel**
   - Test in-memory membuat workbook, membaca kembali buffer Excel, dan memeriksa urutan baris serta formula saldo.
   - Klik unduhan browser belum diuji.

## Daftar source dan konfigurasi yang diubah pada tahap 2

- `package.json`, `package-lock.json`, `vitest.config.ts`
- `src/app/api/keuangan/finance-store/route.ts`
- `src/backend/modules/keuangan/dashboard/financeStateSchema.ts`
- `src/backend/modules/keuangan/dashboard/financeAudit.ts`
- `src/frontend/Manager/(keuangan)/components/finance/FinanceStore/FinanceStore.tsx`
- `src/frontend/Manager/(keuangan)/components/finance/InvoiceFormModal/InvoiceFormModal.tsx`
- `src/backend/modules/owner/overview/getOwnerOverview.ts`
- `src/backend/modules/owner/overview/periodRange.ts`
- `src/app/api/owner/overview/route.ts`
- `src/backend/modules/manager/financials/getFinancialsData.ts`
- `src/app/api/manager/financials/route.ts`
- Test baru di folder source yang sama untuk finance schema/audit, export Excel, periode Owner, inventory Owner, Reports Manajer, role, dan route API bermock.

File yang sudah berubah sebelum tahap ini tidak dihapus atau ditimpa. Beberapa perubahan tahap 2 terintegrasi pada file yang memang sudah dirty sebelumnya; laporan audit lama tetap dipertahankan.

## Hasil aktual per kategori

| Kategori | Hasil | Batas klaim |
|---|---|---|
| Static analysis — TypeScript | PASS: `npx.cmd tsc --noEmit`, exit code 0; build juga menyelesaikan tahap TypeScript | Mencakup source dan test |
| Static analysis — ESLint terarah | PASS pada seluruh file implementasi dan test tahap 2 | Tidak mewakili seluruh repository |
| Static analysis — ESLint repository penuh | FAIL: 9 error dan 15 warning | Error/warning berada di file lain di luar file tahap 2; rincian tercatat di log |
| Unit testing | PASS: 23 test pada 9 file | In-memory/mocked; bukan koneksi database |
| API route testing | PASS: 13 test route dengan dependency/persistence dimock | Bukan API live dan bukan verifikasi otorisasi melalui proxy sesungguhnya |
| Integration testing | BLOCKED: 0 dijalankan | Project Supabase testing belum diverifikasi |
| API testing live | BLOCKED: 0 dijalankan | Tidak ada mutasi pada database production/testing |
| Regression otomatis | PASS untuk 36 kasus unit dan route bermock yang dijalankan | Cakupan terbatas ke perilaku yang disebut dalam file test |
| Build | PASS pada percobaan ulang | Next.js `16.4.3` tetap melaporkan security advisory yang diketahui |
| Patch whitespace | PASS: `git diff --check`, exit code 0 | — |

Jumlah kasus tidak digabung dengan error lint/TypeScript menjadi satu persentase kegagalan.

## Log pengujian aktual

| Perintah | Hasil aktual |
|---|---|
| `npm.cmd test -- --reporter=dot` | `Test Files 9 passed (9)`; `Tests 36 passed (36)`; exit code 0. Output memuat log error generik dari kasus uji error dan pemeriksaan Supabase tanpa menampilkan credential. |
| `npx.cmd tsc --noEmit` | Exit code 0. |
| ESLint terarah pada source dan test tahap 2 | Exit code 0; tidak ada error/warning. |
| `npm.cmd run lint` | Exit code 1; `9 errors, 15 warnings` pada file di luar perubahan tahap 2. |
| `npm.cmd run build` | Percobaan pertama berhenti pada security reminder Next.js. Retry menyelesaikan compile, TypeScript, 87 halaman, dan route listing; exit code 0 dengan warning keamanan. |
| `git diff --check` | Exit code 0. |

Cuplikan log aktual:

```text
Test Files  9 passed (9)
Tests       36 passed (36)
```

```text
npm.cmd run lint
✖ 24 problems (9 errors, 15 warnings)
```

Build retry menyelesaikan compile, pemeriksaan TypeScript, static page generation, dan listing route. Pemeriksaan coverage tidak dijalankan karena belum dikonfigurasi; tidak ada angka coverage yang diklaim.

Next.js `16.4.3` ditandai memiliki kerentanan keamanan yang diketahui. Tidak ada upgrade dependency pada tahap ini karena upgrade berada di luar perubahan yang diminta dan dapat mengubah dependency produksi. Instalasi Vitest juga melaporkan 11 advisories dependency (9 moderate, 2 critical); tidak dijalankan `npm audit fix` atau perubahan remediasi otomatis.

## Perbandingan sebelum dan sesudah

| Area | Sebelum | Sesudah |
|---|---|---|
| K-04 | Elemen transaksi pada route menerima `z.unknown()`; perlindungan minus hanya UI | Field transaksi divalidasi server; request langsung negatif ditolak sebelum save |
| K-11/K-12 | UI/reducer memiliki guard sebagian; PUT server tidak memeriksa immutable term atau relasi | Server memeriksa transisi, status lunas, dan link transaksi; form/reducer turut mencegah perubahan |
| O-02 | Total overview seluruh histori, sedangkan halaman Kas menghitung periode bulan terpilih | Ringkasan mengikuti periode kalender Owner; saldo menghitung kumulatif sampai cutoff periode |
| O-03 | Kartu overview memakai rolling 30 hari sedangkan daftar menampilkan semua | Kartu memakai periode kalender yang dipilih; daftar tetap histori lengkap |
| O-05 | Exception PM disamarkan menjadi array kosong | Kegagalan query menjadi error API; hasil kosong yang valid tetap sukses |
| M-06 | Filter sudah memakai period selector, tetapi batas akhir rentang tanggal kehilangan sebagian hari akhir | Batas akhir eksklusif hari berikutnya; endpoint menolak rentang tidak valid dan memberi error eksplisit |
| K-16 | Mapping tindakan ada; INSERT asinkron best-effort dan belum teruji persistensinya | Mapping CREATE/EDIT/DELETE diuji; persistensi tetap belum terverifikasi |

## Masalah yang belum diselesaikan / perlu konfirmasi

- **BLOCKED:** Integration/API test terhadap Supabase sampai project reference testing disetujui dan diverifikasi dengan metadata nonrahasia.
- **BLOCKED:** Bukti INSERT audit tersimpan; dibutuhkan project testing yang tervalidasi. Perubahan kontrak persistensi audit tidak dilakukan tanpa uji DB.
- **PERLU KONFIRMASI:** Kebijakan perusahaan untuk menyimpan before/after audit, terutama detail finansial.
- **PERLU KONFIRMASI:** Kebijakan akses Manager pada prefix `/api/owner`; source saat ini mengizinkan GET.
- Browser download Excel belum diuji; test generator hanya membaca workbook dari buffer.
- Lint penuh masih gagal karena baseline di luar scope tahap ini; tidak diperbaiki di sini.
- Upgrade Next.js security advisory belum dilakukan. Perlu penanganan terpisah.

## Bahan siap untuk BAB IV

- Gunakan `12-test-results.csv` untuk ID test, tujuan, input, expected, actual, status, dan bukti.
- Laporkan 23 unit test dan 13 API route test bermock secara terpisah dari Integration/API live yang BLOCKED.
- Laporkan 9 error dan 15 warning ESLint sebagai static-analysis findings; jangan menjumlahkannya dengan test case.
- Gunakan tabel perbandingan sebelum/sesudah di atas, dengan batas klaim bahwa fixture dan mocked route tidak menggantikan pengujian database testing.
- Bukti tidak mencakup API key, password, token, data transaksi produksi, atau payload keuangan nyata.
