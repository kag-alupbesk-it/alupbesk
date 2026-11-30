# Hasil API Testing

## Status

**NOT RUN** - Tidak ada API request yang dikirim ulang. Hasil HTTP dari pengujian black-box awal tetap merupakan data yang dilaporkan pengguna, bukan hasil audit ini.

## Pemeriksaan statis route

| Endpoint | Implementasi yang ditinjau | Hasil audit statis |
|---|---|---|
| `GET/PUT /api/keuangan/finance-store` | State JSON dibaca/disimpan pada `finance_dashboard`; elemen transaksi dan invoice divalidasi sebagai `unknown` | Guard role berada pada proxy; validasi rinci nominal dan relasi finansial belum tampak di route ini |
| `GET /api/manager/financials` | Memanggil agregasi laporan berdasarkan periode/tanggal | Tidak dipanggil pada audit |
| `GET /api/owner/overview` | Memanggil `ensureHydrated` lalu agregasi overview | Tidak dipanggil pada audit |
| `GET /api/owner/orders` | Mengambil pesanan setelah `ensureHydrated` | Tidak dipanggil pada audit |
| `GET /api/keuangan/cashflow/export` | Menghasilkan workbook dan respons attachment | Tidak dipanggil pada audit; tombol UI menggunakan helper browser terpisah |

## Matriks akses yang terlihat pada source

| Role | `GET /api/owner/overview` menurut `roleCanAccess` |
|---|---|
| Owner | Diizinkan |
| Manajer | Diizinkan |
| Keuangan | Ditolak oleh matriks role |

Perilaku Manajer mengikuti implementasi saat ini, tetapi harus dibandingkan dengan kebijakan resmi perusahaan sebelum dianggap benar atau salah. Pengujian runtime 401/403/200, pemeriksaan respons sensitif, dan verifikasi role token belum dilakukan.
