/* Laporan Nsistem (dihitung dari dataset.js, hanya baca, tombol Cetak) dan Beranda.
   Rute: lap/<laporan>/<param>. Komponen bersama: ui di app.js; fungsi bantu: nm di nmodul.js. */
var lap = {
    // cols = [[judul, kunci, rata kanan]]; rows = [{kunci: teks}]
    tampil: function(judul, sub, cols, rows) {
        var c = cols.map(function(x) { return { t: x[0], k: x[1], s: x[2] ? 'text-align:right' : '' }; });
        rows.forEach(function(r, i) { r.id = i + 1; });
        d.gebi('content').innerHTML = ui.panel(ui.head(judul, sub), '<div class="aksi-bar">' + ui.btn('Cetak', 'check', 'window.print()', true, 'Info') + '</div><div class="gTable">' + ui.table(c, rows) + '</div>');
        ui.gambar();
    },
    u: function(n) { return nm.uang(n); },
    // saldo per akun dari jurnal_item
    sal: function() {
        var o = {}; nm.tbl('akun').forEach(function(a) { o[a.id] = { a: a, D: 0, K: 0 }; });
        nm.tbl('jurnal_item').forEach(function(i) { var x = o[i.akun_id]; if (x) { x.D += Number(i.debit); x.K += Number(i.kredit); } });
        return Object.keys(o).map(function(k) { var x = o[k]; x.S = x.a.saldo_normal === 'Debit' ? x.D - x.K : x.K - x.D; return x; });
    },
    jumlah: function(tipe) { return lap.sal().filter(function(x) { return x.a.tipe === tipe; }).reduce(function(s, x) { return s + x.S; }, 0); },

    controller: {
        bukubesar: function() {
            var s = lap.sal(), D = 0, K = 0, rows = s.map(function(x) { D += x.D; K += x.K; return { kode: x.a.kode, akun: x.a.nama, D: lap.u(x.D), K: lap.u(x.K), S: lap.u(x.S) }; });
            rows.push({ kode: '', akun: 'TOTAL', D: lap.u(D), K: lap.u(K), S: D === K ? 'Seimbang' : 'Tidak seimbang' });
            lap.tampil('Buku Besar', 'Saldo per akun dari seluruh jurnal', [['Kode', 'kode'], ['Akun', 'akun'], ['Debit', 'D', 1], ['Kredit', 'K', 1], ['Saldo', 'S', 1]], rows);
        },
        labarugi: function() {
            var s = lap.sal(), rows = [], p = lap.jumlah('Pendapatan'), b = lap.jumlah('Beban');
            ['Pendapatan', 'Beban'].forEach(function(t) {
                rows.push({ n: t.toUpperCase(), v: '' });
                s.filter(function(x) { return x.a.tipe === t; }).forEach(function(x) { rows.push({ n: x.a.kode + ' ' + x.a.nama, v: lap.u(x.S) }); });
            });
            rows.push({ n: 'LABA (RUGI) BERSIH', v: lap.u(p - b) });
            lap.tampil('Laba / Rugi', 'Pendapatan dikurangi beban', [['Uraian', 'n'], ['Jumlah', 'v', 1]], rows);
        },
        neraca: function() {
            var s = lap.sal(), rows = [], laba = lap.jumlah('Pendapatan') - lap.jumlah('Beban');
            ['Aset', 'Kewajiban', 'Ekuitas'].forEach(function(t) {
                rows.push({ n: t.toUpperCase(), v: '' });
                s.filter(function(x) { return x.a.tipe === t; }).forEach(function(x) { rows.push({ n: x.a.kode + ' ' + x.a.nama, v: lap.u(x.S) }); });
                if (t === 'Ekuitas') { rows.push({ n: 'Laba (rugi) berjalan', v: lap.u(laba) }); }
            });
            var A = lap.jumlah('Aset'), P = lap.jumlah('Kewajiban') + lap.jumlah('Ekuitas') + laba;
            rows.push({ n: 'TOTAL ASET', v: lap.u(A) }, { n: 'TOTAL KEWAJIBAN + EKUITAS', v: lap.u(P) }, { n: 'Keseimbangan', v: A === P ? 'Seimbang' : 'Tidak seimbang' });
            lap.tampil('Neraca', 'Posisi keuangan dari saldo jurnal', [['Uraian', 'n'], ['Jumlah', 'v', 1]], rows);
        },
        aruskas: function() {
            var kas = nm.tbl('akun').find(function(a) { return a.kode === '1101'; }) || {}, s = 0, rows = [];
            nm.tbl('jurnal_item').filter(function(i) { return i.akun_id == kas.id; }).map(function(i) { return { i: i, j: nm.cari('jurnal', i.jurnal_id) }; })
                .sort(function(a, b) { return a.j.tgl < b.j.tgl ? -1 : 1; }).forEach(function(x) {
                    s += Number(x.i.debit) - Number(x.i.kredit);
                    rows.push({ tgl: nm.tgl(x.j.tgl), n: x.j.nama, m: lap.u(x.i.debit), k: lap.u(x.i.kredit), s: lap.u(s) });
                });
            lap.tampil('Arus Kas', 'Mutasi akun Kas (1101) dari jurnal', [['Tanggal', 'tgl'], ['Uraian', 'n'], ['Masuk', 'm', 1], ['Keluar', 'k', 1], ['Saldo kas', 's', 1]], rows);
        },
        // param: unit | perusahaan. Anggaran dari rka_item (menurut level), realisasi dari bku keluar pada akun yang dianggarkan
        lra: function(p) {
            var lv = p === 'unit' ? 'Unit' : 'Perusahaan', g = {};
            nm.tbl('rka_item').forEach(function(i) {
                var h = nm.cari('rka', i.rka_id); if (!h || h.level !== lv) { return; }
                var u = lv === 'Unit' ? h.unit_id : 0, k = u + '|' + i.akun_id; g[k] = g[k] || { u: u, a: i.akun_id, ang: 0, real: 0 }; g[k].ang += i.volume * i.harga;
            });
            nm.tbl('bku').forEach(function(b) { var k = (lv === 'Unit' ? b.unit_id : 0) + '|' + b.akun_id; if (b.arah === 'Keluar' && g[k]) { g[k].real += Number(b.jumlah); } });
            var rows = Object.keys(g).map(function(k) { var x = g[k]; return { u: x.u ? nm.lbl(nm.cari('unit', x.u)) : 'Perusahaan', a: nm.lbl(nm.cari('akun', x.a)), ang: lap.u(x.ang), re: lap.u(x.real), sisa: lap.u(x.ang - x.real), pct: (x.ang ? (x.real / x.ang * 100).toFixed(1) : '0') + '%' }; });
            lap.tampil('LRA ' + lv, 'Laporan Realisasi Anggaran', [['Unit', 'u'], ['Akun', 'a'], ['Anggaran', 'ang', 1], ['Realisasi', 're', 1], ['Sisa', 'sisa', 1], ['%', 'pct', 1]], rows);
        },
        // garis lurus: (nilai + pemeliharaan yang dikapitalisasi) / umur kategori; akumulasi per bulan sampai hari ini
        penyusutan: function() {
            var n = new Date(), rows = nm.tbl('aset').filter(function(a) { return a.status !== 'Dihapus'; }).map(function(a) {
                var kat = nm.cari('kategori', a.kategori_id) || {}, umur = Number(kat.umur) || 0, kap = 0, t = String(a.tgl_perolehan).split('-');
                nm.tbl('pelihara').forEach(function(p) { if (p.aset_id == a.id && p.kapitalisasi === 'Ya') { kap += Number(p.biaya); } });
                var dasar = Number(a.nilai) + kap, bln = Math.max(0, (n.getFullYear() - t[0]) * 12 + (n.getMonth() + 1 - t[1])), thn = umur ? dasar / umur : 0, akum = Math.min(dasar, Math.round(thn / 12 * bln));
                return { k: a.kode, n: a.nama, d: lap.u(dasar), um: umur + ' th', th: lap.u(Math.round(thn)), ak: lap.u(akum), nb: lap.u(dasar - akum) };
            });
            lap.tampil('Penyusutan Barang', 'Metode garis lurus, per ' + n.toLocaleDateString('id-ID'), [['Kode', 'k'], ['Nama', 'n'], ['Nilai + kapitalisasi', 'd', 1], ['Umur', 'um'], ['Per tahun', 'th', 1], ['Akumulasi', 'ak', 1], ['Nilai buku', 'nb', 1]], rows);
        },
        rekap: function() {
            var rows = nm.tbl('kategori').map(function(k) {
                var l = nm.tbl('aset').filter(function(a) { return a.kategori_id == k.id && a.status !== 'Dihapus'; });
                return { k: nm.lbl(k), j: String(l.length), v: lap.u(l.reduce(function(s, a) { return s + Number(a.nilai); }, 0)) };
            });
            lap.tampil('Rekap Daftar Barang', 'Jumlah dan nilai perolehan per kategori', [['Kategori', 'k'], ['Jumlah', 'j', 1], ['Nilai perolehan', 'v', 1]], rows);
        },
        // param: pengeluaran | penerimaan | pembiayaan
        bulanan: function(p) {
            var src = p === 'pembiayaan' ? nm.tbl('biaya') : nm.tbl('bku').filter(function(b) { return b.arah === (p === 'penerimaan' ? 'Masuk' : 'Keluar'); }), g = {};
            src.forEach(function(r) { var k = String(r.tgl).slice(0, 7); g[k] = g[k] || { n: 0, v: 0 }; g[k].n++; g[k].v += Number(r.jumlah); });
            var rows = Object.keys(g).sort().map(function(k) { return { b: k.slice(5) + '/' + k.slice(0, 4), n: String(g[k].n), v: lap.u(g[k].v) }; });
            lap.tampil('Laporan ' + p.charAt(0).toUpperCase() + p.slice(1) + ' Bulanan', 'Rekap per bulan', [['Bulan', 'b'], ['Transaksi', 'n', 1], ['Jumlah', 'v', 1]], rows);
        }
    }
};

var beranda = {
    controller: {
        beranda: function() {
            var aset = nm.tbl('aset').filter(function(a) { return a.status !== 'Dihapus'; }), ang = nm.tbl('rka_item').reduce(function(s, i) { return s + i.volume * i.harga; }, 0),
                kas = lap.sal().filter(function(x) { return x.a.kode === '1101'; })[0];
            d.gebi('content').innerHTML = '<div class="dash">' + ui.head('Nsistem', 'Sistem Pengelolaan Keuangan dan Aset Perumda Air Minum') + '<div class="row">' + ui.renderKpi([
                { nama: 'Jumlah Aset', isi: aset.length, icon: 'database' },
                { nama: 'Nilai Perolehan', isi: nm.uang(aset.reduce(function(s, a) { return s + Number(a.nilai); }, 0)), icon: 'menu' },
                { nama: 'Total Anggaran (RKA)', isi: nm.uang(ang), icon: 'check' },
                { nama: 'Saldo Kas', isi: nm.uang(kas ? kas.S : 0), icon: 'house' }]) + '</div></div>';
            ui.gambar();
        },
        view: function() { beranda.controller.beranda(); }
    }
};
