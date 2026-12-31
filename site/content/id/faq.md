# Pertanyaan umum

## Apakah Tracewall gratis? Apa jebakannya?

Tracewall gratis dan open source (GPL-3.0). Tidak ada iklan, paket berbayar, program "iklan yang dapat diterima", akun, maupun pengumpulan data. Anda bisa membaca setiap baris kodenya di repositori ini.

## Apakah Tracewall mengumpulkan atau mengirim data saya?

Tidak. Semua yang dicatatnya (apa yang diblokir, di situs mana, kapan) tetap di browser Anda dan disimpan selama 90 hari. Tidak ada server, analitik, maupun akun. Satu-satunya fitur yang terhubung ke internet adalah **Lewati sponsor di video YouTube**, yang nonaktif sampai Anda mengaktifkannya; fitur ini hanya mengirim 5 karakter pertama dari hash ID video, tidak pernah ID-nya sendiri. Detailnya ada di [PRIVACY.md](PRIVACY.md).

## Mengapa Chrome memperingatkan bahwa ekstensi ini bisa "membaca dan mengubah semua data Anda di semua situs"?

Setiap pemblokir iklan mendapat peringatan itu. Pemblokir perlu akses ke setiap situs untuk menyaring permintaan dan menyembunyikan kotak iklan di halaman yang Anda kunjungi. Tracewall menggunakan akses itu hanya untuk hal tersebut, di perangkat Anda.

## Sebuah situs rusak atau tidak mau dimuat. Apa yang harus saya lakukan?

Klik ikon Tracewall dan pilih **Kecualikan situs ini** (atau **Kecualikan halaman ini** untuk alamat itu saja). Situs akan dimuat ulang tanpa pemblokiran. Anda bisa mengelola daftarnya di **Setelan**. Jika situs populer rusak, mohon [laporkan](https://github.com/aakashpatel1995/tracewall/issues/new/choose) agar aturannya bisa diperbaiki.

## Iklan masih muncul. Kenapa?

Tracewall menggunakan daftar filter komunitas EasyList dan EasyPrivacy, yang diperbarui di setiap rilis. Sebagian iklan disajikan dari server situs itu sendiri dan tidak bisa dibedakan dari konten. Gunakan **Sembunyikan elemen…** di popup untuk menghapus apa pun yang tidak ingin Anda lihat, dan laporkan situsnya.

## Apakah Tracewall memblokir iklan video YouTube atau Twitch?

YouTube: ya. Iklan sebelum dan selama video dihapus, dan kotak iklan di samping pemutar disembunyikan. Jika YouTube sudah merencanakan iklan, terkadang video ditahan kira-kira selama durasi iklan itu, jadi Anda mungkin melihat layar hitam sebentar sebagai ganti iklan. YouTube sering berubah: jika iklan muncul lagi, gunakan **Masih ada iklan di situs ini?** di popup. Twitch: iklannya menyatu dengan siaran sehingga tidak bisa dihapus, tetapi Tracewall membisukannya dan menutup pemutar sampai siaran kembali. Tracewall juga bisa melewati **segmen sponsor** (promosi berbayar yang dibacakan kreator) di video YouTube jika Anda mengaktifkannya.

## Apa bedanya Tracewall dengan uBlock Origin Lite?

uBlock Origin Lite adalah pemblokir yang sangat bagus dan sangat efisien, yang hanya berfokus pada pemblokiran. Tracewall memblokir dengan daftar komunitas yang serupa dan menambahkan bagian yang biasanya disembunyikan pemblokir: perusahaan mana yang melacak Anda, dari mana, di situs apa saja, lengkap dengan riwayat, laporan "Siapa yang mengikuti Anda", rekap bulanan dan tahunan, peringatan sidik jari, dan banner cookie yang ditolak untuk Anda. Jika Anda hanya ingin pemblokiran, uBlock Origin Lite adalah pilihan yang bagus.

## Apakah bisa dipakai di browser lain, atau di ponsel saya?

- **Edge, Brave, Opera, dan Vivaldi:** pasang dari Chrome Web Store. Di Edge, buka halaman toko lalu izinkan ekstensi dari toko lain.
- **Firefox, di komputer dan Android:** [dapatkan dari Firefox Add-ons](https://addons.mozilla.org/firefox/addon/tracewall-adblocker/). Firefox 140 atau lebih baru; Firefox untuk Android 142 atau lebih baru.
- **Safari, iPhone, dan iPad:** belum. Safari memerlukan aplikasi terpisah, dan ekstensinya tidak bisa melihat permintaan mana yang diblokir, sehingga riwayat tidak akan berfungsi di sana.
- **Android:** gunakan Firefox untuk Android (lihat di atas). Chrome di Android tidak mendukung ekstensi.

## Bagaimana cara memindahkan riwayat saya ke komputer lain?

Di halaman riwayat, gunakan **Simpan cadangan**, lalu **Pulihkan cadangan** di komputer lain. Setelan tidak ikut disertakan.

## Di mana saya bisa bertanya atau mengusulkan fitur?

Di [Discussions](https://github.com/aakashpatel1995/tracewall/discussions). Bug dilaporkan di [Issues](https://github.com/aakashpatel1995/tracewall/issues/new/choose).
