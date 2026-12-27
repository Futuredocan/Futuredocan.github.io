# Anamnesis

Teman koas menuju UKNPDPD dan OSCE: https://futuredocan.github.io

Isi web ini terkunci. Materi, soal, resep, obat, dan daftar video dipasang dalam bentuk terenkripsi (`data/*.bin`) dan hanya terbuka dengan kode pribadi. Kodenya tidak pernah ditulis di repo ini. Daftar video memakai kunci tersendiri, jadi hanya terbuka untuk kode penuh (`Nama+video` saat dibuat).

- 14 stase, 112 topik. Lantai Inti dan Lanjut terbuka setelah lantai di bawahnya lulus.
- Battle lawan penyakit, duel satu HP, dan tantang teman lewat link.
- Tryout setiap selesai stase dan sebulan sekali, lengkap dengan rapor dan rencana belajar.
- Menulis resep di kertas, diketik atau dengan tangan, untuk tiap stase. Resepnya ditelaah seperti di apotek: administratif, farmasetik, dan klinis, menurut Peraturan BPOM 5/2026 dan Permenkes 73/2016.
- Lemari obat: arah kerja, fungsi, dosis, dan aturan pakai hampir 300 obat.
- 215 gambar asli (anatomi, PA, lab mikro, apusan darah, rontgen, tanda klinis) di kartu teori, soal, flashcard, dan Atlas gambar, dengan 90 soal bergambar.
- Flashcard berjadwal, tebak gambar, tebak EKG, dan latihan OSCE.

Semua berjalan di peramban, tanpa server sendiri. Nama dan progres disimpan di perangkat pemakai. Bila pemilik web masuk dengan Google, progresnya juga disimpan di ruang tersembunyi Google Drive miliknya sendiri, dan video serta berkas diputar langsung dari Drive dengan akunnya.

Materi dan soal disusun dengan bantuan AI dari pedoman yang disebut di tiap topik. Pakai untuk belajar, bukan untuk keputusan klinis, dan cocokkan dosis dengan PNPK atau PPK terbaru.

## Mengubah isi

Materi asli dibuka ke folder `materi/`, yang tidak ikut ke GitHub.

```
KODE=... node alat/kunci.mjs buka          # data/*.bin menjadi materi/*.json
KODE=... node alat/kunci.mjs tutup         # dikunci lagi, versi di sw.js ikut diperbarui
KODE=... node alat/kunci.mjs tambah Nama   # kode baru, boleh beberapa nama sekaligus
KODE=a,b node alat/kunci.mjs ganti         # bila ada kode bocor: hanya kode yang disebut yang tetap berlaku
```

Setelah mengubah css, js, atau index.html saja, cukup `node alat/kunci.mjs versi`.

Kasus resep ada di `materi/resep.json`. Setelah mengubahnya, jalankan `node uji/resep.mjs` untuk memastikan contoh yang benar tetap lulus telaah.

Gambar dan soal bergambar ada di `materi/gambar.json`, berkasnya di `gambar/`. Berkas gambarnya tidak dikunci karena semuanya berlisensi terbuka. Soal baru ditambahkan di akhir daftar topiknya, supaya catatan pemakai tetap cocok. Periksa dengan `node uji/gambar.mjs`.

Tidak ada gambar materi yang dibuat AI. Sumbernya OpenStax Anatomy and Physiology dan Microbiology (CC BY 4.0) serta Wikimedia Commons, termasuk foto CDC dan National Cancer Institute. Sebagian dipotong atau diperkecil. Pembuat dan lisensi tiap gambar tertulis di bawah gambar yang diperbesar dan di akhir halaman Atlas. Gambar berlisensi CC BY-SA dan potongannya tetap memakai lisensi itu.

Huruf Plus Jakarta Sans dan Caveat memakai lisensi OFL (`aset/plus-jakarta-sans-OFL.txt` dan `aset/caveat-OFL.txt`). Pembaca PDF memakai pdf.js berlisensi Apache 2.0 (`pdfjs/LICENSE`).
