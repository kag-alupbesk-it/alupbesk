# Audit Awal Repository ALUPBESK

Tanggal audit: 2026-11-30

## Status kondisi awal

- Branch: `update-6.4`
- HEAD: `101d5d98f32a39dbfed46d3d0c1f759224394e60`
- Node.js: `v24.18.0`
- npm: `11.16.0`
- Framework: Next.js `16.4.3`; React `19.3.1`
- Package manager: npm, berdasarkan `package-lock.json`
- Working tree saat audit dimulai tidak bersih: 16 file source telah berubah dan terdapat `docs/bab4-final.md` serta `docs/draf-revisi-laporan.md` yang belum dilacak. Pengguna mengonfirmasi perubahan tersebut miliknya dan meminta audit tanpa mengubah source code. Perubahan tersebut dipertahankan.
- `.env.local` tersedia. Isinya tidak dibaca atau disalin; project Supabase yang dituju tidak diverifikasi.

Audit membandingkan working tree dengan HEAD. Karena perubahan telah ada sebelum audit, hasil pemeriksaan runtime menggambarkan working tree saat ini, bukan baseline bersih sebelum perubahan.

## Struktur dan alur yang diperiksa

| Area | Struktur utama dan alur |
|---|---|
| API | `src/app/api/`, termasuk route Keuangan, Manager, Owner, Inventory, dan PM |
| Backend | `src/backend/modules/`, service domain dan fungsi akses data |
| Frontend | `src/frontend/`, halaman dan komponen per role |
| Services | `src/services/`, Supabase, pemuatan data, dan klien API |
| Database | `database/schema.sql` dan `database/migrations/` |
| Keuangan | `FinanceProvider` membaca/menulis `/api/keuangan/finance-store`; service menyimpan satu state JSON ke tabel `finance_dashboard` |
| Laporan Manajer | Komponen Reports mengambil `/api/manager/financials`; backend memfilter pesanan menurut periode |
| Overview Owner | `/api/owner/overview` memanggil `getOwnerOverview`; sumber meliputi pesanan lokal, state `finance_dashboard`, `gudang_inventory_items`, dan `pm_orders` |
| Ekspor cash flow | Tombol Keuangan memanggil helper frontend ExcelJS yang membentuk Blob dan memicu unduhan browser; route ekspor backend terpisah juga tersedia |
| Audit | Perubahan state Keuangan dibandingkan per entitas pada route `finance-store`; audit store memelihara buffer in-memory dan mencoba menyimpan ke `audit_logs` secara asinkron |

Tabel yang relevan dalam `database/schema.sql` mencakup `finance_dashboard` (kolom `state` bertipe JSONB), `kas_entries`, `gudang_items`, `gudang_inventory_items`, `pm_orders`, `orders`, dan `audit_logs`. Invoice serta termin di state Keuangan bukan tabel relasional tersendiri pada skema tersebut.

## Autentikasi dan otorisasi

`src/proxy.ts` melindungi route API dan memeriksa profil pengguna sebelum memanggil `roleCanAccess` dari `src/backend/auth/roles.ts`. Implementasi saat ini mengizinkan role Manager dan Owner mengakses prefix `/api/owner`; role Owner dibatasi read-only untuk route divisi. Dengan demikian, HTTP 200 dari sesi Manajer pada `GET /api/owner/overview` sesuai dengan matriks kode saat ini. Apakah perilaku itu benar tetap perlu konfirmasi kebijakan perusahaan.

## Tool dan pengujian yang tersedia

`package.json` menyediakan script `lint`, `build`, dan dev server; tidak ada script `test` atau `typecheck`. Tidak ditemukan file test `*.test.*` atau `*.spec.*` dalam source. TypeScript tersedia sebagai executable lokal. Tidak ada API/database test yang dijalankan dalam audit ini.

## Batasan dan keselamatan

Tidak ada nilai credential yang dibaca atau dicatat. Tidak ada request API langsung, mutasi database, migrasi, atau perubahan data uji. Build hanya digunakan sebagai pemeriksaan kompilasi dan menghasilkan log inisialisasi Supabase tanpa menampilkan credential. Project database yang dipakai tetap belum terverifikasi.
