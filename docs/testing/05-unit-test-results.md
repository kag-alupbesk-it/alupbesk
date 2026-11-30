# Hasil Unit Testing

## Status

**NOT RUN** - Repository tidak menyediakan script `test`, framework unit test terkonfigurasi, atau file `*.test.*`/`*.spec.*` yang ditemukan pada source. Audit ini tidak menambah dependency atau source test karena permintaan yang dikonfirmasi adalah review tanpa perubahan source.

## Kandidat test yang perlu ditambahkan setelah framework disetujui

| ID usulan | Unit yang diuji | Kasus penting | Status |
|---|---|---|---|
| UT-K04 | Skema validasi nominal server | Kosong, nol, negatif, angka positif, format rupiah, nilai non-finite | NOT RUN |
| UT-K11 | Sinkronisasi termin/transaksi | Update termin lunas; termin dihapus; termin berubah status; referensi lama | NOT RUN |
| UT-K12 | Aturan hapus invoice | Belum dibayar, telah dibayar, transaksi referensi yatim | NOT RUN |
| UT-K15 | Generator workbook | Workbook dapat dibuka, nama sheet, kolom, formula, data kosong | NOT RUN |
| UT-K16 | Pemetaan audit | CREATE/EDIT/DELETE, target, actor, dan kegagalan persistensi | NOT RUN |
| UT-M06 | Filter laporan | Harian/mingguan/bulanan/tahunan, batas tanggal, rentang kosong | NOT RUN |
| UT-O02 | Agregasi cash flow | Pembatasan rentang periode, kas masuk/keluar/beredar, saldo | NOT RUN |
| UT-O03-O05 | Agregasi overview | Pesanan per status/periode, sumber inventory, error query PM | NOT RUN |
| UT-M11 | Matriks role | Akses Manager/Owner dan role divisi ke endpoint overview | NOT RUN |

Uji workbook in-memory yang dicatat pada `02-baseline-testing.md` adalah pemeriksaan runtime satu kali, bukan unit test yang tersimpan atau dapat dijalankan ulang otomatis.
