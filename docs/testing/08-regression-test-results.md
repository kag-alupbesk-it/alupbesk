# Hasil Confirmation dan Regression Testing

## Status

**NOT RUN** untuk confirmation/regression fungsional. Tidak ada automated regression test yang tersedia dan tidak ada replay browser/API terhadap project testing.

Pemeriksaan yang berhasil pada working tree saat ini:

- TypeScript `--noEmit`: PASS.
- ESLint pada file yang berubah: PASS.
- Production build: PASS setelah percobaan ulang, dengan peringatan keamanan Next.js.
- Workbook backend: PASS untuk pembentukan dan pembacaan ulang buffer sintetis.

Pemeriksaan tersebut tidak membuktikan bahwa K-04, K-11, K-12, K-15 (unduhan browser), K-16, M-06, O-02 sampai O-05, atau M-11 sudah lulus secara fungsional.

## Regression yang diperlukan sebelum menyatakan selesai

- K-04: input negatif ditolak di UI dan API, sedangkan angka valid tetap tersimpan.
- K-11/K-12: relasi invoice-termin-ledger tetap konsisten pada edit/hapus, termasuk payload yang melewati UI.
- K-15: file yang diunduh benar-benar terbuka dan berisi transaksi periode yang dipilih.
- K-16: operasi tambah/ubah/hapus menghasilkan audit permanen dengan actor dan jenis aksi yang benar.
- M-06: pemilihan periode memperbarui laporan serta kondisi data kosong/error.
- O-02 sampai O-05: angka overview sama dengan detail pada snapshot dan definisi periode yang sama.
- M-11: HTTP status dan payload sesuai kebijakan role yang telah dikonfirmasi.
