# Anamnesis

Teman koas menuju UKNPDPD dan OSCE: https://futuredocan.github.io

Isi web ini terkunci. Materi, soal, resep, obat, dan daftar video dipasang dalam bentuk terenkripsi (`data/*.bin`) dan hanya terbuka untuk akun yang dibuat pengelola. Nama akun dan sandinya tidak pernah ditulis terbuka di repo ini. Daftar video memakai kunci tersendiri, jadi hanya terbuka untuk akun yang diberi hak.

- 14 stase, 153 topik. Lantai Inti dan Lanjut terbuka setelah lantai di bawahnya lulus.
- Wajib tahu: 498 penyakit di standar kompetensi 2026 ditambah level 1 sampai 4 dari standar lama, lengkap dengan apa yang harus dikenali, dilakukan, dan kapan dirujuk, berapa kali keluar di 9 periode ujian, dan kuis tebak penyakit.
- Battle lawan penyakit, duel satu HP, dan tantang teman lewat link.
- Tryout soal UKNPDPD per periode ujian, ditulis ulang dari rekap ingatan peserta. Pembahasan tiap nomor baru terbuka setelah tryoutnya dikumpulkan.
- Tryout latihan setiap selesai stase dan sebulan sekali, lengkap dengan rapor dan rencana belajar.
- Menulis resep di kertas, diketik atau dengan tangan, untuk tiap stase. Resepnya ditelaah seperti di apotek: administratif, farmasetik, dan klinis, menurut Peraturan BPOM 5/2026 dan Permenkes 73/2016.
- Lemari obat: arah kerja, fungsi, dosis, dan aturan pakai hampir 300 obat.
- 215 gambar asli (anatomi, PA, lab mikro, apusan darah, rontgen, tanda klinis) di kartu teori, soal, flashcard, dan Atlas gambar, dengan 90 soal bergambar.
- Flashcard berjadwal, tebak gambar, tebak EKG, dan latihan OSCE.

Semua berjalan di peramban, tanpa server sendiri. Nama dan progres tiap akun disimpan terpisah di perangkat pemakai. Bila pemilik web masuk dengan Google, progresnya juga disimpan di ruang tersembunyi Google Drive miliknya sendiri, dan video serta berkas diputar langsung dari Drive dengan akunnya.

Materi dan soal disusun dengan bantuan AI dari pedoman yang disebut di tiap topik. Pakai untuk belajar, bukan untuk keputusan klinis, dan cocokkan dosis dengan PNPK atau PPK terbaru.

## Akun

Pengelola mengatur akun langsung di web: ketuk inisial di kanan atas, lalu Kelola akun. Di sana akun bisa dibuat, dimatikan, dikeluarkan dari semua perangkat, diganti sandinya, atau dihapus. Jumlahnya tidak dibatasi.

- Semua akun ada di `data/akun.json` dalam bentuk terenkripsi. Catatan lengkapnya (nama dan sandi) hanya terbuka dengan akun pengelola.
- Halaman Kelola akun menyimpan ke repo ini lewat GitHub, memakai kunci (fine-grained token, izin Contents) milik pengelola yang hanya ada di perangkatnya. Jadi sebelum mengubah web dari komputer, `git pull` dulu.
- Perangkat memeriksa daftar akun saat dibuka, saat kembali ke layar, saat tersambung internet, dan tiap 3 menit. Akun yang dimatikan langsung keluar, dan harus masuk ulang setelah dinyalakan lagi.
- Akun selain pengelola masuk ulang tiap 30 hari (bisa diatur per akun) dan berhenti setelah 3 hari tanpa internet. Akun pengelola tidak pernah keluar sendiri.
- Nomor `r` di `data/akun.json` harus selalu naik. Jangan mengembalikan berkas itu ke versi lama, karena perangkat akan mengabaikannya.

Batasnya: berkas terkuncinya ada di repo publik. Orang yang paham pemrograman dan pernah punya akun bisa saja menyimpan kunci isinya, lalu membuka salinan yang sama lagi nanti. Bila itu terjadi, jalankan perintah `ganti` di bawah supaya isi yang terbit setelahnya memakai kunci baru.

## Mengubah isi

Materi asli dibuka ke folder `materi/`, yang tidak ikut ke GitHub. KODE adalah sandi akun pengelola.

```
KODE=... node alat/kunci.mjs buka          # data/*.bin menjadi materi/*.json
KODE=... node alat/kunci.mjs tutup         # dikunci lagi, versi di sw.js ikut diperbarui
KODE=... node alat/kunci.mjs akun          # daftar akun
KODE=... node alat/kunci.mjs tambah Nama   # akun baru; juga mati, nyala, ulang, dan hapus
KODE=... node alat/kunci.mjs ganti         # kunci isi baru untuk semua berkas, akun yang ada tetap berlaku
node uji/akun.mjs                          # periksa gembok akun; dengan KODE, daftar yang terpasang ikut diperiksa
```

Setelah mengubah css, js, atau index.html saja, cukup `node alat/kunci.mjs versi`.

Daftar Wajib tahu ada di `materi/wajib.json`. Panitia ujian tidak menerbitkan daftar soal, jadi angka keluarnya dihitung dari rekap ingatan peserta untuk 9 periode CBT, Agustus 2022 sampai Agustus 2024 (sekitar 1.304 soal yang terbaca). Pembagian tuntas dan rujuk mengikuti Keputusan Ketua KKI HK.01.02/KKI/2183/2026, dan level 1 sampai 4 mengikuti SNPPDI 2019 (THT dari SKDI 2012). Di `materi/indeks.json`, `f` berisi jumlah soal dan periode keluarnya tiap topik, dan `n` menandai topik yang menyusul akhir Desember 2026 supaya lantai yang sudah terbuka tidak terkunci lagi.

Paket tryout soal UKNPDPD ada di `materi/ukn.json` (daftar paket) dan `materi/u<tahun><bulan>.json` (isinya). Kasus, pilihan, dan pembahasannya ditulis ulang dari rekap yang sama, jadi bukan salinan lembar ujian. Hasil tryout pemakai menyimpan nomor soalnya (kolom terakhir tiap soal), jadi nomor yang sudah terbit jangan dipakai untuk soal lain. `node uji/ukn.mjs` memeriksa isinya.

Kasus resep ada di `materi/resep.json`. Setelah mengubahnya, jalankan `node uji/resep.mjs` untuk memastikan contoh yang benar tetap lulus telaah.

Gambar dan soal bergambar ada di `materi/gambar.json`, berkasnya di `gambar/`. Berkas gambarnya tidak dikunci karena semuanya berlisensi terbuka. Soal baru ditambahkan di akhir daftar topiknya, supaya catatan pemakai tetap cocok. Periksa dengan `node uji/gambar.mjs`.

Tidak ada gambar materi yang dibuat AI. Sumbernya OpenStax Anatomy and Physiology dan Microbiology (CC BY 4.0) serta Wikimedia Commons, termasuk foto CDC dan National Cancer Institute. Sebagian dipotong atau diperkecil. Pembuat dan lisensi tiap gambar tertulis di bawah gambar yang diperbesar dan di akhir halaman Atlas. Gambar berlisensi CC BY-SA dan potongannya tetap memakai lisensi itu.

Huruf Plus Jakarta Sans dan Caveat memakai lisensi OFL (`aset/plus-jakarta-sans-OFL.txt` dan `aset/caveat-OFL.txt`). Pembaca PDF memakai pdf.js berlisensi Apache 2.0 (`pdfjs/LICENSE`).
