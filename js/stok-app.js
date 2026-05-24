var app = new Vue({
  el: '#app',

  data: {
    // ── Data Referensi ──
    upbjjList: ['Jakarta', 'Surabaya', 'Makassar', 'Padang', 'Denpasar'],
    kategoriList: ['MK Wajib', 'MK Pilihan', 'Praktikum', 'Problem-Based'],

    // ── Data Stok ──
    stok: [
      {
        kode: 'EKMA4116',
        judul: 'Pengantar Manajemen',
        kategori: 'MK Wajib',
        upbjj: 'Jakarta',
        lokasiRak: 'R1-A3',
        harga: 65000,
        qty: 28,
        safety: 20,
        catatanHTML: '<em>Edisi 2024, cetak ulang</em>'
      },
      {
        kode: 'EKMA4115',
        judul: 'Pengantar Akuntansi',
        kategori: 'MK Wajib',
        upbjj: 'Jakarta',
        lokasiRak: 'R1-A4',
        harga: 60000,
        qty: 7,
        safety: 15,
        catatanHTML: '<strong>Cover baru</strong>'
      },
      {
        kode: 'BIOL4201',
        judul: 'Biologi Umum (Praktikum)',
        kategori: 'Praktikum',
        upbjj: 'Surabaya',
        lokasiRak: 'R3-B2',
        harga: 80000,
        qty: 12,
        safety: 10,
        catatanHTML: 'Butuh <u>pendingin</u> untuk kit basah'
      },
      {
        kode: 'FISIP4001',
        judul: 'Dasar-Dasar Sosiologi',
        kategori: 'MK Pilihan',
        upbjj: 'Makassar',
        lokasiRak: 'R2-C1',
        harga: 55000,
        qty: 0,
        safety: 8,
        catatanHTML: 'Stok <i>menipis</i>, prioritaskan reorder'
      }
    ],

    // ── State Filter & Sort ──
    filterUpbjj: '',
    filterKategori: '',
    filterReorder: '',
    sortBy: '',
    sortOrder: 'asc',

    // ── Modal ──
    showModalTambah: false,
    showModalEdit: false,
    editIndex: null,

    // ── Form & Validasi ──
    form: {
      kode: '', judul: '', kategori: '', upbjj: '',
      lokasiRak: '', harga: 0, qty: 0, safety: 0, catatanHTML: ''
    },
    errors: {}
  },

  // ── Computed ──
  computed: {
    filteredStok: function () {
      var hasil = this.stok.slice();

      // Filter UT-Daerah
      if (this.filterUpbjj) {
        hasil = hasil.filter(function (s) { return s.upbjj === this.filterUpbjj; }, this);
      }

      // Filter Kategori (hanya aktif jika UT-Daerah dipilih)
      if (this.filterUpbjj && this.filterKategori) {
        hasil = hasil.filter(function (s) { return s.kategori === this.filterKategori; }, this);
      }

      // Filter Reorder
      if (this.filterReorder === 'menipis') {
        hasil = hasil.filter(function (s) { return s.qty > 0 && s.qty < s.safety; });
      } else if (this.filterReorder === 'kosong') {
        hasil = hasil.filter(function (s) { return s.qty === 0; });
      }

      // Sort
      if (this.sortBy) {
        var key = this.sortBy;
        var order = this.sortOrder;
        hasil.sort(function (a, b) {
          var valA = a[key];
          var valB = b[key];
          if (typeof valA === 'string') valA = valA.toLowerCase();
          if (typeof valB === 'string') valB = valB.toLowerCase();
          if (valA < valB) return order === 'asc' ? -1 : 1;
          if (valA > valB) return order === 'asc' ? 1 : -1;
          return 0;
        });
      }

      return hasil;
    }
  },

  // ── Watchers ──
  watch: {
    filterUpbjj: function () {
      this.filterKategori = '';
    },

    stok: {
      deep: true,
      handler: function (newStok) {
        var perluReorder = newStok.filter(function (s) { return s.qty < s.safety; });
        if (perluReorder.length > 0) {
          console.log('[SITTA] Peringatan: ' + perluReorder.length + ' bahan ajar perlu re-order.');
        }
      }
    }
  },

  // ── Methods ──
  methods: {
    // Reset semua filter
    resetFilter: function () {
      this.filterUpbjj = '';
      this.filterKategori = '';
      this.filterReorder = '';
      this.sortBy = '';
      this.sortOrder = 'asc';
    },

    // Buka modal tambah
    bukaModalTambah: function () {
      this.form = { kode: '', judul: '', kategori: '', upbjj: '', lokasiRak: '', harga: 0, qty: 0, safety: 0, catatanHTML: '' };
      this.errors = {};
      this.showModalTambah = true;
    },

    // Buka modal edit
    bukaModalEdit: function (item) {
      this.editIndex = this.stok.indexOf(item);
      this.form = Object.assign({}, item);
      this.errors = {};
      this.showModalEdit = true;
    },

    // Tutup semua modal
    tutupModal: function () {
      this.showModalTambah = false;
      this.showModalEdit = false;
      this.editIndex = null;
    },

    // Validasi form tambah
    validasiForm: function () {
      var err = {};
      if (!this.form.kode.trim())      err.kode      = 'Kode MK wajib diisi.';
      if (!this.form.judul.trim())     err.judul     = 'Judul MK wajib diisi.';
      if (!this.form.kategori)         err.kategori  = 'Pilih kategori.';
      if (!this.form.upbjj)            err.upbjj     = 'Pilih UT-Daerah.';
      if (!this.form.lokasiRak.trim()) err.lokasiRak = 'Lokasi rak wajib diisi.';
      if (this.form.harga < 0)         err.harga     = 'Harga tidak boleh negatif.';
      if (this.form.qty < 0)           err.qty       = 'Stok tidak boleh negatif.';
      if (this.form.safety < 0)        err.safety    = 'Safety stock tidak boleh negatif.';

      // Cek kode duplikat
      var duplikat = this.stok.some(function (s) { return s.kode === this.form.kode.trim(); }, this);
      if (duplikat) err.kode = 'Kode MK sudah ada.';

      this.errors = err;
      return Object.keys(err).length === 0;
    },

    // Simpan data baru
    simpanTambah: function () {
      if (!this.validasiForm()) return;
      this.stok.push({
        kode:        this.form.kode.trim().toUpperCase(),
        judul:       this.form.judul.trim(),
        kategori:    this.form.kategori,
        upbjj:       this.form.upbjj,
        lokasiRak:   this.form.lokasiRak.trim(),
        harga:       this.form.harga,
        qty:         this.form.qty,
        safety:      this.form.safety,
        catatanHTML: this.form.catatanHTML
      });
      this.tutupModal();
    },

    // Simpan perubahan edit
    simpanEdit: function () {
      if (this.editIndex === null) return;
      Vue.set(this.stok, this.editIndex, Object.assign({}, this.form));
      this.tutupModal();
    }
  }
});
