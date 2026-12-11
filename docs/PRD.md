# PRD — Portofolio Zainul Arkaan

> Dokumen acuan untuk semua perubahan di portofolio ini. Baca dulu sebelum
> revisi, dan perbarui dokumen ini setiap kali ada keputusan baru.
> Terakhir diperbarui: 6 Oktober 2026.

> **Redesain 7 Desember 2026.** Halaman `/` diganti menjadi pulau miniatur satu frame
> ("ZAINUL.DEV — A World Built by Code"). Detail di `docs/PORTFOLIO-DESIGN-SPEC.md`.
> **[Keputusan]** Brief baru **menggantikan** bagian 4 (struktur halaman) dan bagian 6 (arah visual,
> palet, hero komputer retro, gerak). Tabel dan palet lama di dua bagian itu sudah tidak berlaku;
> sisanya (konten jujur, sumber data, tiga bahasa, performa, deploy) tetap.

Label yang dipakai:
- **[Keputusan]** sudah disepakati, jangan diubah tanpa permintaan baru.
- **[Asumsi]** belum dikonfirmasi pemilik, perlu dicek.
- **[Terbuka]** masih harus diputuskan.

---

## 1. Ringkasan

Situs portofolio pribadi Zainul Arkaan Al Insi, Full-Stack & Mobile Developer
(Next.js, Laravel, Flutter), siswa PPLG SMK IDN Bogor, saat ini magang di PT Sidik.

- Live Professional: https://zainularkaan.my.id (Vercel `my-portofolio`)
- Live World: https://zainaril.biz.id (Vercel `my-portofolio-world`)
- Alamat lama `*.vercel.app` tetap jalan.
- Repo: `ZainulArkaanAlinsi/MY-PORTOFOLIO`, branch `main`
- Satu halaman utama (`/`) dengan beberapa section, tiga bahasa (ID/EN/AR), mode terang/gelap.

## 2. Tujuan

1. Pengunjung paham dalam beberapa detik: siapa Zainul, bisa apa, dan proyek terbaiknya.
2. Pengunjung mudah mengunduh CV dan menghubungi (email, LinkedIn, GitHub).
3. Proyek ditampilkan jujur, sesuai isi repo sebenarnya.
4. Situs terasa rapi dan profesional, tidak terlihat seperti template AI.
5. Situs tetap ringan, termasuk di HP.

## 3. Audiens

- **[Asumsi]** Utama: rekruter/HR untuk magang dan pekerjaan junior developer.
- **[Asumsi]** Kedua: calon klien freelance (status di profil: "Available for internships & freelance").
- **[Asumsi]** Ketiga: guru, pembimbing, dan teman sekolah.

Yang dicari audiens: proyek nyata, tech stack, pengalaman, sertifikat, CV, kontak.

## 4. Struktur halaman

Urutan section di `/` (komponen utama: `src/components/immersive/ImmersivePortfolio.tsx`):

| # | Section | Isi | Komponen |
|---|---------|-----|----------|
| 0 | Preloader | Animasi pembuka singkat | `Preloader.tsx` |
| 1 | Hero (`#top`) | Nama, peran, CTA (Lihat proyek, Kontak, Unduh CV), komputer retro 3D | `RetroComputer3D.tsx` |
| 2 | Marquee | Pita statistik dan teknologi | `Marquee.tsx` |
| 3 | About | Gaya koran: headline, bio, fact box, pull quote, polaroid, daily tools | `AboutNewspaper.tsx` |
| 4 | Skills (`#skills`) | Kategori skill di laptop dan HP CSS | `SkillStudio.tsx` |
| 5 | Work (`#work`) | Proyek unggulan dengan cover 2:1 | data `featuredProjects` |
| 6 | Journey (`#journey`) | Pengalaman, pendidikan, sertifikat | data `experience`, `education`, `certifications` |
| 7 | Contact (`#contact`) | Kartu pos airmail, salin email | `ContactPostcard.tsx` |

Navigasi: nav atas (desktop, `.nav-solid`) dan `MobileNav.tsx` (di bawah `lg`).
Isi nav: About, Skills, Work, Journey, Contact, Resume. **[Keputusan]** Link "Website" sudah dihapus.

**[Keputusan]** Hanya ada satu halaman (`/`) dan endpoint `/api/webhooks/github`. Route demo lama sudah dihapus pada 6 Oktober 2026. Jangan buat halaman demo baru di repo ini.

## 5. Konten

### Sumber data
- **[Keputusan]** Semua konten statis ada di `src/data/portfolio.ts`. Komponen tidak boleh menyimpan teks konten sendiri.
- **[Keputusan]** Semua teks UI dan terjemahan ada di `src/i18n/dict.ts`. Setiap teks baru wajib ditambahkan ke ketiga bahasa (ID, EN, AR). TypeScript memaksa bentuknya sama.
- Data dinamis (proyek, pengalaman, pendidikan, sertifikat) diterjemahkan per index di `dict.ts`. Jika urutan di `portfolio.ts` berubah, urutan di `dict.ts` juga harus ikut.
- Daftar repo GitHub diambil lewat `src/lib/github.ts`, halaman di-cache ISR 1 jam (`revalidate = 3600`).

### Aturan isi
- **[Keputusan]** Deskripsi proyek harus sesuai isi repo. Jangan klaim fitur atau teknologi yang tidak ada di repo.
- **[Keputusan]** Tidak boleh ada statistik, testimoni, atau logo klien palsu.
- **[Keputusan]** Urutan proyek unggulan: SIDIK (CertiCal) pertama, lalu JNE, Hotel Booking, E-Libro, News App, MyQuran.
- **[Keputusan]** Proyek JNE dikerjakan bertiga dan repo-nya di akun kolaborator. Sebutkan sebagai kerja tim.
- **[Keputusan]** CV = `public/cv.pdf`, disalin dari PDF milik pemilik. **Jangan** jalankan `npm run cv`, karena perintah itu menimpa CV asli.
- **[Keputusan]** Pengalaman dan pendidikan mengikuti CV terbaru. Bagian "Freelance Full-Stack Developer · Client Projects" sudah dihapus.
- Sertifikat yang punya scan disimpan di `public/certs/` (`<nama>.webp` dan `<nama>-full.webp`). Sertifikat tanpa scan tampil sebagai daftar ringkas.
- Cover proyek disimpan di `public/covers/` (WebP, rasio 2:1). Jika cover tidak ada, tampilan memakai kartu GitHub (`RepoShot.tsx`).

### Aset
| Aset | Lokasi |
|------|--------|
| Foto profil | `public/arkan.png`, `public/arkaan22.png` |
| Cover proyek | `public/covers/*.webp` |
| Sertifikat | `public/certs/*.webp` |
| Logo sekolah | `public/education/idn.webp` |
| CV | `public/cv.pdf` |
| Logo teknologi | CDN simple-icons (`TechIcon.tsx`), butuh internet |

## 6. Desain

### Arah visual (berlaku sejak 5 Oktober 2026)
- **[Keputusan]** Flat editorial: kertas, tinta, dan satu aksen hijau botol.
- **[Keputusan]** Hindari "warna AI": gradien biru/ungu, glow, teks bergradien, efek ping/halo, aurora.

| Token | Nilai | Peran |
|-------|-------|-------|
| Kertas (background) | `#f5f4f0` | Permukaan utama |
| Tinta (teks) | `#161616` | Teks utama |
| Aksen `--santa-fe` | `#1f5c45` | Satu-satunya warna aksen |
| Aksen mode gelap | `#8fbfa8` | Teks aksen di mode gelap |
| Netral | graphite | Garis, teks sekunder |

- Palet diatur terpusat di `src/app/globals.css` (blok `@theme` dan blok "FLAT EDITORIAL PASS"). Nama variabel lama (`--santa-fe`, dll.) sengaja dipertahankan.
- Ramp warna blue/cyan/violet/emerald di `@theme` diarahkan ke hijau yang sama, jadi class lama ikut berubah.
- Pengecualian: layar CRT amber di `RetroComputer3D` dibiarkan.

### Tipografi
- Display: **Sora**. Serif: **Lora**. Body: **DM Sans**.
- **[Keputusan]** Unbounded dan Playfair ditolak karena "terlalu desain".

### Prinsip UX yang wajib diterapkan di semua section
Visual hierarchy, white space, visual balance, alignment, consistency,
information architecture, visual rhythm, cognitive load rendah, Fitts's law,
Hick's law, progressive disclosure, dan grid 8pt (spacing kelipatan 8).

Penerapannya:
- Satu fokus utama per section.
- Satu CTA utama, maksimal dua CTA sekunder.
- Detail panjang dipindah ke section lain, jangan menumpuk di hero.
- Pakai ulang chip, kartu, font, dan warna yang sudah ada.

### Gerak
- Animasi pakai GSAP, Lenis, dan Framer Motion.
- **[Keputusan]** Saat `prefers-reduced-motion`, animasi berat dimatikan.

## 7. Kebutuhan non-fungsional

### Performa (wajib)
- **[Keputusan]** Situs harus tetap ringan. Setiap widget 3D atau interaktif baru dianggap risiko performa.
- Hero 3D: render berhenti saat di luar layar dan saat tab tidak aktif. FPS maksimal 30 di HP dan 60 di desktop. Tanpa realtime shadow.
- **[Keputusan]** DPR hero jangan diturunkan di bawah 2 di HP, karena gambar jadi pecah.
- Di perangkat sentuh (`pointer: coarse`), `backdrop-filter` dan efek grain dimatikan.
- Jika HP masih berat, langkah berikutnya: matikan hero WebGL di perangkat sentuh.

### Aksesibilitas
- Navigasi keyboard dan fokus terlihat.
- Kontras teks cukup di mode terang dan gelap.
- Bahasa Arab tampil RTL dengan benar.
- Elemen dekoratif diberi `aria-hidden`.

### Bahasa dan tema
- Tiga bahasa: ID, EN, AR (RTL). Mode terang dan gelap.
- Pilihan bahasa dan tema disimpan di `localStorage`. Script `BOOT` di `layout.tsx` mencegah kedipan saat halaman dimuat.

### SEO
- Title: "Zainul Arkaan | Full-Stack Web & Mobile Developer".
- Metadata diatur di `src/app/layout.tsx`.

## 8. Teknis

| Item | Nilai |
|------|-------|
| Framework | Next.js 16.2.6 (Turbopack, React Compiler aktif) |
| React | 19.2.4 |
| Styling | Tailwind CSS v4 |
| Animasi | GSAP 3, Lenis, Framer Motion 12, Three.js 0.160 |
| Ikon | lucide-react, simple-icons CDN |
| Analytics | `@vercel/analytics` |
| Hosting | Vercel, project `my-portofolio` |

- Next.js versi ini punya perubahan besar. Baca `node_modules/next/dist/docs/` sebelum menulis kode (lihat `AGENTS.md`).
- Env server: `GITHUB_TOKEN` (opsional, fetch repo; belum di-set di Vercel), `GITHUB_WEBHOOK_SECRET` (wajib agar webhook aktif; tanpa ini endpoint menjawab 503).

### Deploy
- Push ke `main` = deploy produksi otomatis di Vercel.
- **[Keputusan]** Jangan push atau deploy tanpa izin pemilik.
- File lokal yang tidak boleh di-commit: lihat `CLAUDE.local.md` (graphify, `gpt.py`, `image.png`, screenshot di `scripts/`).

## 9. Alur kerja revisi

Tujuannya agar revisi tidak berulang-ulang.

### Cara meminta revisi
Sebutkan tiga hal:
1. **Bagian mana**: section atau komponen (misalnya "Work, kartu SIDIK").
2. **Apa yang salah atau kurang**: kalau bisa sertakan screenshot.
3. **Hasil yang diinginkan**: contoh, referensi, atau kata kunci gaya.

### Yang Claude lakukan
1. Baca PRD ini dan cek apakah permintaan bertentangan dengan **[Keputusan]**.
2. Jika bertentangan, tanyakan dulu. Jika tidak, langsung kerjakan.
3. Kerjakan perubahan sekecil mungkin yang menyelesaikan masalah.
4. Verifikasi (lihat Definition of Done).
5. Perbarui PRD jika ada keputusan baru (bagian 5, 6, atau 12).

### Definition of Done
- `npm run lint` lulus.
- `npm run build` lulus.
- Screenshot desktop dan mobile dicek dengan Playwright. Set `reducedMotion: 'no-preference'` agar animasi ikut teruji.
- Tiga bahasa dan mode gelap/terang dicek untuk section yang berubah.
- Tidak ada warna atau efek yang melanggar bagian 6.
- Setelah push (dengan izin), cek deploy Vercel berstatus READY dan situs live sudah berubah.

## 10. Di luar cakupan

- Blog atau CMS.
- Form kontak dengan backend (kontak cukup lewat email, LinkedIn, GitHub).
- Login atau area admin.

## 11. Backlog dan pertanyaan terbuka

| # | Item | Status |
|---|------|--------|
| 1 | Route demo `/classic`, `/scroll-demo`, `/skills-demo`, `/skills-grid`, `/about` sudah dihapus beserta komponen yang hanya dipakai route itu. | Selesai (6 Okt 2026) |
| 2 | Webhook `src/app/api/webhooks/github/route.ts` sekarang memverifikasi HMAC-SHA256 dan menolak request jika `GITHUB_WEBHOOK_SECRET` tidak di-set (503). Di Vercel secret belum di-set dan hook GitHub belum dibuat, jadi endpoint tertutup; halaman tetap segar lewat ISR 1 jam. Aktifkan hanya jika perlu refresh instan. | Selesai (6 Okt 2026) |
| 3 | `profile.social.website` diganti ke `https://zainularkaan.my.id` (domain milik sendiri). Field ini belum dipakai di UI. | Selesai (9 Des 2026) |
| 4 | Angka statistik (`yearsExperience: 3`, `projectsCompleted: 18`, `technologiesMastered: 12`, `hoursCoding: 1200`) dan persentase skill perlu dikonfirmasi agar tidak termasuk "statistik palsu". | **[Terbuka]** |
| 5 | Pengalaman "Independent Projects" dan "Self-directed Learning" masih ada. Apakah tetap sesuai CV terbaru? | **[Terbuka]** |
| 6 | Field `accent` (gradien) di `featuredProjects` sisa desain lama. Bisa dibersihkan jika tidak dipakai. | **[Terbuka]** |
| 7 | `README.md` masih sangat singkat. | **[Terbuka]** |
| 8 | Konfirmasi audiens utama (bagian 3). | **[Asumsi]** |

## 12. Riwayat keputusan

| Tanggal | Keputusan |
|---------|-----------|
| Jul 2026 | 12 prinsip UX diterapkan di semua section. Situs wajib ringan. |
| Jul 2026 | Hero diganti jadi komputer retro 3D interaktif (`RetroComputer3D`). |
| Jul 2026 | Font Sora, Lora, DM Sans. Unbounded dan Playfair ditolak. |
| Jul 2026 | Tiga bahasa (ID/EN/AR) dan mode gelap/terang. |
| 5 Okt 2026 | Proyek SIDIK ditambahkan sebagai proyek pertama, lengkap dengan cover dan sertifikat asli. |
| 5 Okt 2026 | Palet navy ditolak ("warna AI"). Diganti flat editorial: kertas, tinta, hijau botol. |
| 5 Okt 2026 | Link Website dihapus dari menu. |
| 5 Okt 2026 | CV, pendidikan, dan pengalaman disesuaikan dengan CV terbaru. |
| 6 Okt 2026 | PRD ini dibuat. |
| 7 Des 2026 | Redesain: pulau miniatur satu frame di desktop, layout vertikal terpisah di mobile. Menggantikan bagian 4 dan 6. Hero = render AI orisinal (Magnific) yang dioptimasi lewat Python. |
| 7 Des 2026 | World 2.0: pulau diganti scene 3D asli (Blender/Cycles, `tools/world3d/`), 8 kondisi cahaya (pagi, siang, golden, blue hour, malam, mendung, hujan, usai hujan), 3 frame gerak per scene (ombak, busa, palem), crossfade lambat. Panel diredesain (kartu, ikon, animasi masuk). Animasi di dalam layer kamera dilarang (memaksa re-raster, FPS jatuh). |
| 7 Des 2026 | Scene World diganti versi fotorealistis (render Blender sebagai acuan, image-to-image Magnific, 1344x768). Gerak laut dan palem lewat WebGL, menggantikan frame Blender. Keterbatasan: resolusi tier gratis, agak lembut di layar besar. |
| 7 Des 2026 | World: klik About, Skills, Work, Contact = kamera menukik lalu masuk ke interior (gambar AI). Journey menyusul. Pemutar musik: pengunjung menempel link Spotify sendiri (embed resmi, tanpa koneksi akun, tanpa autoplay, link disimpan di browser). |
| 7 Des 2026 | World: bar nama tipis di overview; karakter pemandu dari foto pemilik (cut-out 2D, bukan 3D; 3D tidak tersedia di tier gratis); tab Sekolah di Journey (4 semester SMK IDN). Data publik hanya karya dan prestasi: tanpa NIS/NISN, alamat, keluarga, tanggal lahir, agama, atau nilai (keputusan pemilik). |
| 8 Des 2026 | World 3.0 (dunia three.js penuh) ditolak pemilik dan di-revert: konsep pulau foto tetap, cukup diperbagus. Perbaikan: tab Sekolah gaya rapor (kartu ringkasan, total karya, kartu per jenis, buku sebagai sampul), tombol Musik lebih jelas (tombol Spotify + ajakan sekali di kunjungan pertama + langkah pakai), lapisan cuaca `Atmosphere` (hujan berlapis, cipratan, petir, kabut, bintang, kunang-kunang, sinar matahari, debu), gerak laut/palem lebih tenang, pemandu = avatar 3D Kenney CC0 (kaus putih, khaki, kacamata) menggantikan cut-out foto. |
| 8 Des 2026 | Living World 2.0 (brief pemilik): Work = proyek unggulan besar + grid proyek lain + tautan arsip GitHub; detail proyek jadi studi kasus (peran, ringkasan, hasil, teknologi, repo/demo, proyek sebelumnya/berikutnya) memakai data yang ada saja; skill menampilkan jumlah proyek yang memakainya (bukti, tanpa persen); sertifikat dengan scan jadi galeri; tooltip fungsi tiap bangunan; `robots.txt`, `sitemap.xml`, Open Graph. Gambar scene di-upscale Real-ESRGAN x4 (lebar 1920 dan 2688). Halaman `/` (Professional) tidak diubah. |
| 8 Des 2026 | World dibuat lebih seru (pemilik: World untuk seru-seruan, tidak harus formal): camar terbang di cuaca cerah, bintang jatuh di malam hari, easter egg kembang api (ketik `zainul` atau ketuk menara 3 kali), pemandu menyampaikan fakta asli tentang pemilik setelah pesan bagian habis. |
| 8 Des 2026 | Dev Lab (brief Developer Universe, versi yang menjaga konsep pulau foto): satu tombol di World berisi terminal rahasia (tombol ` atau menu; perintah help/about/skills/projects/experience/contact/certs/matrix/secret/clear, hanya data lokal, tidak ada input yang dieksekusi), mode developer (grid, kotak dan koordinat bangunan, garis jaringan, HUD fps/viewport), mini game Cari Bug (4 ronde: JS, Laravel, Dart, SQL), simulasi insiden siber berlabel SIMULATION dan bisa dilewati, code rain, dan 5 achievement di localStorage. Lokasi baru (server room, lab RPL, dll.) belum dibuat karena butuh gambar baru. |
| 8 Des 2026 | Dev Lab diperdalam (pemilik: masih kaku, kurang realistis): 4 ruangan foto realistis (Meja Kerja, Ruang Server, Lab RPL, Zona AI; gambar AI Magnific tier gratis, upscale Real-ESRGAN, `public/world/room-*`) dengan cahaya bergerak di kanvas (LED rak, grafik monitor, layar dan lampu, uap kopi, hologram berputar, debu di sinar matahari). Masuk ruangan = zoom masuk. Insiden siber kini terjadi di Ruang Server (alarm merah lalu biru). Deploy pipeline simulasi di Ruang Server. Asisten pulau di Zona AI: pertanyaan pilihan, jawaban hanya fakta asli, tautan ke bagian terkait. Event tidak bisa tumpang tindih dan ada jeda 4 detik. Terminal: boot sequence, perintah `rooms`, `cd desk/server/lab/ai`, `ask`, `deploy`. |
| 8 Des 2026 | Pemandu World diganti (pemilik: model Kenney pendek dan terpotong; model manusia realistis Quaternius dicoba lalu ditolak "jelek"): karakter voxel kotak-kotak setinggi 2 blok, dibuat langsung di kode (`Avatar3D.tsx`, tekstur piksel di kanvas, tanpa file model), baju pemilik (rambut gelap, kacamata, kaus putih, khaki, sneakers putih). Kaki-tangan berayun saat jalan, kepala mengangguk saat bicara, melambai saat diklik. Kanvas lebih tinggi agar badan utuh. |
| 8 Des 2026 | Pemandu voxel dirapikan (pemilik: kurang jelas, kaku): tekstur 16 px per blok (wajah jelas: poni samping, alis, kacamata, mata dengan kilau, mulut), bayangan per sisi dipanggang (MeshBasicMaterial) agar tajam di semua cuaca, sendi siku dan lutut, semua sendi bergerak halus menuju target (jalan dengan lutut menekuk, badan condong dan berputar, napas dan pindah tumpuan saat diam, kepala melirik, kedip, mulut bergerak saat bicara, gerak tangan, melambai). |
| 8 Des 2026 | World ditambah (permintaan pemilik "kerjain semua"): suara suasana disintesis di browser tanpa file audio (ombak, hujan, jangkrik malam, burung siang, dengung server, ketikan keyboard di Meja Kerja, nada di Zona AI; mati sampai diklik, jeda saat tab tersembunyi); tombol simpan foto pulau (PNG dari gambar scene aktif + keterangan waktu/cuaca); lampu dan jendela berpendar serta lampu suar menara berkedip saat malam; pemandu voxel ikut masuk ruangan dengan kalimat per ruangan; mini game Tebak Stack (5 potongan kode contoh, jawaban menunjukkan proyek asli yang memakai teknologi itu dari `featuredProjects`); perintah terminal `portal` (teleport acak ke ruangan dengan efek portal); panah ikut terbalik di bahasa Arab; di HP Ruang Server digeser agar rak terlihat, tombol suara/foto ringkas, pemandu berdiri di atas kartu ruangan. |
| 8 Des 2026 | Dari audit luar yang ditempel pemilik, yang valid dikerjakan: status langsung di pojok World (titik hijau berdenyut "Terbuka untuk kerja", Bekasi, jam WIB asli), jumlah proyek di Skills hanya tampil bila 2 atau lebih ("1 project" terbaca lemah; daftar proyek tetap di tooltip), lencana teknologi melayang saat kartu proyek di-hover (selalu tampil di layar sentuh). Tidak diubah: siklus waktu otomatis dan equalizer musik sudah ada; layout vertikal di HP tetap (keputusan 7 Des); Professional (`/`) tidak disentuh karena ada pekerjaan lokal yang belum di-commit di `src/app/page.tsx` dan `src/components/pro/`. |
| 8 Des 2026 | Benda di ruangan bisa diklik (pemilik setuju dari audit): Meja Kerja = monitor membuka jendela gaya OS berisi proyek unggulan (link repo + ke Work), laptop membuka terminal, lampu meja bisa dimatikan/dinyalakan, cangkir kopi memunculkan celetukan; Lab RPL = papan tulis membuka perjalanan 4 semester, buku membuka 4 buku yang ditulis, monitor membuka daftar sertifikat (semua dari `src/data/school.ts`). Klik pemandu di ruangan = kartu profil (nama, peran, status terbuka untuk kerja, email/LinkedIn/GitHub/CV). Esc menutup jendela dulu, baru ruangan. Di HP benda tampil sebagai tombol di kartu ruangan. |
| 8 Des 2026 | Benda bisa diklik juga di Ruang Server dan Zona AI. Server: dashboard dinding = grafik berapa proyek unggulan memakai tiap teknologi (dihitung dari `featuredProjects`), rak server = daftar repo + tautan arsip GitHub, troli = menjalankan deploy simulasi, papan klip = latihan insiden (simulasi). AI: hologram = `~/brain.json` berisi skill asli dari `skillGroups`, tanaman = celetukan, sofa = fakta asli tentang pemilik secara bergiliran. Pemandu di Zona AI berdiri dekat meja agar sofa tetap bisa diklik. |
| 8 Des 2026 | Titik benda di ruangan tidak boleh tertutup (pemilik): titik dipindah ke lapisan sendiri di atas kartu dan pemandu dengan geometri yang sama dengan foto; di desktop sisi kartu dan pemandu mengikuti foto, bukan arah teks (Lab RPL: kartu di kanan, pemandu kiri); titik di tepi digeser ke dalam agar terlihat di layar 4:3. Diuji otomatis (`elementFromPoint` di tengah tiap titik) di 1024x768, 1280x720, 1386x778, 1440x900, 1920x1080, LTR dan Arab: semua bisa diklik. |
| 8 Des 2026 | INP World diperbaiki (peringatan toolbar Vercel: klik bagian pulau 330–580 ms). Penyebab: klik langsung merender ulang dunia dan membangun WebGL pemandu sebelum layar sempat digambar. Sekarang pindah bagian lewat `startTransition` dan WebGL pemandu dibangun sesudah frame berikutnya. Diukur dengan Event Timing di Chrome yang sama: live 264–848 ms, versi baru 40–96 ms (batas bagus 200 ms). |
| 9 Des 2026 | INP World di HP (emulasi 390x844, CPU 4x lebih lambat): three.js untuk pemandu kini dimuat saat halaman menganggur, bukan saat tap pertama (task 380–530 ms hilang dari tap); semua animasi pulau (laut, cuaca, burung, lampu, pemandu) berhenti saat pulau di-scroll keluar layar dan lanjut saat kembali; atribut `data-input` di `<html>` hanya ditulis saat berubah. Sisa beban: hitung ulang style 90–250 ms per tap di CPU 4x karena CSS World besar; angka INP emulasi masih berubah-ubah antar run, jadi belum ada klaim angka HP. |
| 9 Des 2026 | Style World per tap di HP ditelusuri lewat trace invalidation: tap pertama menghitung ulang style 570 elemen karena `data-input` baru ditulis ke `<html>` saat itu; sekarang ditulis sekali saat halaman dimuat (ring fokus keyboard tetap muncul setelah Tab). Dua dugaan lain dicoba dan gugur (variabel kamera di `.world`; aturan `:has`). Sisa hitung ulang 535/568 elemen terjadi karena panel yang dibuka berubah dari `display:none` menjadi tampil, beban wajar untuk isi baru; menguranginya berarti DOM panel lebih kecil atau render bertahap. |
| 9 Des 2026 | Pulau World 3D real-time (three.js, dibangun di kode, tekstur CC0) sempat live lalu di-revert: pemilik menilai "kaku", kualitas jauh di bawah foto. Kesimpulan: 3D real-time di browser tidak bisa menyamai foto tanpa jadi berat di HP. Arah baru disetujui: scene 3D asli dibangun di Blender (tekstur, HDRI, vegetasi CC0), dirender Cycles jadi gambar foto-realistis per kondisi cahaya (bukan AI), gerak laut/palem tetap lewat WebGL. Kode three.js tersimpan di commit 18b69f5. |
| 9 Des 2026 | Domain kustom dibeli di Rumahweb (1 tahun, jatuh tempo 9 Des 2027, perpanjang otomatis mati): `zainularkaan.my.id` untuk Professional, `zainaril.biz.id` untuk World, keduanya dengan ID Protection. DNS dikelola di Rumahweb: A `@` ke `216.198.79.1`, CNAME `www` ke `cname.vercel-dns.com`; `www` dialihkan 308 ke tanpa `www`. Env Vercel `NEXT_PUBLIC_PRO_URL` dan `NEXT_PUBLIC_WORLD_URL` di kedua project menunjuk ke domain baru; `SITE_URL` (Open Graph, sitemap, robots) ikut dari `VERCEL_PROJECT_PRODUCTION_URL`. |
| 9 Des 2026 | Icon sendiri per situs (menggantikan favicon bawaan Next.js): Professional = monogram "ZA" (kertas + hijau botol di atas tinta), World = pulau kecil dengan palem, matahari, dan laut. Dibuat sebagai SVG di kode (`src/app/icon.svg`, `src/app/world/icon.svg`) plus `apple-icon.png` 180 px per segmen, jadi tiap domain menampilkan icon-nya sendiri. |
| 9 Des 2026 | Alamat lama `*.vercel.app` (`my-zainaril-portofolio-one`, `my-portofolio-ivory-one`, `my-portofolio-world`) dialihkan permanen (308) ke domain baru dengan path yang sama, lewat `redirects` di `next.config.ts` berdasarkan host. Sitemap tiap deployment hanya berisi halaman utamanya sendiri; canonical Professional `/`, canonical World `/` di deployment World. Pendaftaran ke Google Search Console butuh akun Google pemilik. |
| 9 Des 2026 | Ombak dibesarkan atas permintaan pemilik: gelombang ~1,7x lebih panjang di layar dan ~1,8x lebih tinggi, cahaya lereng ombak dan pembiasan lebih kuat. Pantulan langit dikurangi agar laut tidak kusam; pembiasan dan buih melemah di dekat pantai dan tepi mask laut dihaluskan agar tidak muncul garis. |
| 9 Des 2026 | Laut World kini air bergerak sungguhan, bukan gambar yang digoyang: shader membangun gelombang di bidang air (mengecil ke cakrawala), menerangi lereng ombak sesuai matahari tiap suasana, memantulkan langit (Fresnel), kilau matahari di jalur cahaya, dan buih yang bergulung ke pantai (kanal biru `mask.png` = jarak ke pantai; kanal merah dipotong di garis bukit baru). Biaya GPU diukur di Intel Iris Xe 1920x1080: 5,6 ms per frame (versi lama 3,5 ms; anggaran 33 ms pada 30 fps). |
| 9 Des 2026 | Awan di puncak karst tidak lagi putih terang saat senja (biru) dan hujan: saat senja diwarnai ungu kebiruan, saat hujan jadi kelabu gelap. Hanya piksel terang dan pucat di pita langit-bukit yang diubah (`tools/world3d/clouds.py`). |
| 9 Des 2026 | Kaca tower kini memantulkan pegunungan karst baru (bukan bukit lama): pantulan dicerminkan dari langit-bukit di samping tower, diwarnai sesuai kaca, lalu kisi jendela asli ditimpakan lagi (`tools/world3d/glass.py`). Suasana biru, malam, dan hujan tidak diubah karena jendelanya menyala dari dalam. |
| 9 Des 2026 | Bukit belakang pulau diganti jadi pegunungan karst hijau bertebing kapur dengan lapisan kabut. Pelat bukit dibuat AI (Magnific, jatah gratis) dari foto siang, di-upscale Real-ESRGAN 4x, lalu hanya pita langit-bukit yang ditempel di atas garis air (`tools/world3d/hills.py`); tower, pulau, laut depan, hotspot dan mask laut tidak berubah. Warna pelat disesuaikan per suasana dengan pergeseran rata-rata/sebaran warna dari foto asli tiap suasana. |
| 9 Des 2026 | Pulau World dipertajam dan diwarnai ulang: 8 gambar suasana diturunkan ulang dari sumber Real-ESRGAN 4x (bukan dari 1920), ditambah clarity + sharpen dan grading warna per suasana (`tools/world3d/grade.py`; geometri sama, jadi hotspot dan mask laut tetap pas). Langit kini punya awan lembut yang bergerak pelan, camar 6 ekor, kilau laut lebih banyak. Ganti bukit belakang lewat AI ditunda: retouch Magnific butuh Premium. |
| 9 Des 2026 | Icon SVG buatan tangan ditolak pemilik ("jelek"). Diganti icon dari referensi kepala mainan berkacamata milik pemilik (gambar AI Magnific tier gratis): Professional = kepala menghadap depan di latar merah; World = kepala yang sama bergaya stiker komik di atas pulau kecil dengan palem dan garis laut (varian W4, dipilih pemilik) (tanpa karakter atau merek pihak lain). File `icon.png` 192 px dan `apple-icon.png` 180 px per segmen. |
| 11 Des 2026 | E-Libro diperbarui ke **Buku Siap Pinjam 2.0** (repo `peminjaman_tempat_baca-buku` dibangun ulang jadi sistem peminjaman full-stack): tahun 2026, kategori, ringkasan, dampak, stack (Laravel, React, Flutter, PostgreSQL), cover baru gaya yang sama, link demo Render, dan studi kasus World (masalah, fitur utama, tombol unduh APK dari GitHub Release) di tiga bahasa. |
| 11 Des 2026 | Proyek hotel jadi **Booking Aja** (repo `laravel-booking-website` dibangun ulang jadi marketplace live): nama, ringkasan, dampak, stack (MySQL diganti SQLite + LiteAPI), cover baru gaya yang sama, link demo Render, dan fitur utama di studi kasus World, di tiga bahasa. Cover dan judul proyek di Professional, serta cover studi kasus di World, kini bisa diklik: membuka demo live bila ada, selain itu repo GitHub. Proyek semester 2 "Hotel booking app" di Journey diganti nama jadi Booking Aja supaya proyek hotel tidak tampil dobel (permintaan pemilik). |
| 11 Des 2026 | News App jadi **ZerNews** (repo `NEWS_APP_2025` ditulis ulang: aplikasi Flutter + backend Laravel `zernews-api` di Render, data RSS ANTARA): nama, tahun 2026, kategori, ringkasan, dampak, stack (Flutter, Laravel, GetX, RSS), cover baru gaya yang sama, link demo GitHub Pages, dan studi kasus World (masalah, fitur utama, tombol unduh APK dari GitHub Release `v1.0.0`) di tiga bahasa. Klaim lama "country-filtered headlines" dihapus karena tidak cocok lagi dengan repo. |
| 11 Des 2026 | `WakeDemoApi` di root layout: saat halaman dibuka (setelah idle), situs mengirim satu request `no-cors` ke `https://zernews-api.onrender.com/up` supaya API ZerNews di Render free plan sudah bangun saat pengunjung klik demo/APK. Ping terjadwal 24 jam ditolak karena 750 jam gratis Render dibagi 6 service di workspace (termasuk SIDIK). |
| 6 Okt 2026 | Webhook GitHub memverifikasi HMAC-SHA256 dan tertutup jika secret tidak ada. |
| 6 Okt 2026 | Route demo dan komponen lamanya dihapus (`PortfolioClient`, `components/ui/`, `components/gitstats/`, `data/profile.json`, `getGithubUserStats`). |
