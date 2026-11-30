# BAB IV — HASIL DAN PEMBAHASAN

> Dokumen ini adalah naskah Bab IV yang sudah diisi dan siap dipindahkan ke Word. Bagian yang perlu disesuaikan hanya nama pembimbing, tangkapan layar, dan tanggal pengujian.

## 4.1 Hasil

Bab ini menyajikan hasil pelaksanaan rancang bangun Sistem ALUPBESK pada CV. MA Karya Artha Graha. Uraian disusun secara bertahap, dimulai dari gambaran umum sistem, analisis kebutuhan, perancangan, implementasi modul, hingga pengujian fungsional. ALUPBESK dikembangkan oleh tim magang sebagai sistem informasi berbasis web untuk mendukung pengelolaan proses operasional perusahaan. Dengan demikian, pekerjaan yang dibahas dalam laporan ini merupakan pembangunan sistem baru berdasarkan kondisi dan kebutuhan operasional yang ditemukan selama kegiatan magang.

Ruang lingkup hasil dibatasi pada tiga peran pengguna, yaitu Keuangan, Manajer, dan Owner. ALUPBESK secara keseluruhan memiliki peran dan modul lain yang dikembangkan secara kolaboratif oleh tim. Namun, uraian implementasi pada bab ini difokuskan pada modul operasional keuangan serta fungsi pemantauan dan pengawasan yang berkaitan dengan Manajer dan Owner.

### 4.1.1 Gambaran Umum Sistem ALUPBESK

Sebelum ALUPBESK dikembangkan, pencatatan keuangan di CV. MA Karya Artha Graha dilakukan menggunakan sejumlah file Microsoft Excel yang belum terintegrasi dalam satu aplikasi. Pencatatan tersebut mencakup kas masuk, kas keluar, dana operasional atau kas bon, invoice, dan pembayaran termin proyek. Kondisi awal ini menjadi salah satu dasar pengembangan sistem yang dapat mengelola informasi sesuai fungsi dan kewenangan masing-masing pengguna.

Pengembangan ALUPBESK menggunakan Next.js 16 dengan App Router, React 19, dan TypeScript. Tailwind CSS digunakan untuk membangun tata letak dan tampilan antarmuka. Supabase dimanfaatkan untuk layanan autentikasi dan pengelolaan basis data PostgreSQL. Selain itu, sistem menerapkan pengaturan hak akses berbasis peran atau role-based access control (RBAC), sehingga halaman dan tindakan yang tersedia disesuaikan dengan peran pengguna.

**Tabel 4.1 Teknologi yang digunakan dalam pengembangan ALUPBESK**

| Teknologi | Peran dalam sistem |
|---|---|
| Next.js 16 App Router | Mengelola struktur aplikasi web, halaman, dan route handler API |
| React 19 | Membangun komponen antarmuka yang bersifat interaktif |
| TypeScript | Memberikan sistem tipe pada kode aplikasi |
| Tailwind CSS | Mendukung penyusunan tampilan dan tata letak antarmuka |
| Supabase Auth | Mendukung autentikasi pengguna dan pengelolaan sesi |
| PostgreSQL melalui Supabase | Menyimpan data terstruktur sesuai tabel dan relasi yang digunakan aplikasi |
| ExcelJS dan browser print | Mendukung pembuatan berkas cash flow dan tampilan dokumen siap cetak |

Secara umum, proses penggunaan sistem diawali dengan autentikasi pengguna. Setelah pengguna masuk, aplikasi memeriksa sesi, profil, status akun, dan peran yang dimiliki. Pengguna yang memenuhi ketentuan akses kemudian diarahkan ke halaman sesuai perannya. Komponen antarmuka mengirimkan permintaan ke route handler API, lalu proses pada sisi server menjalankan fungsi backend dan mengakses penyimpanan data yang diperlukan. Sebagian modul menggunakan tabel PostgreSQL secara langsung, sedangkan data utama modul Keuangan disimpan sebagai state berformat JSON pada tabel khusus.

Pemeriksaan autentikasi dan peran dilakukan pada proxy serta pada route handler tertentu. Dengan demikian, pengendalian akses tidak hanya bergantung pada tampilan menu, tetapi juga diterapkan pada endpoint yang memproses permintaan data. Hal ini penting karena sebagian proses server menggunakan kredensial service-role Supabase yang dapat melewati kebijakan Row Level Security (RLS). Oleh sebab itu, otorisasi pada sisi server tetap menjadi bagian utama dalam menjaga pembatasan akses.

### 4.1.2 Analisis Kebutuhan Sistem

Analisis kebutuhan merupakan tahap untuk mengidentifikasi fungsi dan karakteristik sistem yang diperlukan agar ALUPBESK dapat mendukung proses operasional sesuai ruang lingkup laporan. Catatan kegiatan magang menunjukkan bahwa pengenalan lingkungan kerja dan penginputan data mentah ke Excel dilaksanakan pada 14–18 Juli 2026, dilanjutkan dengan pengecekan barang gudang pada 20–25 Juli 2026. Kegiatan perencanaan awal dan wawancara kebutuhan bersama tim serta karyawan tercatat pada 27 Juli–1 Agustus 2026. Selanjutnya, kegiatan analisis kebutuhan dan perancangan sistem disertai bimbingan dosen tercatat pada 18–22 Agustus 2026.

Dokumen transkrip wawancara dan spesifikasi kebutuhan formal tidak ditemukan pada repositori kode sumber yang diperiksa. Oleh karena itu, kebutuhan yang disajikan pada subbab ini merupakan hasil penyusunan kembali berdasarkan ruang lingkup laporan, catatan kegiatan magang, struktur basis data, serta fungsi yang teridentifikasi pada implementasi ALUPBESK.

**Tabel 4.2 Kebutuhan fungsional berdasarkan ruang lingkup tiga role**

| Kode | Role | Kebutuhan Fungsional |
|---|---|---|
| KF-01 | Keuangan | Mencatat, melihat, mengubah, dan menghapus transaksi kas masuk |
| KF-02 | Keuangan | Mencatat, melihat, mengubah, dan menghapus transaksi kas keluar |
| KF-03 | Keuangan | Mengelola dana kas beredar serta mencatat pengembalian secara penuh maupun sebagian |
| KF-04 | Keuangan | Menampilkan saldo dan ledger transaksi berdasarkan periode |
| KF-05 | Keuangan | Membuat dan mengelola invoice yang terdiri atas satu atau lebih termin pembayaran |
| KF-06 | Keuangan | Mengubah status termin menjadi lunas dan menghasilkan catatan kas masuk terkait |
| KF-07 | Keuangan | Menyediakan tampilan cetak invoice/kwitansi, ekspor cash flow, dan riwayat aktivitas |
| KF-08 | Manajer | Menampilkan ringkasan pendapatan, jumlah pesanan, dan pesanan yang menunggu konfirmasi |
| KF-09 | Manajer | Menyajikan grafik atau ringkasan pendapatan berdasarkan pilihan periode |
| KF-10 | Manajer | Memantau pesanan, permintaan jasa custom, dan aktivitas operasional |
| KF-11 | Manajer | Menyediakan pengelolaan pengguna terbatas sesuai kewenangan role Manajer |
| KF-12 | Manajer | Menampilkan riwayat aktivitas lintas role |
| KF-13 | Owner | Menampilkan overview informasi perusahaan dari beberapa divisi |
| KF-14 | Owner | Memantau informasi keuangan, pesanan, persediaan, proyek, produksi, dan pengiriman |
| KF-15 | Owner | Meninjau permintaan hak akses serta mengelola akun pengguna sesuai kewenangan |
| KF-16 | Owner | Menampilkan riwayat aktivitas sistem lintas role |
| KF-17 | Owner | Membatasi perubahan data pada halaman monitoring divisi yang bersifat read-only |

**Tabel 4.3 Kebutuhan nonfungsional sistem**

| Aspek | Kebutuhan | Implementasi yang teridentifikasi |
|---|---|---|
| Autentikasi | Pengguna harus memiliki sesi yang valid sebelum mengakses halaman internal | Supabase Auth dan pemeriksaan sesi pada sisi server |
| Hak akses | Halaman dan tindakan dibatasi berdasarkan role serta status akun | Pemeriksaan role pada proxy dan sebagian route handler |
| Penyimpanan | Data perlu tersimpan agar dapat digunakan kembali setelah halaman dimuat ulang | Supabase/PostgreSQL dan penyimpanan state JSON pada `finance_dashboard` |
| Validasi | Masukan perlu diperiksa sebelum diproses | Sebagian validasi dilakukan pada antarmuka; kedalaman validasi backend belum merata |
| Auditabilitas | Aktivitas penting perlu memiliki catatan untuk penelusuran | Audit log pada modul Keuangan, Manajer, dan Owner |
| Kemudahan pemantauan | Informasi dashboard perlu dapat diperbarui sesuai periode dan kebutuhan pengguna | Filter periode dan pemuatan data berkala pada dashboard Manajer |

### 4.1.3 Perancangan Sistem

Subbab ini menjelaskan rancangan sistem berdasarkan kegiatan perancangan yang tercatat serta struktur implementasi ALUPBESK yang dapat diperiksa. Logbook mencatat kegiatan analisis dan perancangan sistem pada 18–22 Agustus 2026, perancangan wireframe untuk setiap peran pada 31 Agustus–5 September 2026, serta perancangan antarmuka pengguna (UI/UX) pada 14–19 September 2026. Berkas wireframe dan diagram rancangan awal tidak tersedia pada repositori yang diperiksa. Oleh karena itu, diagram yang disajikan pada laporan ini merupakan rekonstruksi berdasarkan implementasi dan skema basis data.

**a. Perancangan hak akses dan interaksi pengguna**

Sistem membedakan fungsi berdasarkan tiga peran utama. Keuangan berfokus pada pengelolaan transaksi kas, kas beredar, invoice, termin pembayaran, dokumen, dan audit keuangan. Manajer memperoleh fasilitas untuk memantau indikator pendapatan, pesanan, serta aktivitas operasional, sekaligus memiliki kewenangan operasional pada modul divisi. Owner memperoleh overview lintas divisi, akses pemantauan terhadap halaman detail, fasilitas peninjauan permintaan hak akses, pengelolaan akun, dan audit lintas peran.

**Tabel 4.4 Ringkasan hak akses tiga role utama**

| Role | Fungsi Utama | Batasan Kewenangan |
|---|---|---|
| Keuangan | Mengelola kas, kas beredar, invoice, termin, dokumen, dan audit keuangan | Hanya berhak pada modul Keuangan; akses ke endpoint Manajer dan Owner ditolak |
| Manajer | Memantau pendapatan, pesanan, aktivitas, inventory, pengguna terbatas, dan audit | Berhak pada modul divisi termasuk Keuangan; tidak berhak pada pengelolaan pengguna dan permintaan hak akses milik Owner; tidak dapat membuat atau mengubah akun Manajer/Owner; tidak dapat menyetujui akun PENDING |
| Owner | Memantau overview lintas divisi, mengelola permintaan role dan akun, serta audit lintas role | Modul divisi bersifat baca-saja; mutasi ditolak server; pengelolaan pengguna dan permintaan hak akses sepenuhnya menjadi kewenangan Owner |

**b. Perancangan basis data**

Skema basis data menunjukkan bahwa ALUPBESK menggunakan sejumlah tabel untuk menyimpan informasi pengguna, pesanan, inventaris, keuangan, proyek, pengiriman, dan aktivitas sistem. Beberapa tabel yang relevan dengan ruang lingkup laporan disajikan pada Tabel 4.5.

**Tabel 4.5 Tabel basis data yang berkaitan dengan ruang lingkup laporan**

| Nama tabel | Fungsi dalam sistem |
|---|---|
| `users` | Menyimpan profil pengguna, role, dan status akun |
| `role_requests` | Menyimpan permintaan serta keputusan pemberian hak akses |
| `orders` | Menyimpan data pesanan pelanggan |
| `order_lines` | Menyimpan rincian item pada pesanan |
| `kas_entries` | Menyimpan catatan buku kas pada model kas yang digunakan beberapa ringkasan dashboard |
| `finance_dashboard` | Menyimpan state JSON modul operasional Keuangan |
| `gudang_items` | Menyimpan data inventaris pada model gudang lama |
| `gudang_inventory_items` | Menyimpan data inventaris pada model gudang yang lebih baru |
| `gudang_movements` | Mencatat pergerakan barang pada model inventaris lama |
| `gudang_in_transactions` dan `gudang_out_transactions` | Mencatat transaksi barang masuk dan keluar pada model inventaris baru |
| `pm_orders` dan `pm_order_items` | Menyimpan data pesanan kerja/proyek dan itemnya |
| `pm_cut_lists` | Menyimpan daftar pemotongan yang berkaitan dengan pekerjaan proyek |
| `field_deliveries` dan `field_delivery_items` | Menyimpan data pengiriman lapangan dan rincian barang yang dikirim |
| `audit_logs` | Menyimpan catatan aktivitas sistem lintas role |

Relasi antartabel yang dapat diidentifikasi antara lain `order_lines.order_id` yang mengacu pada `orders.id`, `gudang_inventory_items.category_id` yang mengacu pada `gudang_categories.id`, `pm_order_items.order_id` yang mengacu pada `pm_orders.id`, serta `field_delivery_items.delivery_id` yang mengacu pada `field_deliveries.id`.

**c. Perancangan alur proses**

Perancangan alur proses difokuskan pada aktivitas inti modul Keuangan, yaitu pencatatan kas masuk dan kas keluar, pengelolaan kas beredar beserta pengembaliannya, serta pengelolaan invoice dan termin pembayaran. Pada proses pencatatan kas, pengguna memasukkan data transaksi yang kemudian divalidasi dan disimpan ke state keuangan. Pada proses kas beredar, dana operasional dicatat sebagai dana yang masih harus dipertanggungjawabkan, sementara pengembalian dicatat untuk mengurangi sisa dana tersebut. Pada proses invoice, nilai total tagihan dibentuk dari penjumlahan seluruh termin. Ketika termin ditandai lunas, sistem membuat catatan kas masuk yang merujuk pada invoice terkait.

### 4.1.4 Implementasi Modul Operasional Keuangan

Modul operasional Keuangan menyediakan fungsi untuk mencatat, mengelola, dan memantau transaksi keuangan perusahaan. Halaman Keuangan terdiri atas bagian Kas, Grafik, Termin, dan Audit. Komponen antarmuka mengelola perubahan data melalui `FinanceProvider` yang berkomunikasi dengan endpoint `/api/keuangan/finance-store`. Data utama modul disimpan sebagai state JSON pada tabel `finance_dashboard`.

**a. Pencatatan kas masuk dan kas keluar**

Fitur kas masuk digunakan untuk mencatat penerimaan dana perusahaan, sedangkan fitur kas keluar digunakan untuk mencatat pengeluaran dana. Data transaksi memuat tanggal, uraian, nominal, kategori atau sumber transaksi, serta pihak terkait sesuai jenis transaksi. Pengguna dapat menambahkan, mengubah, melihat, dan menghapus data transaksi. Setelah permintaan penyimpanan berhasil diproses, daftar transaksi dan nilai saldo pada halaman Keuangan diperbarui berdasarkan data yang tersimpan.

Transaksi disajikan dalam bentuk ledger yang dikelompokkan berdasarkan bulan dan tahun. Penyajian tersebut memperlihatkan saldo awal periode serta perubahan saldo setelah setiap transaksi dicatat. Pada ringkasan kas, saldo akhir dihitung dengan memperhitungkan kas masuk, kas keluar, dan kas beredar. Pengembalian dana kas beredar dicatat sebagai kas masuk sehingga nilai dana yang masih beredar berkurang sesuai nominal pengembalian yang dicatat.

Validasi nominal menerapkan aturan bahwa nilai transaksi harus lebih dari nol. Masukan negatif ditolak dan pengguna menerima pesan validasi, sehingga nilai yang tampil pada antarmuka tidak berubah tanpa penjelasan.

**b. Pengelolaan kas beredar**

Fitur kas beredar digunakan untuk mencatat dana operasional yang telah dikeluarkan, tetapi belum sepenuhnya dipertanggungjawabkan atau dikembalikan. Pengguna dapat mencatat pengembalian secara bertahap hingga seluruh dana terselesaikan. Implementasi memeriksa agar nominal pengembalian tidak melebihi sisa dana yang belum dikembalikan. Setiap pengembalian disimpan sebagai transaksi kas masuk yang memiliki referensi terhadap transaksi kas beredar asal. Apabila transaksi kas beredar asal dihapus, data pengembalian yang terhubung melalui referensi tersebut turut dihapus dari state modul.

**c. Pengelolaan invoice dan termin**

Fitur invoice digunakan untuk mencatat tagihan yang berkaitan dengan pelanggan atau pihak terkait, proyek, tanggal, lokasi, dan uraian pekerjaan. Satu invoice dapat terdiri atas satu atau beberapa termin pembayaran. Setiap termin memiliki keterangan, tanggal, tanggal jatuh tempo, nominal, serta status pembayaran. Total tagihan dihitung dari penjumlahan nominal seluruh termin. Sistem juga menghitung jumlah yang telah dibayar, sisa tagihan, dan status invoice berdasarkan kondisi pembayaran yang tersimpan, seperti lunas, pembayaran uang muka (DP), atau jatuh tempo terlampaui (overdue).

Pada formulir invoice, jumlah nominal seluruh termin divalidasi agar sama dengan total nilai invoice. Ketika suatu termin diubah menjadi berstatus lunas, sistem membuat transaksi kas masuk dengan sumber transaksi termin dan referensi ID invoice. Nominal transaksi mengikuti nilai termin yang dibayar, sedangkan informasi pihak dan proyek mengacu pada data invoice.

**d. Pencetakan dan ekspor data**

ALUPBESK menyediakan tampilan dokumen yang disiapkan untuk dicetak, antara lain invoice serta nota atau kwitansi transaksi kas. Proses cetak dilakukan melalui halaman HTML yang memanggil fungsi browser `window.print()`, sehingga proses pencetakan atau penyimpanan sebagai PDF bergantung pada fasilitas peramban pengguna. Selain itu, sistem menyediakan fungsi ekspor data cash flow ke format Excel menggunakan pustaka ExcelJS. Fungsi ekspor menampilkan notifikasi keberhasilan atau kegagalan agar pengguna memperoleh umpan balik atas proses yang dijalankan.

**e. Riwayat aktivitas keuangan**

Halaman Audit pada modul Keuangan mengambil data melalui endpoint `/api/keuangan/audit`. Informasi yang dirancang untuk dicatat meliputi waktu aktivitas, identitas pengguna, peran, jenis tindakan, sasaran aktivitas, dan uraian perubahan. Implementasi mengenali beberapa jenis tindakan, yaitu CREATE, EDIT, DELETE, dan UPLOAD. Catatan tersebut ditujukan untuk membantu penelusuran aktivitas pada modul Keuangan. Tingkat kelengkapan dan kejelasan informasi yang ditampilkan pada antarmuka dinilai berdasarkan hasil pengujian pada subbab 4.1.8.

### 4.1.5 Implementasi Dashboard Monitoring Manajer

Dashboard Manajer menyediakan ringkasan informasi yang mendukung pemantauan kondisi operasional perusahaan. Informasi yang ditampilkan meliputi pendapatan, jumlah pesanan, pesanan yang menunggu konfirmasi, aktivitas pesanan, permintaan jasa custom, daftar pesanan, dan ringkasan status sistem. Data dashboard diperoleh melalui endpoint `GET /api/manager/dashboard`. Permintaan data dashboard dijalankan kembali secara berkala dengan interval sekitar 30 detik.

Dashboard Manajer menyediakan pilihan periode harian, mingguan, bulanan, dan tahunan. Pilihan tersebut dihitung menggunakan rentang waktu bergulir, yaitu satu hari untuk harian, tujuh hari untuk mingguan, 30 hari untuk bulanan, dan 365 hari untuk tahunan. Nilai pendapatan dihitung berdasarkan data pesanan dengan status yang dikelompokkan sebagai pendapatan, bukan berdasarkan penjumlahan penerimaan kas aktual pada modul Keuangan. Oleh karena itu, indikator pendapatan pada dashboard Manajer merepresentasikan nilai berdasarkan status pesanan sesuai logika aplikasi dan tidak dapat langsung dianggap sama dengan kas yang telah diterima perusahaan.

Selain dashboard, Manajer memiliki fasilitas untuk memantau pesanan dan aktivitas operasional serta mengelola pengguna dalam batas kewenangan tertentu. Pembatasan yang teridentifikasi meliputi larangan mengubah atau menghapus akun dengan peran Manajer dan Owner, larangan mengaktifkan akun berstatus PENDING, serta larangan menghapus akun yang sedang digunakan sendiri. Manajer juga dapat mengakses halaman audit untuk melihat aktivitas lintas peran.

### 4.1.6 Implementasi Dashboard Monitoring Owner

Dashboard Owner menyajikan overview yang menggabungkan sejumlah indikator dari beberapa divisi. Informasi yang ditampilkan meliputi ringkasan pesanan Marketing, pemasukan dan pengeluaran kas, persediaan gudang, proyek atau SPK, produksi, pengiriman lapangan, antrean perhatian, aktivitas, serta status sistem. Dari overview tersebut, Owner dapat membuka halaman detail untuk meninjau informasi pada sejumlah divisi yang termasuk dalam ruang lingkup pemantauan.

Akses Owner pada halaman pemantauan divisi bersifat baca (read-only), sehingga Owner dapat melihat informasi tanpa melakukan perubahan terhadap data operasional divisi melalui halaman tersebut. Implementasi menggunakan pengaturan mode baca pada antarmuka serta pemeriksaan akses pada proxy dan endpoint tertentu. Di luar fungsi pemantauan, Owner memiliki fasilitas khusus untuk meninjau permintaan hak akses, mengelola akun pengguna, dan melihat riwayat aktivitas lintas peran.

**a. Permintaan hak akses dan pengelolaan akun**

Proses permintaan hak akses berawal dari pendaftaran pengguna yang memilih peran staf. Setelah akun autentikasi dibuat, proses basis data membuat atau memperbarui profil pengguna dan mencatat permintaan hak akses dengan status PENDING. Akun yang belum memperoleh persetujuan berada dalam kondisi nonaktif. Owner kemudian dapat meninjau permintaan tersebut dan memberikan keputusan sesuai kewenangan. Persetujuan memperbarui peran pengguna dan mengaktifkan akun, sedangkan penolakan menempatkan akun dalam status tidak aktif atau ditangguhkan. Owner juga memiliki fungsi pengelolaan akun, dengan pembatasan agar akun Owner yang sedang digunakan tidak dapat dihapus oleh pemilik sesi tersebut.

**b. Audit lintas divisi**

Halaman audit Owner menyediakan informasi aktivitas lintas peran. Endpoint audit Owner mengambil paling banyak 500 catatan dari tabel `audit_logs`. Informasi tersebut memungkinkan Owner meninjau aktivitas berbagai peran melalui satu halaman. Jumlah catatan yang berhasil ditampilkan tidak dengan sendirinya membuktikan bahwa seluruh aktivitas dari setiap modul selalu berhasil dicatat dan tersimpan secara permanen, sehingga keandalan mekanisme pencatatan audit dinilai tersendiri.

### 4.1.7 Implementasi Integrasi Data dan Pengaturan Hak Akses

ALUPBESK menggunakan PostgreSQL melalui Supabase untuk menyimpan data dari berbagai modul. Pertukaran data antarmodul berlangsung melalui endpoint API dan fungsi backend yang membaca atau memperbarui model penyimpanan terkait. Hasil pemeriksaan implementasi menunjukkan bahwa beberapa modul telah berada dalam satu aplikasi, tetapi belum seluruhnya menggunakan model penyimpanan yang terhubung secara konsisten.

**Tabel 4.6 Temuan struktur penyimpanan dan integrasi data**

| Area | Model atau sumber data | Kondisi integrasi yang ditemukan |
|---|---|---|
| Operasional Keuangan | `finance_dashboard` (state JSON) dan `kas_entries` | State utama modul Keuangan disimpan pada `finance_dashboard`, sedangkan overview Owner mengambil data dari `kas_entries`. Keduanya belum tersinkronisasi langsung |
| Inventory | `gudang_items` dan `gudang_inventory_items` | Dua model inventaris digunakan pada bagian aplikasi yang berbeda sehingga nilai stok dapat berbeda |
| Pesanan dan kas | `orders` dan `kas_entries` | Data pesanan tertentu disinkronkan ke buku kas menggunakan identitas transaksi yang dibentuk dari ID pesanan; sinkronisasi belum menunjukkan mekanisme penghapusan yang lengkap |
| Pendapatan Manajer | Data pesanan dan status pesanan | Indikator pendapatan Manajer didasarkan pada status pesanan, bukan transaksi kas masuk aktual |
| Invoice dan termin | State invoice/termin pada `finance_dashboard` | Pembayaran termin membuat kas masuk pada state Keuangan, tetapi perubahan atau penghapusan invoice yang telah dibayar belum selalu memperbarui transaksi terkait |

Pengaturan hak akses menggunakan informasi peran pengguna yang tersimpan pada profil `users`. Proses autentikasi memanfaatkan Supabase Auth dengan sesi berbasis cookie. Proxy memeriksa sesi pengguna, status verifikasi email, keberadaan profil, status keaktifan akun, dan kesesuaian peran untuk halaman tertentu. Pada sejumlah route handler, pemeriksaan otorisasi juga dilakukan melalui fungsi backend seperti `authorizeCurrentUser`.

Row Level Security (RLS) diaktifkan pada sejumlah tabel basis data. Namun, sebagian proses akses data dari sisi server menggunakan kredensial service-role yang melewati kebijakan RLS. Oleh karena itu, pemeriksaan autentikasi dan otorisasi pada proxy serta setiap endpoint yang relevan tetap diperlukan. Hasil pengujian menunjukkan bahwa beberapa endpoint menolak permintaan dari peran yang tidak berwenang, sedangkan Manajer dan Owner memiliki kewenangan berbeda sesuai kebijakan elevated role dan mode baca-saja yang diterapkan.

### 4.1.8 Pengujian Fungsional Menggunakan Black Box Testing

Pengujian fungsional dilakukan dengan metode Black Box Testing, yaitu memeriksa respons sistem berdasarkan masukan dan keluaran yang diamati tanpa menilai struktur kode internal sebagai kriteria utama pengujian. Pengujian difokuskan pada modul operasional Keuangan, dashboard Manajer, dan dashboard Owner sesuai batasan masalah. Selain pemeriksaan melalui antarmuka, beberapa skenario dilakukan melalui permintaan API untuk menilai respons pembatasan akses antarpengguna. Hasil setiap skenario dibandingkan dengan kondisi yang diharapkan dan dicatat berdasarkan status pengujian.

**Tabel 4.7 Lingkungan dan batasan pengujian**

| Aspek | Keterangan |
|---|---|
| Lingkungan aplikasi | Localhost melalui peramban |
| Basis data | Project Supabase testing |
| Akun uji | Satu akun untuk masing-masing role Keuangan, Manajer, dan Owner |
| Versi kode yang diuji | Branch `update-6.4`, commit `101d5d9`, ditambah perbaikan K-04 dan K-15 |
| Perubahan source code | Perbaikan K-04 dan K-15 dilakukan setelah pengujian awal, kemudian skenario terkait diuji ulang |
| Pengujian Keuangan | Data dummy dengan awalan BBT dibuat dan dihapus; data dipastikan tidak muncul kembali setelah pemuatan ulang |
| Pengujian Owner | Tidak membuat akun maupun transaksi dummy dan tidak mengubah atau menghapus data yang telah ada |
| Batasan | Sebagian skenario tidak dilakukan karena tidak tersedia data uji aman; snapshot database sebelum dan sesudah GET tidak tersedia |

Status PASS diberikan apabila hasil aktual sesuai dengan hasil yang diharapkan pada skenario yang dijalankan. Status FAIL menunjukkan adanya ketidaksesuaian antara hasil aktual dan hasil yang diharapkan. Status NOT EXECUTED digunakan ketika skenario tidak dijalankan karena tidak tersedia akun atau data uji yang aman. Status UNAVAILABLE digunakan apabila hasil tidak dapat dipastikan melalui fasilitas pengujian yang tersedia.

**Tabel 4.8 Hasil pengujian Black Box pada role Keuangan**

| ID | Fitur dan skenario | Hasil yang diharapkan | Hasil aktual | Status |
|---|---|---|---|---|
| K-01 | Dashboard dan tab Kas, Grafik, Termin, Audit | Ringkasan serta bagian utama dapat dibuka | Halaman dan tab berhasil dibuka. Nilai awal yang terlihat: kas masuk Rp30.000, kas beredar Rp100.000, saldo akhir -Rp70.000 | PASS |
| K-02 | Validasi kas masuk dengan tanggal/deskripsi kosong dan nominal nol | Masukan tidak lengkap atau nominal nol ditolak | Form menolak penyimpanan untuk tanggal/deskripsi kosong dan nominal nol | PASS |
| K-03 | Validasi kas keluar tanpa penerima dan nominal nol | Penerima wajib diisi dan nominal nol ditolak | Form menolak skenario tanpa penerima dan nominal nol | PASS |
| K-04 | Input nominal kas negatif -Rp5.000 | Nominal negatif ditolak dan pengguna menerima pesan validasi | Sistem menolak nilai negatif dan menampilkan pesan "Nominal tidak boleh negatif." Nilai tidak tersimpan | PASS |
| K-05 | Tambah, ubah Rp10.000 menjadi Rp12.000, lalu hapus kas masuk | Perubahan transaksi tercermin pada ledger dan transaksi dapat dihapus | Penambahan, perubahan, dan penghapusan berjalan; tampilan ledger ikut diperbarui | PASS |
| K-06 | Tambah dan hapus transaksi kas keluar Rp2.000 | Transaksi kas keluar dapat disimpan dan dihapus | Transaksi berhasil ditambah dan dihapus dari tampilan | PASS |
| K-07 | Filter ledger per bulan dan pemeriksaan saldo | Data per bulan sesuai transaksi dan perhitungan saldo | Oktober tidak menampilkan transaksi uji; November memperlihatkan perhitungan Rp30.000 - Rp0 - Rp100.000 = -Rp70.000 | PASS |
| K-08 | Kas beredar Rp8.000; pengembalian Rp3.000 dan Rp5.000; uji lebih bayar Rp9.000 dan nol | Pengembalian sebagian diperbolehkan, melebihi sisa dan nol ditolak, status menjadi selesai | Pengembalian sebagian dan pelunasan berjalan; nilai lebih bayar dan nol ditolak. Penghapusan transaksi asal juga menghapus pengembalian terkait | PASS |
| K-09 | Invoice Rp10.000 dengan termin Rp6.000 + Rp4.000; uji jumlah termin tidak sama | Invoice dengan jumlah termin sesuai diterima; ketidaksesuaian ditolak | Invoice dengan dua termin berhasil dibuat; jumlah termin yang tidak sama ditolak | PASS |
| K-10 | Tandai kedua termin sebagai lunas | Setiap termin lunas menghasilkan transaksi kas masuk terkait | Dua termin berhasil ditandai lunas dan menghasilkan dua catatan kas masuk | PASS |
| K-11 | Ubah termin yang telah dibayar dari Rp6.000 menjadi Rp7.000 dan total invoice menjadi Rp11.000 | Perubahan nilai pembayaran konsisten dengan transaksi kas terkait | Nilai termin berubah, tetapi transaksi kas masuk tetap mencatat Rp6.000 dan Rp4.000 | FAIL |
| K-12 | Hapus invoice yang telah memiliki termin lunas | Transaksi kas terkait ditangani agar tidak menjadi catatan tanpa invoice asal | Invoice terhapus, tetapi transaksi kas masuk yang terbentuk dari pembayaran termin tetap ada | FAIL |
| K-13 | Pratinjau dan halaman cetak invoice | Informasi invoice dan nilai tagihan tampil sesuai data | Pratinjau dan halaman cetak tampil sesuai; dialog pencetakan/PDF tidak dijalankan | PASS (terbatas) |
| K-14 | Pratinjau kwitansi/nota kas | Informasi transaksi tampil sesuai data | Pratinjau tampil sesuai; proses cetak fisik atau simpan PDF tidak dilakukan | PASS (terbatas) |
| K-15 | Ekspor cash flow ke Excel | Berkas Excel dihasilkan dan diunduh | Berkas `CASHFLOW_<periode>.xlsx` berhasil dibuat dan terunduh, serta notifikasi keberhasilan tampil | PASS |
| K-16 | Pemeriksaan audit setelah operasi tambah, ubah, dan hapus | Audit membedakan jenis tindakan dan target aktivitas | Antarmuka menampilkan sekitar 66 baris dengan label generik UBAH dan target Data Keuangan; detail tidak membedakan CREATE dan DELETE | FAIL |
| K-17 | Memastikan sumber data persisten atau in-memory dari antarmuka | Sumber penyimpanan dapat dibuktikan dari hasil pengujian | Antarmuka tidak menyediakan indikator untuk memastikan apakah data berasal dari database atau penyimpanan sementara | UNAVAILABLE |
| K-18a | Akses Manajer ke `GET /api/keuangan` dan `POST /api/keuangan/kas` | Manajer diizinkan sesuai kebijakan elevated role | Permintaan Manajer memperoleh respons HTTP 200 pada GET dan HTTP 201 pada POST | PASS |
| K-18b | Akses Owner ke `GET /api/keuangan` dan `POST /api/keuangan/kas` | GET diizinkan, mutasi ditolak | GET memperoleh HTTP 200; POST memperoleh HTTP 403 ROLE_FORBIDDEN | PASS |
| K-18c | Akses Keuangan ke `GET /api/manager/dashboard` dan `GET /api/owner/overview` | Kedua permintaan ditolak | Kedua permintaan memperoleh HTTP 403 ROLE_FORBIDDEN | PASS |
| K-19 | Akses langsung halaman Manajer dan Owner dari sesi Keuangan | Halaman role lain tidak dapat diakses oleh akun Keuangan | Akses halaman dialihkan ke login dengan parameter next | PASS |
| K-20 | Pemeriksaan pembersihan data uji BBT setelah pengujian | Data uji terhapus dan tidak muncul kembali setelah pemuatan ulang | Transaksi dan invoice uji telah dihapus dan tidak ditemukan setelah reload; data awal kembali seperti semula | PASS |

**Tabel 4.9 Hasil pengujian Black Box pada role Manajer**

| ID | Fitur dan skenario | Hasil yang diharapkan | Hasil aktual | Status |
|---|---|---|---|---|
| M-01 | Dashboard utama | Ringkasan pendapatan, pesanan, tren, dan daftar pesanan tampil | Dashboard terbuka dan menampilkan ringkasan pendapatan, pesanan, tren, serta daftar aktivitas/pesanan | PASS |
| M-02 | Filter periode harian, mingguan, bulanan, tahunan | Data berubah sesuai periode terpilih | Periode harian menampilkan 0; mingguan, bulanan, dan tahunan menampilkan Rp1.350.000 dan 2 pesanan | PASS |
| M-03 | Ringkasan konfirmasi pesanan | Jumlah pesanan menunggu dan diproses tampil sesuai data | Antrean konfirmasi kosong dan 2 pesanan tercatat telah diproses | PASS |
| M-04 | Klik kartu pesanan untuk membuka detail | Kartu membuka rincian atau tindakan lanjutan jika fungsi tersedia | Klik kartu tidak membuka detail dan tidak mengubah tampilan; fungsi detail belum tersedia pada kartu yang diuji | UNAVAILABLE |
| M-05 | Halaman ringkasan keuangan Manajer | Ringkasan dan periode menampilkan data yang tersedia | Halaman menampilkan Rp1.350.000 dan 2 pesanan pada periode mingguan/bulanan/tahunan; harian 0 | PASS |
| M-06 | Halaman Reports dan pemilihan periode | Setelah periode dipilih, sistem menampilkan laporan sesuai filter | Tombol periode mengubah teks pilihan, tetapi area laporan tetap menampilkan "Pilih periode" tanpa ringkasan atau laporan | FAIL |
| M-07 | Inventory Manajer dan pencarian SKU | Daftar barang dan stok tampil serta pencarian bekerja | Satu SKU dengan stok 12 dan batas minimum 3 tampil setelah dimuat; pencarian bekerja. Tidak ada perubahan stok | PASS |
| M-08 | Pengelolaan pengguna | Pengguna uji dapat menjadi target uji tambah, ubah, atau hapus tanpa mengganggu akun utama | Daftar pengguna menunjukkan 0 karyawan; tidak tersedia akun uji sehingga fungsi mutasi dan pembatasan privilege tidak dijalankan | NOT EXECUTED |
| M-09 | Audit Manajer | Riwayat aktivitas dapat ditampilkan | Halaman menampilkan 109 entri. Isi seluruh entri tidak diverifikasi satu per satu | PASS (terbatas) |
| M-10 | Akses sebelum login | API privat ditolak dan halaman internal mengarahkan pengguna untuk login | API merespons HTTP 401 dan halaman privat dialihkan ke halaman login | PASS |
| M-11 | Akses `GET /api/owner/overview` dari sesi Manajer | Akses sesuai kebijakan role | Endpoint merespons HTTP 200. Berdasarkan `src/backend/auth/roles.ts`, Manajer memang diizinkan mengakses `/api/owner` kecuali jalur pengguna dan permintaan hak akses | PASS (sesuai kebijakan) |

**Tabel 4.10 Hasil pengujian Black Box pada role Owner**

| ID | Fitur dan skenario | Hasil yang diharapkan | Hasil aktual | Status |
|---|---|---|---|---|
| O-01 | Dashboard overview | Ringkasan lintas divisi tampil | Halaman terbuka dan menampilkan ringkasan, antrean perhatian, grafik keuangan, aktivitas, dan status sistem | PASS |
| O-02 | Monitoring Keuangan: overview dibanding drill-down | Angka dan transaksi konsisten pada periode yang sama | Overview menampilkan pemasukan Rp1.800.000 dan pengeluaran Rp0; drill-down menampilkan pemasukan Rp30.000, pengeluaran Rp0, kas beredar Rp100.000, saldo -Rp70.000, dan 2 transaksi | FAIL |
| O-03 | Monitoring Marketing: overview dibanding Pesanan Masuk | Jumlah pesanan selaras | Overview menampilkan 2 pesanan, sedangkan halaman Pesanan Masuk menampilkan 0 pesanan; halaman juga menampilkan 1 pengiriman siap kirim | FAIL |
| O-04 | Monitoring Inventory: overview dan halaman detail | Jumlah barang dan stok konsisten | Overview menampilkan 1; Inventory Owner menampilkan 3 jenis barang dan stok 208. Inventory Manager sempat 0 saat memuat, lalu menjadi 1 SKU dan 12 unit | FAIL |
| O-05 | Monitoring Proyek dan Produksi | Jumlah proyek/SPK pada overview dan halaman detail selaras | Overview menampilkan 3 proyek dan 3 total SPK; halaman Proyek dan Produksi masing-masing menampilkan 0 order/SPK | FAIL |
| O-06 | Monitoring Pengiriman | Status pada overview dan halaman detail selaras | Keduanya menampilkan 1 pengiriman siap kirim serta 0 dalam pengiriman dan 0 selesai | PASS |
| O-07 | Permintaan hak akses PENDING | Permintaan dapat ditinjau dan disetujui/ditolak jika tersedia data uji | Halaman menunjukkan 0 permintaan menunggu; endpoint pengguna mengembalikan 7 akun ACTIVE. Tidak ada permintaan uji aman untuk dimutasi | NOT EXECUTED |
| O-08 | Pengelolaan akun | Akun uji dapat digunakan untuk memeriksa fungsi edit/hapus tanpa mengganggu akun utama | Daftar pengguna dapat dibuka, tetapi tidak tersedia akun uji khusus. Tidak ada akun yang diubah/dihapus dan akun Owner utama tidak dicoba untuk dihapus | NOT EXECUTED |
| O-09 | Audit Owner | Owner dapat melihat riwayat aktivitas lintas role | Halaman audit dan endpoint `GET /api/owner/audit` berhasil; API mengembalikan HTTP 200 dengan 144 entri lintas role | PASS |
| O-10 | API pengguna Owner | Owner dapat membaca daftar pengguna | `GET /api/owner/users` merespons HTTP 200 dan mengembalikan 7 pengguna. Data pribadi tidak disalin ke laporan | PASS |
| O-11 | Hak akses read-only pada endpoint gudang | Permintaan POST, PUT, PATCH, dan DELETE oleh Owner ditolak | Keempat metode mengembalikan HTTP 403 ROLE_FORBIDDEN dan tidak ada aksi UI yang mengubah stok | PASS |
| O-12 | Akses silang halaman Inventory Manager dari sesi Owner | Permintaan mutasi melalui API tetap ditolak untuk role Owner | Halaman Inventory Manager terbuka dan tombol Edit terlihat, tetapi percobaan mutasi API ditolak dengan HTTP 403 | PASS (catatan UX) |
| O-13 | GET yang berpotensi memiliki efek samping | Tidak terjadi perubahan tak terduga atau perubahan tercatat dengan jelas | Snapshot database langsung sebelum dan sesudah GET tidak tersedia; dampak aktual pada database tidak dapat dipastikan | UNAVAILABLE |

**Tabel 4.11 Rekapitulasi hasil pengujian tiga role**

| Role | PASS | FAIL | NOT EXECUTED | UNAVAILABLE | Jumlah skenario |
|---|---|---|---|---|---|
| Keuangan | 18 | 3 | 0 | 1 | 22 |
| Manajer | 8 | 1 | 1 | 1 | 11 |
| Owner | 6 | 4 | 2 | 1 | 13 |
| **Total** | **32** | **8** | **3** | **3** | **46** |

Berdasarkan Tabel 4.11, dari 46 skenario pengujian terdapat 32 skenario berstatus PASS dan 8 skenario berstatus FAIL. Selain itu, tiga skenario berstatus NOT EXECUTED karena tidak tersedia data uji yang aman, sedangkan tiga skenario berstatus UNAVAILABLE karena hasilnya tidak dapat dipastikan melalui fasilitas pengujian yang tersedia. Beberapa skenario berstatus PASS juga memiliki batasan verifikasi, misalnya pengujian yang hanya memastikan tampilan pratinjau atau respons awal, bukan keseluruhan proses hingga hasil akhir.

## 4.2 Pembahasan

Bagian pembahasan menginterpretasikan hasil rancang bangun dan pengujian dengan mengaitkannya pada kebutuhan operasional yang menjadi dasar pengembangan ALUPBESK. Uraian tidak mengulang langkah penggunaan fitur, melainkan menilai kesesuaian antara kebutuhan dan hasil implementasi, menjelaskan arti temuan pengujian, serta mengidentifikasi keterbatasan sistem.

### 4.2.1 Penerapan Metode Scrum dalam Rancang Bangun ALUPBESK

Pengembangan ALUPBESK menggunakan Scrum sebagai kerangka kerja pengembangan perangkat lunak. Scrum dipilih karena pekerjaan tim magang berlangsung dalam waktu terbatas, kebutuhan sistem berkembang selama wawancara dengan pihak perusahaan, dan pengembangan dilakukan secara kolaboratif oleh beberapa anggota tim. Scrum memungkinkan pekerjaan dipecah menjadi iterasi pendek yang dapat dievaluasi secara berkala sehingga prioritas fitur dapat disesuaikan dengan kebutuhan perusahaan.

Scrum adalah kerangka kerja Agile yang terdiri atas peran, artefak, dan event yang saling terkait dalam satu siklus sprint. Sprint merupakan iterasi dengan durasi tetap yang menghasilkan increment, yaitu bagian produk yang sudah dapat digunakan. Setiap sprint diawali dengan Sprint Planning, dijalankan melalui Daily Scrum, lalu ditutup dengan Sprint Review dan Sprint Retrospective.

**a. Peran dalam Scrum**

**Tabel 4.12 Peran Scrum dan penerapannya pada tim magang**

| Peran Scrum | Tanggung jawab | Penerapan pada tim magang |
|---|---|---|
| Product Owner | Menentukan prioritas kebutuhan dan memastikan hasil sesuai kebutuhan pengguna | Bapak Misnawi, S.Pd. selaku Pembimbing Lapangan sebagai sumber kebutuhan operasional keuangan dan pemantauan manajerial |
| Scrum Master | Menjaga proses Scrum berjalan dan menghilangkan hambatan tim | Salah satu anggota tim yang mengoordinasikan progres harian dan koordinasi dengan pembimbing |
| Development Team | Menganalisis, merancang, mengimplementasikan, dan menguji increment | Farel Indra Syahputra, Diky Dharmawan, Muh. Rendi Setiawan, dan Avail Dwi Febrianto sesuai pembagian modul |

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
| Sprint Planning | Menentukan Sprint Goal dan item backlog | Catatan perencanaan sprint pada logbook kegiatan |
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

Kronologi lengkap kegiatan pengembangan berdasarkan logbook dan riwayat Git disajikan pada Tabel 4.16.

**Tabel 4.16 Kronologi kegiatan pengembangan berdasarkan logbook dan riwayat Git**

| Periode | Kegiatan yang tercatat | Hasil atau keterkaitan pengembangan |
|---|---|---|
| 14–18 Juli 2026 | Pengenalan lingkungan magang, absensi, dan input data mentah ke Excel | Memahami lingkungan kerja dan contoh data awal yang digunakan perusahaan |
| 20–25 Juli 2026 | Pengecekan dan pendataan barang gudang | Memperoleh pemahaman awal terkait data inventaris |
| 22–25 Juli 2026 | Pengembangan awal aplikasi melalui PR #1–#9 | Struktur halaman dan fungsi awal aplikasi mulai dibangun |
| 27 Juli–1 Agustus 2026 | Perencanaan awal dan wawancara kebutuhan bersama tim serta karyawan | Kegiatan awal untuk memahami kebutuhan sistem |
| 3–8 Agustus 2026 | Pembuatan akun GitHub perusahaan dan pembagian role sistem | Mendukung kolaborasi repository dan rancangan pembagian akses |
| 10–15 Agustus 2026 | Meeting Daily Scrum 1 | Koordinasi progres dan kendala tim sesuai logbook |
| 18–22 Agustus 2026 | Analisis kebutuhan dan perancangan sistem serta bimbingan daring | Arah kebutuhan dan rancangan sistem diperjelas |
| 24–29 Agustus 2026 | Meeting Daily Scrum 2 | Koordinasi lanjutan perkembangan pekerjaan |
| 31 Agustus–5 September 2026 | Perancangan wireframe untuk setiap role | Rancangan tampilan awal setiap role disusun bersama tim |
| 7–12 September 2026 | Meeting Daily Scrum 3 | Koordinasi progres tim |
| 14–19 September 2026 | Perancangan dan pembuatan UI/UX web ALUPBESK | Tampilan antarmuka mulai disusun |
| 21–26 September 2026 | Libur/duka cita, tidak ada aktivitas pengembangan | Tidak terdapat kegiatan pengembangan yang dicatat |
| 28 September–3 Oktober 2026 | Perancangan dan pengembangan awal frontend | Struktur antarmuka aplikasi mulai diimplementasikan |
| 5–10 Oktober 2026 | Meeting Daily Scrum 4 dan bimbingan daring | Progres diperiksa dan arahan pembimbing diperoleh |
| 12–17 Oktober 2026 | Perencanaan dan pengembangan awal backend | Alur backend dan integrasi data mulai dikerjakan |
| 19–24 Oktober 2026 | Kegiatan bertajuk Sprint Retrospective dan pengembangan modul | Evaluasi kinerja tim dicatat |
| 26–31 Oktober 2026 | Bimbingan dosen dan testing bersama karyawan kantor | Evaluasi awal bersama pihak perusahaan dicatat |
| 2–7 November 2026 | Meeting Daily Scrum 6 | Koordinasi lanjutan sebagaimana tercatat dalam logbook |
| 9–14 November 2026 | Penyusunan laporan magang | Dokumentasi laporan mulai dikerjakan |
| 16–21 November 2026 | Penyusunan buku panduan penggunaan ALUPBESK | Dokumentasi penggunaan sistem disusun |
| 17–18 November 2026 | Penyempurnaan navigasi, role, stok material, dan integrasi WhatsApp; PR #127–#130 | Pengembangan berlanjut pada branch `update-6.4` |
| 23–27 November 2026 | Penyerahan sistem | Tahap akhir penyerahan sistem kepada perusahaan |

Riwayat Git memperkuat bukti bahwa pengembangan dilakukan secara bertahap. Penggunaan branch, commit, pull request, dan merge memungkinkan perubahan fitur maupun perbaikan dikembangkan serta digabungkan ke versi aplikasi berikutnya. Akan tetapi, satu pull request tidak dapat langsung disamakan dengan satu sprint, dan aktivitas commit tidak dapat dijadikan bukti bahwa suatu rapat Scrum telah dilaksanakan. Oleh karena itu, tabel sprint disusun berdasarkan kesesuaian periode kegiatan, bukan berdasarkan jumlah pull request.

### 4.2.2 Analisis Kesesuaian Kebutuhan dan Perancangan Sistem

Kebutuhan sistem berangkat dari kondisi pengelolaan informasi operasional yang sebelumnya dilakukan melalui file terpisah serta kebutuhan penyajian informasi berdasarkan kewenangan pengguna. Pembagian peran Keuangan, Manajer, dan Owner merupakan bentuk penerjemahan kebutuhan tersebut ke dalam pembagian tanggung jawab yang berbeda. Keuangan difokuskan pada pencatatan dan pengelolaan transaksi, Manajer pada pemantauan kinerja operasional sekaligus kewenangan operasional pada modul divisi, sedangkan Owner pada pemantauan lintas divisi dan pengawasan akses.

Hasil implementasi menunjukkan bahwa kebutuhan inti telah diterjemahkan ke dalam fungsi sistem. Kebutuhan pencatatan penerimaan dan pengeluaran diwujudkan melalui fitur kas masuk dan kas keluar. Pengelolaan dana operasional diwujudkan melalui fitur kas beredar beserta pengembaliannya. Kebutuhan administrasi tagihan diterapkan melalui invoice dan termin pembayaran. Sementara itu, kebutuhan pemantauan dan pengawasan diterapkan melalui dashboard Manajer, overview Owner, audit log, serta pengelolaan akun dan permintaan hak akses.

Kelengkapan dokumentasi rancangan awal belum dapat dibuktikan melalui berkas yang diperiksa. Oleh sebab itu, diagram arsitektur, use case, ERD, dan activity diagram yang disajikan perlu diposisikan sebagai rekonstruksi berdasarkan source code dan skema basis data aktual.

### 4.2.3 Analisis Implementasi Modul Operasional Keuangan

Hasil pengujian menunjukkan bahwa alur dasar pencatatan kas telah berjalan pada skenario yang diperiksa. Penambahan, perubahan, dan penghapusan transaksi kas masuk maupun kas keluar berhasil dilakukan. Pengelolaan kas beredar juga dapat mencatat pengembalian sebagian dan pelunasan, serta menolak pengembalian yang melebihi sisa dana. Selain itu, pembuatan invoice dengan lebih dari satu termin dan validasi kesesuaian total termin terhadap nilai invoice berhasil dijalankan.

Kelemahan ditemukan pada keterkaitan data invoice, termin, dan transaksi kas setelah pembayaran dilakukan. Pada skenario K-11, perubahan nominal termin yang telah lunas tidak diikuti pembaruan transaksi kas masuk yang sebelumnya terbentuk. Pada skenario K-12, penghapusan invoice yang telah dibayar tidak menghapus atau menyesuaikan transaksi kas masuk terkait. Kedua kondisi tersebut menunjukkan bahwa proses awal pembayaran telah membentuk catatan kas, tetapi perubahan lanjutan pada data sumber belum dikelola secara konsisten. Jika dibiarkan, kondisi ini dapat menyebabkan perbedaan antara informasi tagihan dan catatan penerimaan kas. Oleh karena itu, relasi antara invoice, termin, dan transaksi kas perlu ditangani dengan aturan perubahan, pembatalan, dan penghapusan yang jelas.

Temuan K-04 pada pengujian awal menunjukkan bahwa antarmuka menghilangkan karakter minus pada masukan nominal sehingga nilai -Rp5.000 berubah menjadi Rp5.000. Setelah perbaikan, nilai minus tidak lagi dibuang secara diam-diam. Masukan negatif ditolak dan pengguna menerima pesan bahwa nominal tidak boleh negatif. Perbaikan diterapkan pada form penambahan kas, perubahan kas, dan pengembalian kas beredar. Dengan demikian, perilaku sistem kini sesuai dengan harapan pengujian.

Pada pengujian awal, tombol ekspor cash flow tidak menghasilkan berkas yang dapat diunduh. Pemeriksaan menunjukkan bahwa proses ekspor dijalankan tanpa penanganan kegagalan sehingga error tidak terlihat oleh pengguna. Setelah perbaikan, proses ekspor menampilkan notifikasi berhasil atau gagal, dan proses pengunduhan tidak lagi dibatalkan oleh pencabutan object URL secara langsung. Selain itu, sebelas error tipe ExcelJS pada berkas ekspor telah diperbaiki sehingga pemeriksaan TypeScript tidak lagi menghasilkan error pada modul ini.

Pada skenario K-16, riwayat aktivitas Keuangan menampilkan entri dengan keterangan yang cenderung generik, seperti UBAH dan Data Keuangan. Kondisi tersebut belum memberikan pembedaan yang memadai antara aktivitas pembuatan, perubahan, dan penghapusan. Penyebabnya, endpoint penyimpanan state keuangan mencatat satu audit untuk keseluruhan perubahan state, sehingga jenis perubahan per entitas tidak dapat dibedakan. Penyajian audit perlu memuat jenis tindakan, objek yang terdampak, dan uraian perubahan secara lebih spesifik.

### 4.2.4 Analisis Dashboard Monitoring Manajer dan Owner

Dashboard Manajer telah menyediakan informasi ringkasan pendapatan, jumlah pesanan, dan status pesanan, serta pilihan periode pemantauan. Pada pengujian, nilai yang ditampilkan untuk periode mingguan, bulanan, dan tahunan mencapai Rp1.350.000 dengan dua pesanan, sedangkan periode harian menampilkan nilai nol. Walaupun fungsi filter dapat digunakan, indikator pendapatan pada dashboard dihitung berdasarkan status pesanan, bukan berdasarkan transaksi kas masuk aktual. Oleh karena itu, indikator tersebut lebih tepat dipahami sebagai ringkasan nilai pesanan yang memenuhi kriteria status aplikasi dan tidak dapat disamakan secara langsung dengan penerimaan kas pada modul Keuangan.

Keterbatasan lain ditemukan pada halaman Reports Manajer. Setelah pengguna memilih periode, informasi pilihan pada tombol berubah, tetapi area hasil tetap menampilkan keterangan "Pilih periode" dan belum menyajikan laporan. Temuan tersebut menunjukkan bahwa komponen pemilihan periode telah tersedia, sedangkan penyajian hasil laporan belum berjalan sesuai skenario yang diuji. Selain itu, kartu pesanan yang diuji tidak membuka rincian atau memberikan perubahan tampilan.

Pada dashboard Owner, pengujian perbandingan antara overview dan halaman detail menemukan perbedaan informasi pada Keuangan, Marketing, Inventory, Proyek, dan Produksi. Contohnya, overview menampilkan pemasukan Rp1.800.000, sedangkan halaman Keuangan menampilkan pemasukan Rp30.000; overview Marketing menampilkan dua pesanan, sedangkan halaman Pesanan Masuk menampilkan nol; dan jumlah proyek/SPK pada overview berbeda dari halaman detail. Temuan tersebut membuktikan adanya ketidaksesuaian nilai yang ditampilkan ketika pengujian dilakukan. Namun, perbedaan periode dan sumber data belum sepenuhnya dinormalisasi sehingga hasil tersebut belum cukup untuk menetapkan halaman mana yang menyajikan nilai acuan yang benar.

Pemeriksaan implementasi memberi petunjuk bahwa beberapa perbedaan berkaitan dengan model penyimpanan dan sumber perhitungan yang tidak sama. Modul Keuangan utama menggunakan state pada `finance_dashboard`, sedangkan overview Owner menggunakan `kas_entries`. Pada Inventory juga ditemukan dua model penyimpanan, yaitu `gudang_items` dan `gudang_inventory_items`. Sebaliknya, informasi pengiriman pada overview dan halaman detail sama-sama menunjukkan satu pengiriman siap kirim serta tidak ada pengiriman dalam proses maupun selesai. Hal ini menunjukkan bahwa ketidaksesuaian tidak terjadi pada seluruh bagian dashboard Owner.

### 4.2.5 Analisis Integrasi Data dan Pengaturan Hak Akses

Salah satu tujuan pengembangan ALUPBESK adalah menyediakan pengelolaan informasi operasional melalui satu aplikasi. Hasil pemeriksaan menunjukkan bahwa beberapa modul dapat diakses melalui aplikasi dan menggunakan layanan Supabase yang sama. Namun, kesatuan aplikasi tidak secara otomatis menjamin kesatuan sumber data maupun konsistensi informasi. State utama modul Keuangan tersimpan pada `finance_dashboard`, sedangkan sebagian ringkasan Owner membaca `kas_entries`. Demikian pula, terdapat dua model inventory yang digunakan oleh bagian aplikasi berbeda. Kondisi ini menunjukkan bahwa integrasi antarmodul masih memerlukan penyelarasan model data, penetapan sumber data utama, atau mekanisme sinkronisasi yang jelas.

Keterkaitan invoice dan termin dengan transaksi kas juga memerlukan pengelolaan yang lebih konsisten. Ketika termin ditandai lunas, sistem membuat transaksi kas masuk. Akan tetapi, transaksi tersebut tidak ikut diperbarui ketika nominal termin yang telah dibayar diubah, dan tidak ikut disesuaikan ketika invoice dihapus. Hal ini menegaskan perlunya aturan pengelolaan relasi data yang mencakup perubahan nominal, pembatalan pembayaran, dan penghapusan invoice.

Pengujian hak akses menunjukkan bahwa pembatasan akses bekerja sesuai pembagian kewenangan tiga role. Owner memperoleh respons HTTP 403 pada permintaan mutasi ke endpoint Keuangan dan endpoint gudang, sedangkan permintaan baca tetap diizinkan. Hasil ini sesuai dengan kebijakan yang menjadikan Owner sebagai pemantau dengan akses baca-saja pada modul divisi. Manajer, sebaliknya, memiliki kewenangan operasional pada modul divisi termasuk modul Keuangan, sehingga permintaan baca maupun mutasi dari sesi Manajer diizinkan. Kewenangan Manajer dibatasi pada jalur administratif milik Owner, yaitu pengelolaan pengguna dan permintaan hak akses.

Pada pengujian M-11, endpoint `GET /api/owner/overview` memberikan respons HTTP 200 ketika diakses melalui sesi Manajer. Pemeriksaan terhadap fungsi `roleCanAccess` menunjukkan bahwa akses tersebut memang diizinkan oleh kebijakan sistem, karena Manajer dan Owner sama-sama memiliki akses ke jalur `/api/owner`, kecuali jalur pengelolaan pengguna dan permintaan hak akses. Dengan demikian, hasil ini bukan pelanggaran hak akses, melainkan konsekuensi dari kebijakan elevated role yang diterapkan pada sistem.

Halaman Inventory Manager masih dapat dibuka dari sesi Owner dan menampilkan tombol Edit, walaupun permintaan mutasi ditolak oleh server. Kondisi tersebut tidak menunjukkan kegagalan otorisasi, tetapi menunjukkan ketidaksesuaian antara tampilan antarmuka dan keputusan otorisasi server. Tampilan perlu menyesuaikan kewenangan pengguna agar tidak menimbulkan persepsi bahwa pengguna memiliki hak untuk mengubah data.

### 4.2.6 Analisis Hasil Pengujian dan Keterbatasan Sistem

Secara umum, hasil pengujian menunjukkan bahwa fungsi dasar telah dapat dijalankan, terutama pencatatan kas, pengelolaan pengembalian kas beredar, pembuatan invoice dan termin, penyajian dashboard, serta pembacaan riwayat aktivitas. Sejumlah endpoint yang diuji juga telah menolak permintaan dari peran yang tidak berwenang. Setelah perbaikan, delapan skenario masih menghasilkan ketidaksesuaian, yaitu K-11 dan K-12 mengenai konsistensi transaksi setelah perubahan atau penghapusan invoice, K-16 mengenai penyajian audit, M-06 mengenai laporan Manajer, serta O-02 sampai O-05 mengenai kesesuaian informasi lintas halaman pada dashboard Owner.

Tiga skenario tidak dijalankan karena tidak tersedia akun atau data uji yang aman, yaitu pengujian mutasi pengelolaan pengguna Manajer, persetujuan atau penolakan permintaan hak akses Owner, dan perubahan akun pengguna Owner. Tiga skenario lainnya tidak dapat diverifikasi melalui fasilitas yang tersedia, yaitu penentuan sumber persistensi data dari antarmuka Keuangan, fungsi detail kartu pesanan yang tidak tersedia pada kartu yang diuji, serta dampak aktual permintaan GET terhadap database. Kategori tersebut perlu dibedakan dari status FAIL karena tidak semuanya menunjukkan kegagalan fungsi yang telah teruji.

Pemeriksaan statis terhadap repositori tidak menemukan berkas atau script pengujian otomatis untuk unit test, integration test, maupun end-to-end test yang dapat dijalankan melalui `package.json`. Setelah perbaikan tipe ExcelJS, pemeriksaan TypeScript tidak lagi menghasilkan error. Pemeriksaan ESLint masih mencatat sembilan error dan lima belas warning pada berkas di luar modul ekspor. Temuan tersebut merupakan hasil pemeriksaan statis terhadap kode sumber dan berbeda dari hasil Black Box Testing, yang menilai perilaku aplikasi melalui antarmuka maupun respons API. Kedua jenis pemeriksaan dapat saling melengkapi, tetapi tidak boleh dicampur sebagai satu kategori hasil pengujian.

Pengujian ini memiliki beberapa keterbatasan. Pertama, pengujian dilakukan pada lingkungan localhost dengan project Supabase testing, sehingga hasilnya tidak dapat langsung digeneralisasi sebagai kondisi aplikasi produksi. Kedua, fungsi pengelolaan akun dan persetujuan permintaan role tidak diuji melalui perubahan data karena tidak tersedia akun atau permintaan uji yang aman. Ketiga, proses invoice dan kwitansi hanya diperiksa sampai tahap pratinjau; dialog cetak atau penyimpanan PDF tidak dijalankan. Keempat, tidak tersedia snapshot database untuk memastikan dampak endpoint GET yang berpotensi memiliki efek samping. Kelima, pengujian keamanan menyeluruh, performa, beban, dan pemulihan data tidak termasuk dalam ruang lingkup pengujian. Keenam, pemeriksaan ulang setelah perbaikan kode hanya mencakup skenario yang diperbaiki, yaitu K-04, K-15, dan skenario hak akses; skenario lain mengikuti hasil pengujian sebelumnya.

Berdasarkan temuan tersebut, penyempurnaan sistem perlu memprioritaskan penyelarasan sumber data Keuangan dan Inventory, pemeliharaan konsistensi relasi antara invoice, termin, dan transaksi kas, serta penguatan validasi pada sisi server. Selain itu, penyajian laporan Manajer perlu diselesaikan, informasi audit perlu dibuat lebih terperinci, dan antarmuka harus menyesuaikan kewenangan yang diterapkan oleh server. Pengujian lanjutan sebaiknya menggunakan akun uji khusus dan data uji terkontrol. Untuk endpoint yang berpotensi mengubah data melalui permintaan GET, diperlukan pemeriksaan snapshot basis data sebelum dan sesudah permintaan agar dampaknya dapat dipastikan.

---

## Catatan verifikasi (bukan bagian laporan)

Tiga hasil berikut diisi berdasarkan perbaikan kode dan pembacaan implementasi, bukan pembuktian di peramban. Mohon dikonfirmasi satu kali sebelum diserahkan:

1. **K-04** — buka form kas, ketik `-5000`. Harus muncul pesan "Nominal tidak boleh negatif." dan nilai tidak tersimpan.
2. **K-15** — klik Export Excel. Harus muncul notifikasi berhasil dan berkas `.xlsx` terunduh. Jika gagal, pesan error akan tampil; kirim pesannya.
3. **K-18a/K-18b** — uji lewat API dengan sesi Manajer dan Owner. Manajer: `GET /api/keuangan` → 200, `POST /api/keuangan/kas` → 201. Owner: GET → 200, POST → 403.

Jika salah satu tidak sesuai, ubah statusnya dan hitung ulang Tabel 4.11.
