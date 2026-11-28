// dataset.js - Nsistem (Sistem Pengelolaan Keuangan dan Aset Perumda Air Minum, prototipe DonatJS)
// MODE DEVELOP: 2 record per tabel; pengecualian (perlu persetujuan): akun (6), rka_item (3), jurnal_item (4).
// Format DonatJS: { tipe: [definisi form], data: [isi] }. Tipe field: hidden | text | textarea | option | number | rp | date | ref
//   rp = rupiah bulat; date = YYYY-MM-DD; ref = kunci asing (arr = nama tabel, nilai = id). Helper _T menyusun tipe dari teks "kolom:tipe:arr|...".
// Relasi: unit, akun, kategori, lokasi = master. aset <- bast, mutasi, penghapusan, pemeliharaan, sensus. persediaan <- distribusi.
//   rka <- rka_item, geser. jurnal <- jurnal_item (debit = kredit). bku, dokbayar, kaskecil, terima, biaya = penatausahaan.
var _tipe = function (id, nama, arr, info, perlu) { return { id: id, nama: nama, arr: arr || '', info: info || '', perlu: perlu || '0' }; };
var _ID = _tipe('id', 'hidden', '', 'otomatis', '0');
var _T = function (f, rows) {
  var tipe = [_ID];
  f.split('|').forEach(function (s) { var p = s.split(':'); tipe.push(_tipe(p[0], p[1] || 'text', p[2] || '', '', p[0] === 'nama' ? '1' : '0')); });
  tipe.push(_tipe('keterangan', 'textarea'));
  var ks = tipe.slice(1, -1).map(function (t) { return t.id; });
  return { tipe: tipe, data: rows.map(function (r, i) { var o = { id: i + 1 }; ks.forEach(function (k, j) { o[k] = r[j]; }); o.keterangan = ''; return o; }) };
};
var _ALUR = 'Draft,Diajukan,Disetujui,Dicairkan', _LV = 'Unit,Perusahaan', _AKT = 'Aktif,Nonaktif';
var _BLN = 'Januari,Februari,Maret,April,Mei,Juni,Juli,Agustus,September,Oktober,November,Desember';

var dataset = {
  // ---- master ----
  unit: _T('kode|nama|status:option:' + _AKT, [['U01', 'Bagian Keuangan', 'Aktif'], ['U02', 'Bagian Teknik', 'Aktif']]),
  akun: _T('kode|nama|tipe:option:Aset,Kewajiban,Ekuitas,Pendapatan,Beban|saldo_normal:option:Debit,Kredit|status:option:' + _AKT, [
    ['1101', 'Kas', 'Aset', 'Debit', 'Aktif'], ['1201', 'Peralatan dan Mesin', 'Aset', 'Debit', 'Aktif'],
    ['3101', 'Ekuitas', 'Ekuitas', 'Kredit', 'Aktif'], ['4101', 'Pendapatan Air', 'Pendapatan', 'Kredit', 'Aktif'],
    ['5101', 'Beban Operasional', 'Beban', 'Debit', 'Aktif'], ['5201', 'Beban Penyusutan', 'Beban', 'Debit', 'Aktif']]),
  kategori: _T('kode|nama|umur:number|status:option:' + _AKT, [['02.06', 'Peralatan dan Mesin', 8, 'Aktif'], ['03.01', 'Jaringan Perpipaan', 20, 'Aktif']]),
  lokasi: _T('kode|nama|status:option:' + _AKT, [['L01', 'Kantor Pusat', 'Aktif'], ['L02', 'IPA Cabang Utara', 'Aktif']]),

  // ---- aset: perencanaan, daftar, penatausahaan ----
  renc: _T('jenis:option:Pengadaan,Pemeliharaan,Penghapusan,Pemindahtanganan|tahun:number|nama|kategori_id:ref:kategori|biaya:rp|status:option:Draft,Diajukan,Disetujui', [
    ['Pengadaan', 2027, 'Pompa distribusi 2 unit', 1, 180000000, 'Draft'], ['Pemeliharaan', 2027, 'Pembersihan pipa transmisi', 2, 60000000, 'Diajukan']]),
  aset: _T('kode|nama|kategori_id:ref:kategori|lokasi_id:ref:lokasi|tgl_perolehan:date|nilai:rp|kondisi:option:Baik,Rusak Ringan,Rusak Berat|status:option:Aktif,Dimutasi,Dihapus', [
    ['AST-001', 'Pompa Sentrifugal 15 kW', 1, 2, '2024-01-15', 96000000, 'Baik', 'Aktif'], ['AST-002', 'Pipa Transmisi DN300', 2, 2, '2023-07-01', 480000000, 'Baik', 'Aktif']]),
  bast: _T('nomor|tgl:date|nama|pihak|aset_id:ref:aset|nilai:rp|status:option:Draft,Diajukan,Disetujui,Terekonsiliasi', [
    ['BAST-001/2026', '2026-09-10', 'Serah terima pompa', 'CV Mitra Teknik', 1, 96000000, 'Disetujui'], ['BAST-002/2026', '2026-10-05', 'Serah terima pipa', 'PT Pipa Nusantara', 2, 480000000, 'Terekonsiliasi']]),
  mutasi: _T('nomor|tgl:date|aset_id:ref:aset|dari_id:ref:lokasi|ke_id:ref:lokasi|status:option:Draft,Diajukan,Disetujui', [
    ['MUT-001/2026', '2026-10-12', 1, 2, 1, 'Diajukan'], ['MUT-002/2026', '2026-10-20', 2, 2, 1, 'Draft']]),
  penghapusan: _T('nomor|tgl:date|aset_id:ref:aset|alasan:option:Rusak Berat,Hilang,Dijual|status:option:Draft,Diajukan,Disetujui', [
    ['HPS-001/2026', '2026-11-02', 1, 'Rusak Berat', 'Draft'], ['HPS-002/2026', '2026-11-09', 2, 'Dijual', 'Draft']]),
  pelihara: _T('nomor|tgl:date|nama|aset_id:ref:aset|biaya:rp|kapitalisasi:option:Ya,Tidak|status:option:Draft,Final', [
    ['PLH-001/2026', '2026-08-03', 'Penggantian impeller', 1, 12000000, 'Ya', 'Final'], ['PLH-002/2026', '2026-09-14', 'Pembersihan rutin', 2, 3000000, 'Tidak', 'Final']]),
  sensus: _T('jenis:option:Tanah,Peralatan/Mesin,Gedung/Bangunan,Jalan/Jembatan/Irigasi,Aset Tetap Lainnya|aset_id:ref:aset|tgl:date|petugas|hasil:option:Ditemukan,Tidak Ditemukan|status:option:Draft,Final', [
    ['Peralatan/Mesin', 1, '2026-11-15', 'Andi', 'Ditemukan', 'Final'], ['Jalan/Jembatan/Irigasi', 2, '2026-11-16', 'Budi', 'Ditemukan', 'Draft']]),
  persediaan: _T('kode|nama|satuan|stok:number|harga:rp|status:option:' + _AKT, [['PSD-001', 'Kaporit', 'kg', 500, 25000, 'Aktif'], ['PSD-002', 'Tawas', 'kg', 800, 9000, 'Aktif']]),
  distribusi: _T('nomor|tgl:date|persediaan_id:ref:persediaan|unit_id:ref:unit|jumlah:number|status:option:Draft,Final', [
    ['DST-001/2026', '2026-10-03', 1, 2, 120, 'Final'], ['DST-002/2026', '2026-10-17', 2, 2, 200, 'Draft']]),

  // ---- anggaran ----
  rka: _T('nomor|tahun:number|level:option:' + _LV + '|unit_id:ref:unit|nama|status:option:Draft,Diajukan,Disetujui', [
    ['RKA-U02/2027', 2027, 'Unit', 2, 'RKA Bagian Teknik 2027', 'Disetujui'], ['RKA-P/2027', 2027, 'Perusahaan', 1, 'RKA Perusahaan 2027', 'Draft']]),
  rka_item: _T('rka_id:ref:rka|akun_id:ref:akun|nama|volume:number|harga:rp', [
    [1, 5, 'Bahan kimia', 12, 2500000], [1, 5, 'Suku cadang pompa', 4, 7500000], [2, 5, 'Beban operasional umum', 1, 300000000]]),
  akas: _T('tahun:number|bulan:option:' + _BLN + '|level:option:' + _LV + '|unit_id:ref:unit|penerimaan:rp|pengeluaran:rp|status:option:Draft,Diajukan,Disetujui', [
    [2027, 'Januari', 'Unit', 2, 0, 25000000, 'Draft'], [2027, 'Januari', 'Perusahaan', 1, 500000000, 300000000, 'Disetujui']]),
  geser: _T('nomor|tgl:date|level:option:' + _LV + '|rka_id:ref:rka|dari_id:ref:akun|ke_id:ref:akun|jumlah:rp|status:option:Draft,Diajukan,Disetujui', [
    ['GSR-001/2027', '2027-03-01', 'Unit', 1, 5, 6, 5000000, 'Diajukan'], ['GSR-002/2027', '2027-04-01', 'Perusahaan', 2, 5, 6, 10000000, 'Draft']]),

  // ---- penatausahaan ----
  dokbayar: _T('jenis:option:SPD,SPP,SPCD|nomor|tgl:date|unit_id:ref:unit|nama|jumlah:rp|status:option:' + _ALUR, [
    ['SPD', 'SPD-001/2026', '2026-10-01', 2, 'Penyediaan dana operasional Oktober', 25000000, 'Disetujui'], ['SPP', 'SPP-001/2026', '2026-10-04', 2, 'Pembayaran bahan kimia', 30000000, 'Diajukan']]),
  kaskecil: _T('jenis:option:Pengisian,Belanja,Pertanggungjawaban|tgl:date|unit_id:ref:unit|nama|jumlah:rp|status:option:Draft,Final', [
    ['Pengisian', '2026-10-02', 2, 'Pengisian uang persediaan', 10000000, 'Final'], ['Belanja', '2026-10-08', 2, 'Belanja ATK dan BBM', 1500000, 'Draft']]),
  terima: _T('jenis:option:STPP,Nota Kredit,STS|nomor|tgl:date|nama|jumlah:rp|status:option:Draft,Final', [
    ['STPP', 'STPP-001/2026', '2026-10-02', 'Pendapatan air bulan September', 50000000, 'Final'], ['STS', 'STS-001/2026', '2026-10-03', 'Setoran ke bank', 50000000, 'Draft']]),
  biaya: _T('jenis:option:Penerimaan,Pengeluaran|nomor|tgl:date|nama|jumlah:rp|status:option:Draft,Final', [
    ['Penerimaan', 'PBY-001/2026', '2026-10-06', 'Penyertaan modal pemda', 200000000, 'Final'], ['Pengeluaran', 'PBY-002/2026', '2026-10-21', 'Angsuran pinjaman', 40000000, 'Draft']]),
  bku: _T('tgl:date|nomor|nama|buku:option:Tunai,Bank,Pajak|arah:option:Masuk,Keluar|akun_id:ref:akun|unit_id:ref:unit|jumlah:rp|status:option:Draft,Final', [
    ['2026-10-02', 'BKU-001', 'Penerimaan pendapatan air', 'Bank', 'Masuk', 4, 1, 50000000, 'Final'], ['2026-10-05', 'BKU-002', 'Belanja operasional', 'Tunai', 'Keluar', 5, 2, 20000000, 'Final']]),

  // ---- akuntansi ----
  jurnal: _T('nomor|tgl:date|nama|jenis:option:Umum,Penyesuaian,Koreksi,Penutup|sumber:option:Manual,Penerimaan,Pengeluaran|status:option:Draft,Final', [
    ['JU-001', '2026-10-02', 'Pendapatan air', 'Umum', 'Penerimaan', 'Final'], ['JU-002', '2026-10-05', 'Belanja operasional', 'Umum', 'Pengeluaran', 'Final']]),
  jurnal_item: _T('jurnal_id:ref:jurnal|akun_id:ref:akun|debit:rp|kredit:rp', [
    [1, 1, 50000000, 0], [1, 4, 0, 50000000], [2, 5, 20000000, 0], [2, 1, 0, 20000000]])
};
