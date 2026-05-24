var app = new Vue({
  el: '#app',

  data: {
    // ── Data Referensi ──
    pengirimanList: [
      { kode: 'REG', nama: 'JNE Reguler (3-5 hari)' },
      { kode: 'EXP', nama: 'JNE Ekspres (1-2 hari)' }
    ],
    paket: [
      { kode: 'PAKET-UT-001', nama: 'PAKET IPS Dasar', isi: ['EKMA4116', 'EKMA4115'], harga: 120000 },
      { kode: 'PAKET-UT-002', nama: 'PAKET IPA Dasar', isi: ['BIOL4201', 'FISIP4001'], harga: 140000 }
    ],

    // ── Data Tracking (Object, key = nomor DO) ──
    tracking: {
      'DO2025-0001': {
        nim: '123456789',
        nama: 'Rina Wulandari',
        status: 'Dalam Perjalanan',
        ekspedisi: 'JNE Reguler (3-5 hari)',
        tanggalKirim: '2025-08-25',
        paket: 'PAKET-UT-001',
        total: 120000,
        perjalanan: [
          { waktu: '2025-08-25 10:12:20', keterangan: 'Penerimaan di Loket: TANGSEL' },
          { waktu: '2025-08-25 14:07:56', keterangan: 'Tiba di Hub: JAKSEL' },
          { waktu: '2025-08-26 08:44:01', keterangan: 'Diteruskan ke Kantor Tujuan' }
        ]
      }
    },

    // ── Form DO Baru ──
    formDO: {
      nim: '',
      nama: '',
      ekspedisi: '',
      paketKode: '',
      tanggalKirim: ''
    },
    errors: {}
  },

  // ── Computed ──
  computed: {
    // Hitung jumlah DO
    jumlahDO: function () {
      return Object.keys(this.tracking).length;
    },

    // Generate nomor DO otomatis
    nomorDOBaru: function () {
      var tahun = new Date().getFullYear();
      var urutan = this.jumlahDO + 1;
      var seq = ('0000' + urutan).slice(-4); 
      return 'DO' + tahun + '-' + seq;
    },

    // Ambil objek paket yang dipilih 
    paketDipilih: function () {
      if (!this.formDO.paketKode) return null;
      var kode = this.formDO.paketKode;
      return this.paket.find(function (p) { return p.kode === kode; }) || null;
    }
  },

  // ── Watchers ──
  watch: {
    // Reset error nim saat nim diketik
    'formDO.nim': function () {
      if (this.errors.nim) {
        this.$delete(this.errors, 'nim');
      }
    },

    // Pantau perubahan jumlah DO, log ke console
    jumlahDO: function (baru, lama) {
      if (baru > lama) {
        console.log('[SITTA] DO baru dibuat. Total DO: ' + baru);
      }
    }
  },

  // ── Methods ──
  methods: {
    // Isi tanggal hari ini
    pakaihariIni: function () {
      var today = new Date();
      var y = today.getFullYear();
      var m = ('0' + (today.getMonth() + 1)).slice(-2);
      var d = ('0' + today.getDate()).slice(-2);
      this.formDO.tanggalKirim = y + '-' + m + '-' + d;
    },

    // Kelas badge berdasarkan status
    statusKelas: function (status) {
      if (status === 'Terkirim') return 'badge-ok';
      if (status === 'Dalam Perjalanan') return 'badge-warn';
      return 'badge-danger';
    },

    // Validasi form DO
    validasiDO: function () {
      var err = {};
      if (!this.formDO.nim.trim())        err.nim         = 'NIM wajib diisi.';
      if (!this.formDO.nama.trim())       err.nama        = 'Nama wajib diisi.';
      if (!this.formDO.ekspedisi)         err.ekspedisi   = 'Pilih ekspedisi.';
      if (!this.formDO.paketKode)         err.paketKode   = 'Pilih paket bahan ajar.';
      if (!this.formDO.tanggalKirim)      err.tanggalKirim = 'Tanggal kirim wajib diisi.';
      this.errors = err;
      return Object.keys(err).length === 0;
    },

    // Tambah DO baru
    tambahDO: function () {
      if (!this.validasiDO()) return;

      var nomor   = this.nomorDOBaru;
      var paket   = this.paketDipilih;
      var now     = new Date();
      var waktuStr = now.getFullYear() + '-'
        + ('0' + (now.getMonth() + 1)).slice(-2) + '-'
        + ('0' + now.getDate()).slice(-2) + ' '
        + ('0' + now.getHours()).slice(-2) + ':'
        + ('0' + now.getMinutes()).slice(-2) + ':'
        + ('0' + now.getSeconds()).slice(-2);

      // Vue mendeteksi penambahan property baru pada objek
      Vue.set(this.tracking, nomor, {
        nim:          this.formDO.nim.trim(),
        nama:         this.formDO.nama.trim(),
        status:       'Dalam Perjalanan',
        ekspedisi:    this.formDO.ekspedisi,
        tanggalKirim: this.formDO.tanggalKirim,
        paket:        paket.kode,
        total:        paket.harga,
        perjalanan: [
          { waktu: waktuStr, keterangan: 'DO dibuat – menunggu proses pengiriman' }
        ]
      });

      // Reset form
      this.formDO = { nim: '', nama: '', ekspedisi: '', paketKode: '', tanggalKirim: '' };
      this.errors = {};
      alert('DO ' + nomor + ' berhasil dibuat!');
    }
  }
});
