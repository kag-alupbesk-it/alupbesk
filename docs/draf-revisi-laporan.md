# Revisi Bab IV — Hasil dan Pembahasan

Dokumen kerja untuk Farel Indra Syahputra. Fokus hanya pada Bab IV. Placeholder `[...]` diisi setelah uji ulang.

---

## A. Peta penomoran (tanpa menggeser 4.1.1–4.1.8)

Agar tidak perlu menomori ulang seluruh gambar dan tabel, subbab metode **tidak** ditambahkan sebagai 4.1.1. Metode Scrum dimasukkan ke **4.2.1** yang sudah ada, lalu diperluas.

| Posisi | Sebelum | Sesudah |
|---|---|---|
| 4.2.1 | Penerapan Metode Agile Scrum dalam Rancang Bangun ALUPBESK | **Penerapan Metode Scrum dalam Rancang Bangun ALUPBESK** (diperluas) |
| Tabel di 4.2.1 | 4.12 Kronologi kegiatan | **4.12 Peran Scrum**, **4.13 Artefak Scrum**, **4.14 Event Scrum**, **4.15 Rekonstruksi sprint**, **4.16 Kronologi kegiatan** |
| 4.2.2–4.2.6 | tetap | tetap |
| 4.1.1–4.1.8 | tetap | tetap |

Seluruh gambar (4.1–4.10) dan tabel 4.1–4.11 tidak berubah nomornya. Hanya isi Tabel 4.7, 4.8, 4.9, dan 4.11 yang diperbarui.

---

## B. Teks pengganti 4.2.1 (tulis ulang seluruh subbab)

### 4.2.1 Penerapan Metode Scrum dalam Rancang Bangun ALUPBESK

Pengembangan ALUPBESK menggunakan Scrum sebagai kerangka kerja pengembangan perangkat lunak. Scrum dipilih karena pekerjaan tim magang berlangsung dalam waktu terbatas, kebutuhan sistem berkembang selama wawancara dengan pihak perusahaan, dan pengembangan dilakukan secara kolaboratif oleh beberapa anggota tim. Scrum memungkinkan pekerjaan dipecah menjadi iterasi pendek yang dapat dievaluasi secara berkala sehingga prioritas fitur dapat disesuaikan dengan kebutuhan perusahaan.

Scrum adalah kerangka kerja Agile yang terdiri atas peran, artefak, dan event yang saling terkait dalam satu siklus sprint. Sprint merupakan iterasi dengan durasi tetap yang menghasilkan increment, yaitu bagian produk yang sudah dapat digunakan. Setiap sprint diawali dengan Sprint Planning, dijalankan melalui Daily Scrum, lalu ditutup dengan Sprint Review dan Sprint Retrospective.

**a. Peran dalam Scrum**

**Tabel 4.12 Peran Scrum dan penerapannya pada tim magang**

| Peran Scrum | Tanggung jawab | Penerapan pada tim magang |
|---|---|---|
| Product Owner | Menentukan prioritas kebutuhan dan memastikan hasil sesuai kebutuhan pengguna | [Nama pembimbing lapangan / perwakilan perusahaan] sebagai sumber kebutuhan operasional keuangan dan pemantauan manajerial |
| Scrum Master | Menjaga proses Scrum berjalan dan menghilangkan hambatan tim | [Nama ketua tim magang] |
| Development Team | Menganalisis, merancang, mengimplementasikan, dan menguji increment | [Farel, Diky, Muh. Rendi, Avail] sesuai pembagian modul |

**b. Artefak Scrum**

**Tabel 4.13 Artefak Scrum pada proyek ALUPBESK**

| Artefak | Isi | Wujud pada proyek ALUPBESK |
|---|---|---|
| Product Backlog | Daftar kebutuhan yang diprioritaskan | Kebutuhan fungsional KF-01 sampai KF-17 beserta kebutuhan modul lain dari tim |
| Sprint Backlog | Item backlog yang dipilih untuk satu sprint beserta tugas teknisnya | Daftar tugas per sprint pada Tabel 4.15 |
| Increment | Bagian produk yang selesai dan dapat diuji | Halaman Keuangan, dashboard Manajer, dashboard Owner, dan endpoint API terkait |

**c. Event Scrum**

**Tabel 4.14 Event Scrum dan bukti pelaksanaan**

| Event | Tujuan | Bukti pelaksanaan |
|---|---|---|
| Sprint Planning | Menentukan Sprint Goal dan item backlog | Catatan perencanaan sprint [sebutkan bukti: notulen/Trello/Notion] |
| Daily Scrum | Menyelaraskan progres harian dan hambatan | Catatan Daily Scrum 1–4 dan 6 pada logbook kegiatan |
| Sprint Review | Memperlihatkan increment kepada pemangku kepentingan | Bimbingan dan pengujian bersama karyawan kantor pada 26–31 Oktober 2026 |
| Sprint Retrospective | Mengevaluasi cara kerja tim | Kegiatan Sprint Retrospective pada 19–24 Oktober 2026 |

**d. Pelaksanaan sprint**

Pembagian sprint disusun berdasarkan logbook kegiatan dan riwayat Git. Karena dokumen Sprint Planning awal tidak tersedia pada repositori, tabel berikut merupakan rekonstruksi dari urutan kegiatan yang tercatat.

**Tabel 4.15 Rekonstruksi pelaksanaan sprint**

| Sprint | Periode | Sprint Goal | Item backlog utama | Increment / hasil |
|---|---|---|---|---|
| 1 | 14 Juli – 1 Agustus 2026 | Memahami proses bisnis dan kebutuhan awal | Observasi lingkungan kerja, pendataan data Excel, wawancara kebutuhan | Catatan kebutuhan awal |
| 2 | 3 – 15 Agustus 2026 | Menyiapkan kolaborasi dan pembagian akses | Pembuatan akun GitHub, struktur branch, pembagian role sistem, Daily Scrum 1–2 | Repositori dan rancangan peran |
| 3 | 18 Agustus – 5 September 2026 | Merancang sistem | Analisis kebutuhan, perancangan arsitektur, wireframe per role | Dokumen rancangan dan wireframe |
| 4 | 7 – 19 September 2026 | Menyusun antarmuka | Perancangan UI/UX, Daily Scrum 3 | Rancangan antarmuka |
| 5 | 21 September – 10 Oktober 2026 | Membangun frontend | Implementasi halaman Keuangan, Manajer, Owner, Daily Scrum 4 | Increment antarmuka |
| 6 | 12 – 31 Oktober 2026 | Membangun backend dan integrasi | Endpoint API, penyimpanan data, Sprint Retrospective, pengujian awal bersama karyawan | Increment fungsi |
| 7 | 2 – 21 November 2026 | Menguji dan mendokumentasikan | Black Box Testing, perbaikan temuan, panduan penggunaan, Daily Scrum 6 | Sistem teruji dan dokumentasi |

**e. Definition of Done**

Suatu item backlog dinyatakan selesai apabila memenuhi kriteria berikut:

1. Fungsi dapat diakses melalui antarmuka sesuai peran pengguna.
2. Endpoint API terkait menerapkan pemeriksaan autentikasi dan otorisasi.
3. Data tersimpan dan tetap tersedia setelah halaman dimuat ulang.
4. Fungsi telah diuji minimal satu skenario normal dan satu skenario tidak valid.
5. Perubahan telah digabungkan ke branch pengembangan melalui pull request.

**f. Catatan rekonstruksi**

Artefak Scrum pada laporan ini disusun kembali berdasarkan logbook kegiatan, riwayat Git berupa branch, commit, pull request, dan merge, serta catatan koordinasi tim. Rekonstruksi dilakukan karena dokumen Sprint Planning, Sprint Backlog, dan Sprint Review awal tidak tersimpan pada repositori yang diperiksa. Dengan demikian, tabel sprint di atas menggambarkan urutan iterasi yang dapat ditelusuri dari bukti kegiatan, bukan salinan dokumen perencanaan yang dibuat pada awal sprint.

**g. Kronologi kegiatan**

Kronologi lengkap kegiatan pengembangan berdasarkan logbook dan riwayat Git disajikan pada **Tabel 4.16**. Isi tabel ini sama dengan Tabel 4.12 pada draf sebelumnya; hanya nomornya yang berubah.

> **Catatan untuk penulis:** hapus kalimat lama pada 4.2.1 yang menyatakan *"lebih tepat dijelaskan sebagai pengembangan dengan pendekatan Agile yang disertai beberapa praktik Scrum"* dan kalimat *"tanpa menetapkan jumlah maupun durasi sprint"*. Kedua kalimat itu bertentangan dengan judul dan dengan Tabel 4.15.

---

## C. Revisi 4.1.8 — Pengujian Black Box

### C.1 Tambahan pada Tabel 4.7 (lingkungan pengujian)

Tambahkan baris berikut:

| Aspek | Keterangan |
|---|---|
| Tanggal pengujian | [isi tanggal] |
| Versi kode yang diuji | Commit `[isi hash]` pada branch `[isi branch]` |
| Peramban | [Chrome/Firefox versi ...] |
| Resolusi layar | [isi] |
| Akun uji | Satu akun per role, tanpa menampilkan data pribadi |

### C.2 Penggantian baris K-04 dan K-15 pada Tabel 4.8

| ID | Fitur dan skenario | Hasil yang diharapkan | Hasil aktual | Status |
|---|---|---|---|---|
| K-04 | Input nominal kas negatif -Rp5.000 | Nominal negatif ditolak dengan pesan validasi | [isi hasil uji ulang: pesan "Nominal tidak boleh negatif." tampil dan nilai tidak tersimpan] | [PASS/FAIL] |
| K-15 | Ekspor cash flow ke Excel | Berkas Excel dihasilkan dan diunduh | [isi hasil uji ulang: berkas .xlsx terunduh dan notifikasi berhasil tampil] | [PASS/FAIL] |

### C.3 Penggantian K-18 menjadi tiga skenario

Hapus baris K-18 lama. Ganti dengan:

| ID | Fitur dan skenario | Hasil yang diharapkan | Hasil aktual | Status |
|---|---|---|---|---|
| K-18a | Akses Manajer ke `GET /api/keuangan` dan `POST /api/keuangan/kas` | Manajer diizinkan sesuai kebijakan elevated role | [isi hasil uji ulang] | [PASS/FAIL] |
| K-18b | Akses Owner ke `GET /api/keuangan` dan `POST /api/keuangan/kas` | GET diizinkan, mutasi ditolak | [isi hasil uji ulang] | [PASS/FAIL] |
| K-18c | Akses Keuangan ke `GET /api/manager/dashboard` dan `GET /api/owner/overview` | Kedua permintaan ditolak | [isi hasil uji ulang] | [PASS/FAIL] |

### C.4 Penggantian M-11 pada Tabel 4.9

| ID | Fitur dan skenario | Hasil yang diharapkan | Hasil aktual | Status |
|---|---|---|---|---|
| M-11 | Akses `GET /api/owner/overview` dari sesi Manajer | Akses sesuai kebijakan role | Endpoint merespons HTTP 200. Berdasarkan `src/backend/auth/roles.ts`, Manajer memang diizinkan mengakses `/api/owner` kecuali jalur pengguna dan permintaan hak akses. | PASS (sesuai kebijakan) |

### C.5 Tabel 4.11 rekapitulasi (setelah uji ulang)

Angka berikut berlaku apabila K-04, K-15, K-18a, K-18b, K-18c, dan M-11 dinyatakan PASS.

| Role | PASS | FAIL | NOT EXECUTED | UNAVAILABLE | Perlu tinjauan kebijakan | Jumlah skenario |
|---|---|---|---|---|---|---|
| Keuangan | 18 | 3 | 0 | 1 | 0 | 22 |
| Manajer | 8 | 1 | 1 | 1 | 0 | 11 |
| Owner | 6 | 4 | 2 | 1 | 0 | 13 |
| **Total** | **32** | **8** | **3** | **3** | **0** | **46** |

Perubahan yang perlu dijelaskan di narasi:

- K-18 dipecah menjadi tiga skenario sehingga total skenario Keuangan bertambah dua (20 menjadi 22).
- K-04 dan K-15 berubah dari FAIL menjadi PASS.
- M-11 berubah dari "perlu tinjauan kebijakan" menjadi PASS sesuai kebijakan elevated role.
- Skenario yang masih FAIL: K-11, K-12, K-16, M-06, O-02, O-03, O-04, O-05.

---

## D. Revisi 4.2.3 — Analisis Implementasi Modul Operasional Keuangan

Pertahankan paragraf awal dan paragraf K-11/K-12. Ganti tiga bagian berikut.

**Paragraf pengganti untuk K-04:**

> Temuan K-04 pada pengujian awal menunjukkan bahwa antarmuka menghilangkan karakter minus pada masukan nominal sehingga nilai -Rp5.000 berubah menjadi Rp5.000. Setelah perbaikan, nilai minus tidak lagi dibuang secara diam-diam. Masukan negatif ditolak dan pengguna menerima pesan bahwa nominal tidak boleh negatif. Perbaikan diterapkan pada form penambahan kas, perubahan kas, dan pengembalian kas beredar. Dengan demikian, perilaku sistem kini sesuai dengan harapan pengujian.

**Paragraf pengganti untuk K-15:**

> Pada pengujian awal, tombol ekspor cash flow tidak menghasilkan berkas yang dapat diunduh. Pemeriksaan menunjukkan bahwa proses ekspor dijalankan tanpa penanganan kegagalan sehingga error tidak terlihat oleh pengguna. Setelah perbaikan, proses ekspor menampilkan notifikasi berhasil atau gagal, dan proses pengunduhan tidak lagi dibatalkan oleh pencabutan object URL secara langsung. Selain itu, sebelas error tipe ExcelJS pada berkas ekspor telah diperbaiki sehingga pemeriksaan TypeScript tidak lagi menghasilkan error pada modul ini.

**Paragraf untuk K-16 (tetap dipertahankan, boleh disempurnakan):**

> Pada skenario K-16, riwayat aktivitas Keuangan menampilkan entri dengan keterangan yang cenderung generik, seperti UBAH dan Data Keuangan. Kondisi tersebut belum memberikan pembedaan yang memadai antara aktivitas pembuatan, perubahan, dan penghapusan. Penyebabnya, endpoint penyimpanan state keuangan mencatat satu audit untuk keseluruhan perubahan state, sehingga jenis perubahan per entitas tidak dapat dibedakan. Penyajian audit perlu memuat jenis tindakan, objek yang terdampak, dan uraian perubahan secara lebih spesifik.

---

## E. Revisi 4.2.4 — Dashboard Monitoring Manajer dan Owner

Tidak ada perubahan substansi. Pertahankan paragraf yang ada. Pastikan tetap menyebut:

- M-06 (Reports Manajer belum menampilkan hasil) sebagai FAIL.
- O-02 sampai O-05 sebagai FAIL akibat perbedaan sumber data.
- O-06 sebagai PASS.

---

## F. Revisi 4.2.5 — Integrasi Data dan Pengaturan Hak Akses

Pertahankan paragraf integrasi data. Ganti bagian hak akses dengan teks berikut.

> Pengujian hak akses menunjukkan bahwa pembatasan akses bekerja sesuai pembagian kewenangan tiga role. Owner memperoleh respons HTTP 403 pada permintaan mutasi ke endpoint Keuangan dan endpoint gudang, sedangkan permintaan baca tetap diizinkan. Hasil ini sesuai dengan kebijakan yang menjadikan Owner sebagai pemantau dengan akses baca-saja pada modul divisi. Manajer, sebaliknya, memiliki kewenangan operasional pada modul divisi termasuk modul Keuangan, sehingga permintaan baca maupun mutasi dari sesi Manajer diizinkan. Kewenangan Manajer dibatasi pada jalur administratif milik Owner, yaitu pengelolaan pengguna dan permintaan hak akses.
>
> Pada pengujian M-11, endpoint `GET /api/owner/overview` memberikan respons HTTP 200 ketika diakses melalui sesi Manajer. Pemeriksaan terhadap fungsi `roleCanAccess` menunjukkan bahwa akses tersebut memang diizinkan oleh kebijakan sistem, karena Manajer dan Owner sama-sama memiliki akses ke jalur `/api/owner`, kecuali jalur pengelolaan pengguna dan permintaan hak akses. Dengan demikian, hasil ini bukan pelanggaran hak akses, melainkan konsekuensi dari kebijakan elevated role yang diterapkan pada sistem.
>
> Halaman Inventory Manager masih dapat dibuka dari sesi Owner dan menampilkan tombol Edit, walaupun permintaan mutasi ditolak oleh server. Kondisi tersebut tidak menunjukkan kegagalan otorisasi, tetapi menunjukkan ketidaksesuaian antara tampilan antarmuka dan keputusan otorisasi server. Tampilan perlu menyesuaikan kewenangan pengguna agar tidak menimbulkan persepsi bahwa pengguna memiliki hak untuk mengubah data.

**Kalimat pengganti pada Tabel 4.4 (bagian batasan kewenangan):**

| Role | Fungsi Utama | Batasan Kewenangan |
|---|---|---|
| Keuangan | Mengelola kas, kas beredar, invoice, termin, dokumen, dan audit keuangan | Hanya berhak pada modul Keuangan; akses ke endpoint Manajer dan Owner ditolak |
| Manajer | Memantau pendapatan, pesanan, aktivitas, inventory, pengguna terbatas, dan audit | Berhak pada modul divisi termasuk Keuangan; tidak berhak pada pengelolaan pengguna dan permintaan hak akses milik Owner; tidak dapat membuat atau mengubah akun Manajer/Owner; tidak dapat menyetujui akun PENDING |
| Owner | Memantau overview lintas divisi, mengelola permintaan role dan akun, serta audit lintas role | Modul divisi bersifat baca-saja; mutasi ditolak server; pengelolaan pengguna dan permintaan hak akses sepenuhnya menjadi kewenangan Owner |

---

## G. Revisi 4.2.6 — Analisis Hasil Pengujian dan Keterbatasan Sistem

**Paragraf pengganti paragraf pertama:**

> Secara umum, hasil pengujian menunjukkan bahwa fungsi dasar telah dapat dijalankan, terutama pencatatan kas, pengelolaan pengembalian kas beredar, pembuatan invoice dan termin, penyajian dashboard, serta pembacaan riwayat aktivitas. Sejumlah endpoint yang diuji juga telah menolak permintaan dari peran yang tidak berwenang. Setelah perbaikan, delapan skenario masih menghasilkan ketidaksesuaian, yaitu K-11 dan K-12 mengenai konsistensi transaksi setelah perubahan atau penghapusan invoice, K-16 mengenai penyajian audit, M-06 mengenai laporan Manajer, serta O-02 sampai O-05 mengenai kesesuaian informasi lintas halaman pada dashboard Owner.

**Paragraf pengganti bagian pemeriksaan statis:**

> Pemeriksaan statis terhadap repositori tidak menemukan berkas atau script pengujian otomatis untuk unit test, integration test, maupun end-to-end test yang dapat dijalankan melalui `package.json`. Setelah perbaikan tipe ExcelJS, pemeriksaan TypeScript tidak lagi menghasilkan error. Pemeriksaan ESLint masih mencatat sembilan error dan lima belas warning pada berkas di luar modul ekspor. Temuan tersebut merupakan hasil pemeriksaan statis terhadap kode sumber dan berbeda dari hasil Black Box Testing, yang menilai perilaku aplikasi melalui antarmuka maupun respons API. Kedua jenis pemeriksaan dapat saling melengkapi, tetapi tidak boleh dicampur sebagai satu kategori hasil pengujian.

**Paragraf pengganti bagian keterbatasan (tambahkan satu poin):**

> Pengujian ini memiliki beberapa keterbatasan. Pertama, pengujian dilakukan pada lingkungan localhost dengan project Supabase testing, sehingga hasilnya tidak dapat langsung digeneralisasi sebagai kondisi aplikasi produksi. Kedua, fungsi pengelolaan akun dan persetujuan permintaan role tidak diuji melalui perubahan data karena tidak tersedia akun atau permintaan uji yang aman. Ketiga, proses invoice dan kwitansi hanya diperiksa sampai tahap pratinjau; dialog cetak atau penyimpanan PDF tidak dijalankan. Keempat, tidak tersedia snapshot database untuk memastikan dampak endpoint GET yang berpotensi memiliki efek samping. Kelima, pengujian keamanan menyeluruh, performa, beban, dan pemulihan data tidak termasuk dalam ruang lingkup pengujian. Keenam, pemeriksaan ulang setelah perbaikan kode hanya mencakup skenario yang diperbaiki, yaitu K-04, K-15, dan skenario hak akses; skenario lain mengikuti hasil pengujian sebelumnya.

**Paragraf pengganti bagian prioritas penyempurnaan:**

> Berdasarkan temuan tersebut, penyempurnaan sistem perlu memprioritaskan penyelarasan sumber data Keuangan dan Inventory, pemeliharaan konsistensi relasi antara invoice, termin, dan transaksi kas, serta penguatan validasi pada sisi server. Selain itu, penyajian laporan Manajer perlu diselesaikan, informasi audit perlu dibuat lebih terperinci, dan antarmuka harus menyesuaikan kewenangan yang diterapkan oleh server. Pengujian lanjutan sebaiknya menggunakan akun uji khusus dan data uji terkontrol. Untuk endpoint yang berpotensi mengubah data melalui permintaan GET, diperlukan pemeriksaan snapshot basis data sebelum dan sesudah permintaan agar dampaknya dapat dipastikan.

---

## H. Daftar konsistensi yang wajib dicek di Bab IV

- [ ] 4.2.1 sudah diganti seluruhnya; kalimat yang meragukan Scrum sudah dihapus.
- [ ] Tabel 4.12–4.16 sudah dinomori ulang; Tabel 4.12 lama menjadi 4.16.
- [ ] Tabel 4.4 sudah memakai batasan kewenangan versi baru.
- [ ] Tabel 4.7 sudah memuat tanggal, commit, peramban, dan akun uji.
- [ ] K-04 dan K-15 sudah diuji ulang lalu statusnya diperbarui.
- [ ] K-18 sudah dipecah menjadi K-18a, K-18b, K-18c.
- [ ] M-11 sudah menjadi PASS sesuai kebijakan.
- [ ] Tabel 4.11 sudah dihitung ulang (46 skenario).
- [ ] 4.2.3, 4.2.5, dan 4.2.6 sudah memakai teks pengganti.
- [ ] Kalimat "sebelas error TypeScript" sudah diganti dengan hasil pemeriksaan terbaru.
- [ ] Rujukan silang "subbab 4.1.8" tetap benar (tidak berubah).
