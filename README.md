# NsistemDonatJS (prototipe, mode dataset)

Sistem pengelolaan keuangan dan aset Perumda Air Minum (dokumen Nsistem) di atas DonatJS. Tanpa backend: data di `dataset.js` + `localStorage`.
Buka `index.html` lewat server statis (mis. `python3 -m http.server`). Urutan menu: Aset, Penatausahaan, Anggaran, Akuntansi.

## Berkas
| Berkas | Isi |
|---|---|
| `dataset.js` | 25 tabel, 2 baris per tabel; helper `_T` |
| `nsistem.data.js` | `nsModul` (konfigurasi halaman) dan `nsMenu` (58 menu); data saja |
| `nmodul.js` | mesin modul: daftar, filter, cari, paging, drawer, Edit/Delete, rincian anak, tombol alur status |
| `laporan.js` | laporan hitung (Buku Besar, Laba/Rugi, Neraca, Arus Kas, LRA, Penyusutan, Rekap, Bulanan) dan Beranda |
| `donat/donat.js` | kerangka DonatJS, **diubah**: tipe field baru `number`, `rp`, `date`, `ref` |
| `app.js`, `svg/`, `style.css` | tidak diubah (disalin dari SiakadDonatJS) |

## Perubahan komponen (usulan no. 3)
- `donat.js` `d.view.input`: `number`, `rp` (rupiah bulat), `date`, `ref` (pilihan dari tabel lain, `arr` = nama tabel, nilai = id).
- Rincian baris (tabel anak) lewat `anak` di konfigurasi: RKA -> `rka_item`, Jurnal -> `jurnal_item`.
- `ui.*` di `app.js` tidak diubah.

## Cakupan terhadap Nsistem (58 menu)
Anggaran: RKA, Anggaran Kas, Pergeseran (Unit/Perusahaan). Penatausahaan: SPD, SPP, SPCD, Uang Persediaan (3), STPP, Nota Kredit, STS, BKU Pengeluaran/Penerimaan, Buku Bank/Tunai/Pajak (saldo berjalan), Pembiayaan (2), 3 laporan bulanan, LRA Unit/Perusahaan.
Akuntansi: Jurnal (Transaksi, Penyesuaian, Koreksi, Penutup; cek debit = kredit), Buku Besar, Arus Kas, Neraca, Laba/Rugi.
Aset: Perencanaan (4), Daftar Barang, Reclass (2, lewat Edit), BAST, Rekonsiliasi BAST, Mutasi, Penghapusan, Pemeliharaan, Kapitalisasi, Penyusutan, Persediaan, Pendistribusian, Rekap Daftar Barang, Kertas Kerja Sensus, Inventarisasi (5).

## Belum dibuat
UEB (istilahnya belum jelas), Beban Penyerta, Rekap Mapping, Kartu Persediaan, Laporan Mutasi/Penghapusan/Daftar Penyusutan terpisah (isinya tersedia di daftar masing-masing), E-Barcode.
Di luar lingkup sesuai keputusan: backend, login/hak akses, audit trail, kunci periode, ekspor PDF/Excel (hanya Cetak).

## Pengecualian aturan (perlu persetujuan)
`akun` 6 baris, `rka_item` 3, `jurnal_item` 4 (agar laporan bermakna). Tabel tanpa `status`: kategori-lokasi-aset memakai status sendiri; `rka_item`, `jurnal_item` tanpa `status`/`nama`.

## Belum diuji
Diuji dengan DOM tiruan di Node (57 keadaan halaman, semua rute menu, laporan balance). Belum dibuka di peramban: tampilan, form tambah/edit, simpan, dan tombol alur perlu dicoba manual. Jurnal Penyesuaian/Koreksi/Penutup kosong (data contoh hanya jurnal Umum).
