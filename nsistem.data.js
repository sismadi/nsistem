/* Konfigurasi Nsistem (data saja, tanpa fungsi). Dibaca nmodul.js (nsModul) dan nmodul.menu (nsMenu).
   nsModul[kunci]: tb = tabel dataset; cols = kolom tabel ('#nama' = kolom hitung di nm.hit); filter/cari = kunci kolom (kunci preset wajib ada di filter);
   alur = urutan status (tombol "Lanjut"); anak = rincian (tb, fk, cols); preset[param] = {judul, kolom: nilai filter awal}.
   Rute: kunci/kunci/<preset>. */
var nsModul = {
  m_renc: { tb: 'renc', judul: 'Perencanaan Aset', sub: 'Pengadaan, pemeliharaan, penghapusan, pemindahtanganan', cols: ['jenis', 'tahun', 'nama', 'kategori_id', 'biaya', 'status'], filter: ['jenis', 'tahun', 'status'], cari: ['nama'], alur: ['Draft', 'Diajukan', 'Disetujui'],
    preset: { pengadaan: { judul: 'Perencanaan Pengadaan', jenis: 'Pengadaan' }, pemeliharaan: { judul: 'Perencanaan Pemeliharaan', jenis: 'Pemeliharaan' }, penghapusan: { judul: 'Perencanaan Penghapusan', jenis: 'Penghapusan' }, pemindahtanganan: { judul: 'Perencanaan Pemindahtanganan', jenis: 'Pemindahtanganan' } } },
  m_aset: { tb: 'aset', judul: 'Daftar Barang', sub: 'Daftar aset tetap perusahaan', cols: ['kode', 'nama', 'kategori_id', 'lokasi_id', 'nilai', 'kondisi', 'status'], filter: ['kategori_id', 'lokasi_id', 'kondisi', 'status'], cari: ['kode', 'nama'],
    preset: { reclasslokasi: { judul: 'Reclass Kode Lokasi' }, reclassbarang: { judul: 'Reclass Kode Barang' } } },
  m_bast: { tb: 'bast', judul: 'BAST', sub: 'Berita Acara Serah Terima', cols: ['nomor', 'tgl', 'nama', 'aset_id', 'nilai', 'status'], filter: ['status'], cari: ['nomor', 'nama'], alur: ['Draft', 'Diajukan', 'Disetujui', 'Terekonsiliasi'],
    preset: { rekon: { judul: 'Rekonsiliasi BAST', status: 'Terekonsiliasi' } } },
  m_mutasi: { tb: 'mutasi', judul: 'Mutasi Barang', sub: 'Perpindahan lokasi aset', cols: ['nomor', 'tgl', 'aset_id', 'dari_id', 'ke_id', 'status'], filter: ['status'], cari: ['nomor'], alur: ['Draft', 'Diajukan', 'Disetujui'] },
  m_hapus: { tb: 'penghapusan', judul: 'Penghapusan Barang', sub: 'Usulan penghapusan aset', cols: ['nomor', 'tgl', 'aset_id', 'alasan', 'status'], filter: ['alasan', 'status'], cari: ['nomor'], alur: ['Draft', 'Diajukan', 'Disetujui'] },
  m_pelihara: { tb: 'pelihara', judul: 'Pemeliharaan Barang', sub: 'Biaya pemeliharaan dan kapitalisasi', cols: ['nomor', 'tgl', 'nama', 'aset_id', 'biaya', 'kapitalisasi', 'status'], filter: ['kapitalisasi', 'status'], cari: ['nomor', 'nama'],
    preset: { kapitalisasi: { judul: 'Kapitalisasi Pemeliharaan', kapitalisasi: 'Ya' } } },
  m_sensus: { tb: 'sensus', judul: 'Inventarisasi Barang', sub: 'Kertas kerja sensus aset', cols: ['jenis', 'aset_id', 'tgl', 'petugas', 'hasil', 'status'], filter: ['jenis', 'hasil', 'status'], cari: ['petugas'],
    preset: { tanah: { judul: 'Inventarisasi Tanah', jenis: 'Tanah' }, mesin: { judul: 'Inventarisasi Peralatan/Mesin', jenis: 'Peralatan/Mesin' }, gedung: { judul: 'Inventarisasi Gedung Bangunan', jenis: 'Gedung/Bangunan' }, jalan: { judul: 'Inventarisasi Jalan/Jembatan/Irigasi', jenis: 'Jalan/Jembatan/Irigasi' }, lain: { judul: 'Inventarisasi Aset Tetap Lainnya', jenis: 'Aset Tetap Lainnya' } } },
  m_persed: { tb: 'persediaan', judul: 'Persediaan Barang', sub: 'Laporan persediaan', cols: ['kode', 'nama', 'satuan', 'stok', 'harga', '#nilai', 'status'], filter: ['satuan', 'status'], cari: ['kode', 'nama'] },
  m_distrib: { tb: 'distribusi', judul: 'Pendistribusian Barang', sub: 'Distribusi persediaan ke unit', cols: ['nomor', 'tgl', 'persediaan_id', 'unit_id', 'jumlah', 'status'], filter: ['unit_id', 'status'], cari: ['nomor'] },

  m_rka: { tb: 'rka', judul: 'RKA', sub: 'Rencana Kerja dan Anggaran', cols: ['nomor', 'tahun', 'level', 'unit_id', 'nama', '#total', 'status'], filter: ['level', 'tahun', 'status'], cari: ['nomor', 'nama'], alur: ['Draft', 'Diajukan', 'Disetujui'],
    anak: { tb: 'rka_item', fk: 'rka_id', judul: 'Rincian Item', cols: ['akun_id', 'nama', 'volume', 'harga', '#jml'] },
    preset: { unit: { judul: 'RKA Unit', level: 'Unit' }, perusahaan: { judul: 'RKA Perusahaan', level: 'Perusahaan' } } },
  m_akas: { tb: 'akas', judul: 'Anggaran Kas', sub: 'Rencana penerimaan dan pengeluaran kas', cols: ['tahun', 'bulan', 'level', 'unit_id', 'penerimaan', 'pengeluaran', 'status'], filter: ['level', 'tahun', 'status'], cari: ['bulan'], alur: ['Draft', 'Diajukan', 'Disetujui'],
    preset: { unit: { judul: 'Anggaran Kas Unit', level: 'Unit' }, perusahaan: { judul: 'Anggaran Kas Perusahaan', level: 'Perusahaan' } } },
  m_geser: { tb: 'geser', judul: 'Pergeseran/Perubahan RKA', sub: 'Pergeseran antar akun', cols: ['nomor', 'tgl', 'level', 'rka_id', 'dari_id', 'ke_id', 'jumlah', 'status'], filter: ['level', 'status'], cari: ['nomor'], alur: ['Draft', 'Diajukan', 'Disetujui'],
    preset: { unit: { judul: 'Pergeseran RKA Unit', level: 'Unit' }, perusahaan: { judul: 'Pergeseran RKA Perusahaan', level: 'Perusahaan' } } },

  m_dokbayar: { tb: 'dokbayar', judul: 'Dokumen Pembayaran', sub: 'SPD, SPP, SPCD', cols: ['jenis', 'nomor', 'tgl', 'unit_id', 'nama', 'jumlah', 'status'], filter: ['jenis', 'unit_id', 'status'], cari: ['nomor', 'nama'], alur: ['Draft', 'Diajukan', 'Disetujui', 'Dicairkan'],
    preset: { spd: { judul: 'Surat Penyediaan Dana', jenis: 'SPD' }, spp: { judul: 'Surat Permohonan Pembayaran', jenis: 'SPP' }, spcd: { judul: 'Surat Perintah Pencairan Dana', jenis: 'SPCD' } } },
  m_kaskecil: { tb: 'kaskecil', judul: 'Uang Persediaan / Petty Cash', sub: 'Pengisian, belanja, pertanggungjawaban', cols: ['jenis', 'tgl', 'unit_id', 'nama', 'jumlah', 'status'], filter: ['jenis', 'unit_id', 'status'], cari: ['nama'],
    preset: { pengisian: { judul: 'Pengisian Uang Persediaan', jenis: 'Pengisian' }, belanja: { judul: 'Belanja Uang Persediaan', jenis: 'Belanja' }, pj: { judul: 'Pertanggungjawaban Uang Persediaan', jenis: 'Pertanggungjawaban' } } },
  m_terima: { tb: 'terima', judul: 'Penerimaan Pendapatan', sub: 'STPP, Nota Kredit, Surat Tanda Setoran', cols: ['jenis', 'nomor', 'tgl', 'nama', 'jumlah', 'status'], filter: ['jenis', 'status'], cari: ['nomor', 'nama'],
    preset: { stpp: { judul: 'Surat Tanda Penerimaan Pendapatan', jenis: 'STPP' }, nk: { judul: 'Nota Kredit', jenis: 'Nota Kredit' }, sts: { judul: 'Surat Tanda Setoran', jenis: 'STS' } } },
  m_biaya: { tb: 'biaya', judul: 'Pembiayaan/Investasi', sub: 'Penerimaan dan pengeluaran pembiayaan', cols: ['jenis', 'nomor', 'tgl', 'nama', 'jumlah', 'status'], filter: ['jenis', 'status'], cari: ['nomor', 'nama'],
    preset: { terima: { judul: 'Penerimaan Pembiayaan/Investasi', jenis: 'Penerimaan' }, keluar: { judul: 'Pengeluaran Pembiayaan/Investasi', jenis: 'Pengeluaran' } } },
  m_bku: { tb: 'bku', judul: 'Buku Kas', sub: 'BKU, buku bank, buku tunai, buku pajak', cols: ['tgl', 'nomor', 'nama', 'buku', 'arah', 'akun_id', 'jumlah', '#saldo'], filter: ['buku', 'arah', 'unit_id'], cari: ['nomor', 'nama'],
    preset: { pengeluaran: { judul: 'BKU Pengeluaran', arah: 'Keluar' }, penerimaan: { judul: 'BKU Penerimaan', arah: 'Masuk' }, bank: { judul: 'Buku Bank', buku: 'Bank' }, tunai: { judul: 'Buku Tunai', buku: 'Tunai' }, pajak: { judul: 'Buku Pajak', buku: 'Pajak' } } },

  m_jurnal: { tb: 'jurnal', judul: 'Jurnal', sub: 'Penjurnalan berkas transaksi', cols: ['nomor', 'tgl', 'nama', 'jenis', 'sumber', '#seimbang', 'status'], filter: ['jenis', 'sumber', 'status'], cari: ['nomor', 'nama'],
    anak: { tb: 'jurnal_item', fk: 'jurnal_id', judul: 'Baris Jurnal', cols: ['akun_id', 'debit', 'kredit'] },
    preset: { transaksi: { judul: 'Penjurnalan Berkas Transaksi' }, penyesuaian: { judul: 'Jurnal Penyesuaian', jenis: 'Penyesuaian' }, koreksi: { judul: 'Jurnal Koreksi', jenis: 'Koreksi' }, penutup: { judul: 'Jurnal Penutup', jenis: 'Penutup' } } }
};

// urutan menu: Aset, Penatausahaan, Anggaran, Akuntansi (usulan pengerjaan); item = [teks, rute]
var nsMenu = [
  { g: 'Aset', i: [['Perencanaan Pengadaan', 'm_renc/m_renc/pengadaan'], ['Perencanaan Pemeliharaan', 'm_renc/m_renc/pemeliharaan'], ['Perencanaan Penghapusan', 'm_renc/m_renc/penghapusan'], ['Perencanaan Pemindahtanganan', 'm_renc/m_renc/pemindahtanganan'],
    ['Daftar Barang', 'm_aset/m_aset/1'], ['Reclass Kode Lokasi', 'm_aset/m_aset/reclasslokasi'], ['Reclass Kode Barang', 'm_aset/m_aset/reclassbarang'],
    ['BAST', 'm_bast/m_bast/1'], ['Rekonsiliasi BAST', 'm_bast/m_bast/rekon'], ['Mutasi Barang', 'm_mutasi/m_mutasi/1'], ['Penghapusan Barang', 'm_hapus/m_hapus/1'],
    ['Pemeliharaan Barang', 'm_pelihara/m_pelihara/1'], ['Kapitalisasi Pemeliharaan', 'm_pelihara/m_pelihara/kapitalisasi'], ['Penyusutan Barang', 'lap/penyusutan/1'],
    ['Persediaan Barang', 'm_persed/m_persed/1'], ['Pendistribusian Barang', 'm_distrib/m_distrib/1'], ['Rekap Daftar Barang', 'lap/rekap/1'],
    ['Kertas Kerja Sensus', 'm_sensus/m_sensus/1'], ['Inventarisasi Tanah', 'm_sensus/m_sensus/tanah'], ['Inventarisasi Peralatan/Mesin', 'm_sensus/m_sensus/mesin'], ['Inventarisasi Gedung Bangunan', 'm_sensus/m_sensus/gedung'],
    ['Inventarisasi Jalan/Jembatan/Irigasi', 'm_sensus/m_sensus/jalan'], ['Inventarisasi Aset Tetap Lainnya', 'm_sensus/m_sensus/lain']] },
  { g: 'Penatausahaan', i: [['Surat Penyediaan Dana', 'm_dokbayar/m_dokbayar/spd'], ['Surat Permohonan Pembayaran', 'm_dokbayar/m_dokbayar/spp'], ['Surat Perintah Pencairan Dana', 'm_dokbayar/m_dokbayar/spcd'],
    ['Pengisian Uang Persediaan', 'm_kaskecil/m_kaskecil/pengisian'], ['Belanja Uang Persediaan', 'm_kaskecil/m_kaskecil/belanja'], ['Pertanggungjawaban Uang Persediaan', 'm_kaskecil/m_kaskecil/pj'],
    ['Laporan Belanja Bulanan', 'lap/bulanan/pengeluaran'], ['Surat Tanda Penerimaan Pendapatan', 'm_terima/m_terima/stpp'], ['Nota Kredit', 'm_terima/m_terima/nk'], ['Surat Tanda Setoran', 'm_terima/m_terima/sts'],
    ['BKU Pengeluaran', 'm_bku/m_bku/pengeluaran'], ['BKU Penerimaan', 'm_bku/m_bku/penerimaan'], ['Buku Bank', 'm_bku/m_bku/bank'], ['Buku Tunai', 'm_bku/m_bku/tunai'], ['Buku Pajak', 'm_bku/m_bku/pajak'],
    ['Laporan Penerimaan Bulanan', 'lap/bulanan/penerimaan'], ['Penerimaan Pembiayaan/Investasi', 'm_biaya/m_biaya/terima'], ['Pengeluaran Pembiayaan/Investasi', 'm_biaya/m_biaya/keluar'], ['Laporan Pembiayaan Bulanan', 'lap/bulanan/pembiayaan'],
    ['LRA Unit', 'lap/lra/unit'], ['LRA Perusahaan', 'lap/lra/perusahaan']] },
  { g: 'Anggaran', i: [['RKA Unit', 'm_rka/m_rka/unit'], ['RKA Perusahaan', 'm_rka/m_rka/perusahaan'], ['Anggaran Kas Unit', 'm_akas/m_akas/unit'], ['Anggaran Kas Perusahaan', 'm_akas/m_akas/perusahaan'],
    ['Pergeseran RKA Unit', 'm_geser/m_geser/unit'], ['Pergeseran RKA Perusahaan', 'm_geser/m_geser/perusahaan']] },
  { g: 'Akuntansi', i: [['Penjurnalan Transaksi', 'm_jurnal/m_jurnal/transaksi'], ['Jurnal Penyesuaian', 'm_jurnal/m_jurnal/penyesuaian'], ['Jurnal Koreksi', 'm_jurnal/m_jurnal/koreksi'], ['Jurnal Penutup', 'm_jurnal/m_jurnal/penutup'],
    ['Buku Besar', 'lap/bukubesar/1'], ['Arus Kas', 'lap/aruskas/1'], ['Neraca', 'lap/neraca/1'], ['Laba / Rugi', 'lap/labarugi/1']] }
];
