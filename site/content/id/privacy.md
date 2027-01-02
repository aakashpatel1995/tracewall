# Kebijakan privasi Tracewall

Terakhir diperbarui: 27 Desember 2026

Tracewall tidak mengumpulkan, mengirim, menjual, atau membagikan data apa pun. Tracewall tidak punya server, analitik, maupun akun. Semua yang disimpannya tetap berada di browser di perangkat Anda.

Kebijakan ini berlaku untuk Tracewall di setiap browser tempatnya berjalan, termasuk Chrome dan Firefox (di komputer dan Android). Di bagian yang menyebut Chrome, Firefox bekerja dengan cara yang sama.

## Apa yang disimpan di perangkat Anda

- **Riwayat pemblokiran.** Untuk setiap permintaan yang diblokir: waktunya, situs yang sedang Anda buka, dan domain yang diblokir. URL lengkap tidak disimpan. Riwayat disimpan selama 90 hari dan Anda bisa menghapusnya kapan saja dengan **Hapus riwayat** di halaman riwayat. Ini hanya menghapus yang disimpan Tracewall; riwayat browsermu sendiri tidak pernah disentuh.
- **Total.** Berapa kali setiap domain diblokir, dan perkiraan data yang dihemat. Juga berapa video YouTube yang iklannya dihapus, jeda iklan Twitch yang ditutupi, dan situs penipuan yang dihentikan: hanya jumlahnya, tidak pernah video, siaran, atau situs mana.
- **Ringkasan bulanan.** Saat sebuah bulan berakhir, ringkasan singkat bulan itu disimpan untuk rekap tahunan: berapa permintaan yang diblokir, perusahaan pelacak dan kategori mana asalnya, serta pada hari dan jam berapa. Ringkasan ini tidak berisi situs, halaman, atau URL. **Hapus riwayat** juga menghapusnya.
- **Lencana.** Level lencana yang sudah kamu capai dan kapan. **Hapus riwayat** tetap menyimpannya, juga hitungan YouTube, Twitch, dan situs penipuan di atas, kecuali kamu mencentang **Atur ulang juga lencana dan hitungan**.
- **Cadangan, hanya jika Anda membuatnya.** **Simpan cadangan** di halaman riwayat menulis riwayat, ringkasan bulanan, total, dan lencana Anda ke sebuah file di komputer Anda. Tracewall tidak mengirimkannya ke mana pun; ke mana file itu pergi terserah Anda. File itu berisi daftar situs di riwayat Anda, jadi jaga kerahasiaannya. **Pulihkan cadangan** membaca kembali file seperti itu; fitur ini tidak pernah mengubah setelan Anda.
- **Setelan Anda.** Situs dan halaman yang Anda kecualikan dari pemblokiran, elemen yang Anda pilih untuk disembunyikan, dan perlindungan mana yang aktif.

Tab Penyamaran tidak pernah dicatat ke riwayat. Anda bisa menghentikan pencatatan riwayat kapan saja dengan tombol **Simpan riwayat** di halaman riwayat. Menghapus ekstensi akan menghapus semua data ini.

## Apa yang keluar dari perangkat Anda

Tidak ada, kecuali Anda mengaktifkan **Lewati sponsor di video YouTube**. Selain itu, Tracewall tidak membuat permintaan jaringan sendiri. Aturan filter dan daftar perusahaan pelacak sudah disertakan dalam ekstensi dan hanya diperbarui melalui pembaruan ekstensi biasa.

Halaman sambutan yang terbuka saat Anda memasang Tracewall adalah bagian dari ekstensi dan tidak memuat apa pun dari internet. Saat Anda menghapus Tracewall, browser Anda membuka halaman perpisahan di situs web Tracewall (tracewall.azee.ca) yang menanyakan apa yang salah. Alamatnya hanya berisi bahasa Anda, tidak ada apa pun tentang Anda atau aktivitas browsing Anda. Situs web itu tidak memakai analitik maupun cookie; seperti situs web mana pun, penyedia hostingnya (GitHub Pages) melihat alamat IP Anda.

**Lewati sponsor di video YouTube** nonaktif secara default. Saat Anda mengaktifkannya, Tracewall meminta segmen sponsor dari setiap video YouTube yang Anda buka ke database komunitas [SponsorBlock](https://sponsor.ajay.app/). Tracewall tidak mengirim ID video: yang dikirim hanya 5 karakter pertama dari hash SHA-256 ID tersebut, yang sama untuk banyak video, lalu video yang tepat dipilih dari jawabannya di perangkat Anda. Permintaan itu tidak membawa cookie maupun referrer. Seperti situs web mana pun, server SponsorBlock (dan Cloudflare, yang digunakannya) melihat alamat IP Anda; lihat [kebijakan privasi SponsorBlock](https://gist.github.com/ajayyy/aa9f8ded2b573d4f73a3ffa0ef74f796). Jawabannya disimpan selama satu jam, hanya di memori. Jumlah segmen yang dilewati tetap di perangkat Anda.

Saat **Global Privacy Control** aktif (default), Chrome menambahkan sinyal `Sec-GPC: 1` ke permintaan yang memang sudah dibuatnya, yang meminta setiap situs untuk tidak menjual atau membagikan data Anda. Sinyal ini sama untuk semua orang dan tidak membawa informasi apa pun tentang Anda. Anda bisa menonaktifkannya di halaman setelan.

Saat **Deteksi sidik jari** aktif (default), Tracewall mengawasi halaman untuk menemukan skrip yang mencoba mengenali perangkat Anda tanpa cookie. Tracewall mencatat situs dan alamat skrip itu di riwayat di perangkat Anda, disimpan selama 90 hari seperti riwayat lainnya, dan tidak pernah mengirimkannya ke mana pun. Fitur ini tidak mengubah apa yang dilihat halaman. Saat **Blokir skrip sidik jari secara otomatis** aktif (default), skrip yang tertangkap dari perusahaan pelacak atau vendor sidik jari yang dikenal akan diblokir di semua situs; daftar skrip yang diblokir tetap di perangkat Anda.

Saat **Tolak banner cookie** aktif (default), Tracewall mengeklik "Tolak semua" pada banner persetujuan cookie sebuah situs untuk Anda. Itu jawaban yang sama dengan yang bisa Anda berikan sendiri: situs menyimpan penolakan Anda seperti biasanya. Tracewall hanya menyimpan catatan, selama tab terbuka, bahwa sebuah banner ditolak di halaman itu, serta jumlah total banner yang ditolak di perangkat Anda. Keduanya tidak keluar dari perangkat Anda.

Saat **Peringatkan saya tentang situs penipuan** aktif (default), Tracewall menghentikan halaman di situs penipuan, phishing, dan malware yang dikenal sebelum dimuat, lalu menampilkan peringatan. Daftar situs tersebut disertakan dalam ekstensi, jadi pemeriksaan dilakukan di perangkat Anda dan tidak ada yang dicari secara online. Agar peringatan bisa menyebut nama situsnya, alamat yang sedang dibuka setiap tab disimpan di memori sesi browser, satu per tab, diganti oleh alamat berikutnya dan hilang saat tab atau browser ditutup. **Tetap lanjutkan** mengizinkan situs itu sampai browser dimulai ulang. **Situs ini aman? Beri tahu kami** membuka issue GitHub yang sudah terisi dan hanya menyebut nama situs; tidak ada yang dikirim kecuali Anda mengirimkannya sendiri.

## Izin

Izin opsional **notifikasi** hanya diminta jika Anda mengaktifkan **Ringkasan mingguan** di halaman setelan. Tracewall lalu menampilkan satu notifikasi per minggu berisi angka Anda sendiri dari minggu sebelumnya, yang dihitung di perangkat Anda, dan melepaskan izin itu saat Anda menonaktifkannya.

Izin opsional **privasi** hanya diminta jika Anda mengaktifkan salah satu setelan privasi Chrome di halaman setelan (kebocoran IP WebRTC, cookie pihak ketiga, ping klik tautan, pramuat halaman). Tracewall menggunakannya hanya untuk mengubah setelan itu, dan mengembalikan kendali ke Chrome saat Anda menonaktifkannya atau mematikan Tracewall.


Tracewall memerlukan akses ke situs yang Anda kunjungi agar bisa memblokir permintaan iklan dan pelacak, menyembunyikan kotak iklan, dan mencatat apa yang diblokirnya. Akses itu hanya digunakan untuk tujuan tersebut, di perangkat Anda.

## Limited Use

Penggunaan informasi yang diterima Tracewall dari API Chrome mematuhi [Chrome Web Store User Data Policy](https://developer.chrome.com/docs/webstore/program-policies/user-data-faq), termasuk persyaratan Limited Use. Aktivitas browsing hanya digunakan untuk menyediakan fitur pemblokiran dan riwayat yang dijelaskan di atas, tidak pernah diberikan kepada siapa pun (kecuali awalan hash ID video YouTube yang dijelaskan di atas, saat Anda mengaktifkan lewati sponsor), tidak pernah dibaca oleh manusia selain Anda, dan tidak pernah dijual atau digunakan untuk iklan.

## Kode sumber

Tracewall adalah open source dengan lisensi GPL-3.0. Anda bisa membaca persis apa yang dilakukannya di repositori proyek.

## Kontak

Pertanyaan atau kekhawatiran: buka issue di repositori proyek.
