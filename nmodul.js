/* Mesin modul Nsistem: satu konfigurasi (nsistem.data.js) = satu halaman daftar bergaya mkuliah.js (filter, cari, paging,
   drawer ringkasan, Edit/Delete, rincian anak, alur status). Data dari dataset.js. Komponen bersama: ui di app.js. */
var nm = {
    ds: function() { d.service.init(); return dataset; },
    tbl: function(tb) { return nm.ds()[tb].data; },
    cari: function(tb, id) { return nm.tbl(tb).find(function(r) { return r.id == id; }); },
    tipe: function(tb, k) { return nm.ds()[tb].tipe.find(function(t) { return t.id === k; }) || {}; },
    lbl: function(r) { return r ? [r.kode || r.nomor, r.nama].filter(Boolean).join(' - ') : ''; },
    uang: function(n) { return 'Rp ' + Number(n || 0).toLocaleString('id-ID'); },
    tgl: function(s) { var p = String(s || '').split('-'); return p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : (s || ''); },
    judul: function(k) { k = k.replace(/_id$/, '').replace(/_/g, ' '); return k.charAt(0).toUpperCase() + k.slice(1); },
    warna: function(v) {
        var m = { Draft: '#8a8f98', Nonaktif: '#8a8f98', Dihapus: '#8a8f98', Diajukan: '#e0a100', 'Rusak Ringan': '#e0a100', 'Rusak Berat': '#d64545', 'Tidak Ditemukan': '#d64545', 'Tidak seimbang': '#d64545' };
        return m[v] || (/^(Aktif|Final|Dicairkan|Baik|Ditemukan|Terekonsiliasi|Seimbang)$/.test(v) ? '#2e9e5b' : '#2b9fc9');
    },
    // tampilan satu nilai menurut tipe field (rp, date, ref, badge status)
    fmt: function(tb, k, v) {
        var t = nm.tipe(tb, k), e = ui.esc;
        if (t.nama === 'rp') { return nm.uang(v); }
        if (t.nama === 'date') { return e(nm.tgl(v)); }
        if (t.nama === 'ref') { return e(nm.lbl(nm.cari(t.arr, v))); }
        if (t.nama === 'option' && /^(status|kondisi|hasil)$/.test(k) && v) { return ui.badge(v, nm.warna(v)); }
        return e(v);
    },
    // baris + teks kunci asing (k_t) untuk pencarian
    row: function(tb, r) {
        var o = Object.assign({}, r);
        nm.ds()[tb].tipe.forEach(function(t) { if (t.nama === 'ref') { o[t.id + '_t'] = nm.lbl(nm.cari(t.arr, r[t.id])); } });
        return o;
    },
    // kolom hitung ('#nama' di cols)
    hit: {
        total: { t: 'Total', s: 'text-align:right', f: function(r) { var s = 0; nm.tbl('rka_item').forEach(function(i) { if (i.rka_id == r.id) { s += i.volume * i.harga; } }); return nm.uang(s); } },
        jml: { t: 'Jumlah', s: 'text-align:right', f: function(r) { return nm.uang(r.volume * r.harga); } },
        nilai: { t: 'Nilai', s: 'text-align:right', f: function(r) { return nm.uang(r.stok * r.harga); } },
        seimbang: { t: 'Debit = Kredit', f: function(r) {
            var D = 0, K = 0; nm.tbl('jurnal_item').forEach(function(i) { if (i.jurnal_id == r.id) { D += Number(i.debit); K += Number(i.kredit); } });
            var s = D === K ? 'Seimbang' : 'Tidak seimbang'; return ui.badge(s, nm.warna(s)) + ' ' + nm.uang(D);
        } },
        saldo: { t: 'Saldo buku', s: 'text-align:right', f: function(r) {
            var s = 0; nm.tbl('bku').forEach(function(b) { if (b.buku === r.buku && (b.tgl < r.tgl || (b.tgl === r.tgl && b.id <= r.id))) { s += (b.arah === 'Masuk' ? 1 : -1) * Number(b.jumlah); } });
            return nm.uang(s);
        } }
    },
    kolom: function(tb, keys) {
        return keys.map(function(k) {
            if (k.charAt(0) === '#') { var h = nm.hit[k.slice(1)]; return { t: h.t, s: h.s, v: h.f }; }
            return { t: nm.judul(k), s: nm.tipe(tb, k).nama === 'rp' ? 'text-align:right' : '', v: function(r) { return nm.fmt(tb, k, r[k]); } };
        });
    },
    defs: function(tb, keys) {
        return keys.map(function(k) {
            var t = nm.tipe(tb, k), ref = t.nama === 'ref';
            return { k: k, label: nm.judul(k), all: 'Semua ' + nm.judul(k), angka: ref,
                opsi: ref ? function() { return nm.tbl(t.arr).map(function(r) { return { id: r.id, nama: nm.lbl(r) }; }); } : null,
                nilai: function(r) { return r[k]; } };
        });
    },
    // form tambah (DonatJS) untuk tabel tb dengan nilai awal row
    baru: function(key, tb, row, judul) {
        d.service.init(); modul = key; d.service.param.t = tb;
        d.model.add.input.tipe = dataset[tb].tipe; d.model.add.input.data = row;
        d.sidePanel(judul, d.view.edit(d.model.add)); ui.gambar();
    },

    buat: function(key, c) {
        var tb = c.tb, M = window[key] = {}, e = ui.esc;
        var kosong = function(t) { var o = {}; nm.ds()[t].tipe.forEach(function(x) { o[x.id] = ''; }); return o; };
        M.st = { p: '', f: {}, list: { q: '', rpp: 10, page: 1 } };
        M.defs = nm.defs(tb, c.filter);
        M.cols = nm.kolom(tb, c.cols);
        M.kolom = c.cari.map(function(k) { return nm.tipe(tb, k).nama === 'ref' ? k + '_t' : k; });
        M.all = function() { return nm.tbl(tb).map(function(r) { return nm.row(tb, r); }); };
        M.rows = function() { return ui.filterRows(M.all(), M.defs, M.st.f, M.st.list.q, M.kolom); };
        M.bar = function() { return { fn: key + '.controller.filter', st: M.st.f, l: M.st.list, defs: M.defs, rows: M.all, kolom: M.kolom, cari: { fn: key + '.controller.kset', ph: 'Cari ' + c.judul } }; };
        M.pre = function() { return (c.preset || {})[M.st.p] || {}; };
        M.show = function() {
            d.gebi('content').innerHTML = ui.listPage(ui.head(M.pre().judul || c.judul, c.sub || ''), ui.btn('Tambah', 'plus', key + '.controller.tambah()', true) + ui.filter(M.bar()));
            M.controller.draw();
        };
        M.controller = {
            view: function() { M.show(); },
            filter: function(k, v) { ui.filterSet(M.st.f, M.st.list, k, v, M.defs); M.controller.draw(); },
            kset: function(k, v) { ui.query(M.st.list, k, v); M.controller.draw(); },
            go: function(n) { M.st.list.page = n; M.controller.draw(); },
            draw: function() { ui.filter(M.bar(), true); ui.list({ rows: M.rows(), l: M.st.list, cols: M.cols, click: key + '.controller.edit', go: key + '.controller.go' }); },

            tambah: function() {
                var b = kosong(tb), p = M.pre();
                Object.keys(p).forEach(function(k) { if (k !== 'judul') { b[k] = p[k]; } });
                if (c.alur) { b.status = c.alur[0]; }
                nm.baru(key, tb, b, 'Tambah ' + (p.judul || c.judul));
            },

            // klik baris -> drawer ringkasan (+ rincian anak, tombol alur); "Edit" = form DonatJS
            edit: function(id, mode) {
                var r = nm.cari(tb, id); if (!r) { return; }
                var ring = ui.detail(nm.ds()[tb].tipe.filter(function(t) { return t.nama !== 'hidden'; }).map(function(t) { return [nm.judul(t.id), nm.fmt(tb, t.id, r[t.id])]; })), aksi = '';
                if (c.alur) { var i = c.alur.indexOf(r.status); if (i >= 0 && i < c.alur.length - 1) { aksi = ui.btn('Lanjut: ' + c.alur[i + 1], 'check', key + '.controller.alur(' + id + ')', true, 'Add'); } }
                if (c.anak) {
                    var a = c.anak, rs = nm.tbl(a.tb).filter(function(x) { return x[a.fk] == id; }).map(function(x) { return nm.row(a.tb, x); });
                    ring += '<h4 style="margin:14px 0 6px">' + e(a.judul) + '</h4>' + (rs.length ? ui.table(nm.kolom(a.tb, a.cols), rs, key + '.controller.anakEdit') : '<p>Belum ada rincian.</p>') +
                        '<div class="aksi-bar">' + ui.btn('Tambah ' + a.judul, 'plus', key + '.controller.anakBaru(' + id + ')', true) + '</div>';
                }
                ui.drawer({ judul: nm.lbl(r) || (c.judul + ' #' + id), tb: tb, modul: key, row: r, mode: mode, aksi: aksi, ringkas: ring,
                    back: key + '.controller.edit(' + id + ')', edit: key + ".controller.edit(" + id + ",'form')", hapus: key + '.controller.hapus(' + id + ')' });
            },
            alur: function(id) {
                var r = nm.cari(tb, id), i = c.alur.indexOf(r.status); if (i < 0 || i >= c.alur.length - 1) { return; }
                d.service.local({ mod: 'update', t: tb, id: id, data: Object.assign({}, r, { status: c.alur[i + 1] }) });
                d.info('Status: ' + c.alur[i + 1]); M.controller.draw(); M.controller.edit(id);
            },
            hapus: function(id) {
                var r = nm.cari(tb, id); if (!r) { return; }
                ui.hapusRow(tb, id, 'Hapus ' + c.judul, 'Yakin menghapus <b>' + e(nm.lbl(r) || '#' + id) + '</b>? Tindakan ini tidak dapat dibatalkan.', M.show);
            }
        };
        if (c.anak) {
            var a = c.anak;
            M.controller.anakBaru = function(pid) { var b = kosong(a.tb); b[a.fk] = pid; nm.baru(key, a.tb, b, 'Tambah ' + a.judul); };
            M.controller.anakEdit = function(id) {
                var x = nm.cari(a.tb, id); if (!x) { return; }
                ui.drawer({ judul: a.judul + ' #' + id, tb: a.tb, modul: key, row: x, mode: 'form', kembali: 'Induk', back: key + '.controller.edit(' + x[a.fk] + ')', hapus: key + '.controller.anakHapus(' + id + ')' });
            };
            M.controller.anakHapus = function(id) {
                var x = nm.cari(a.tb, id); if (!x) { return; }
                ui.hapusRow(a.tb, id, 'Hapus ' + a.judul, 'Yakin menghapus rincian ini?', function() { M.show(); M.controller.edit(x[a.fk]); });
            };
        }
        // rute: kunci/kunci/<preset>; preset memasang filter awal
        M.controller[key] = function(p) {
            M.st.p = (p && c.preset && c.preset[p]) ? p : ''; M.st.list.q = ''; M.st.list.page = 1;
            M.defs.forEach(function(f) { M.st.f[f.k] = f.angka ? 0 : ''; });
            var pr = M.pre(); Object.keys(pr).forEach(function(k) { if (k !== 'judul') { M.st.f[k] = pr[k]; } });
            M.show();
        };
        return M;
    },

    // ----- menu sidebar (nsMenu) -----
    toggle: function(n) { var g = document.querySelector('#leftmenu li.grp[data-grp="' + n + '"]'); if (g) { g.classList.toggle('open'); } },
    menu: function() {
        var ul = document.getElementById('leftmenu'); if (!ul || ul.querySelector('li.grp')) { return; }
        ul.insertAdjacentHTML('beforeend', nsMenu.map(function(g, n) {
            return '<li class="grp" data-grp="' + n + '"><div class="grp-t" onclick="nm.toggle(' + n + ')"><span>' + ui.esc(g.g) + '</span><i></i></div><ul class="sub">' +
                g.i.map(function(i) { return '<li data-path="' + i[1] + '" onclick="navigate(\'' + i[1] + '\')">' + ui.esc(i[0]) + '</li>'; }).join('') + '</ul></li>';
        }).join(''));
        nm.sync();
    },
    sync: function() {
        var cur = (window.location.search || '').replace('?', '').toLowerCase(), hit = null;
        document.querySelectorAll('#leftmenu li.active').forEach(function(x) { x.classList.remove('active'); });
        document.querySelectorAll('#leftmenu li[data-path]').forEach(function(li) { if (li.getAttribute('data-path').toLowerCase() === cur) { hit = li; } });
        if (hit) { hit.classList.add('active'); for (var p = hit.parentNode; p && p.id !== 'leftmenu'; p = p.parentNode) { if (p.classList && p.classList.contains('grp')) { p.classList.add('open', 'has-active'); } } }
    }
};
Object.keys(nsModul).forEach(function(k) { nm.buat(k, nsModul[k]); });
(function() {
    var asli = window.navigate;
    window.navigate = function(path) { asli(path); nm.sync(); };
    window.addEventListener('popstate', nm.sync);
    document.addEventListener('DOMContentLoaded', nm.menu);
})();
