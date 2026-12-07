# Spesifikasi desain — ZAINUL.DEV, A World Built by Code

Acuan tunggal untuk redesain "pulau miniatur". Dibuat 7 Desember 2026. Brief asli:
`Downloads/upgrade-protofolio/*.txt`. Referensi visual: `design-references/` di folder itu
(`referensi.png` = komposisi dan material; **jangan** salin nama atau merek di dalamnya).

## Arah desain
- Satu pulau isometrik realistis sebagai kanvas utama; navigasi = bangunan di pulau.
- Desktop: satu frame landscape, tanpa scroll halaman. Konten muncul di panel kiri.
- Mobile: layout vertikal sendiri, scroll biasa. Pulau di atas, panel ditumpuk di bawah.
- Hindari: gradien ramai, glassmorphism berlebihan, neon, kartu tanpa hierarki.

## Identitas visual
| Token | Terang | Gelap |
|---|---|---|
| Kertas | `#f4f1ea` | `#12110f` |
| Tinta | `#1b1a17` | `#efeae0` |
| Aksen (teal laut) | `#1d6a66` | `#86c8c1` |
| Pasir | `#c9b48a` | — |

Font tetap: Lora (judul), DM Sans (isi), Sora (label kecil). Tanpa font baru.

## Arsitektur
| Bagian | File |
|---|---|
| Data posisi bangunan, aspek | `src/data/world.ts` |
| Isi konten (satu sumber) | `src/data/portfolio.ts`, teks UI di `src/i18n/dict.ts` (ID/EN/AR) |
| Kanvas, kamera, navigasi | `src/components/world/WorldPortfolio.tsx` |
| Isi tiap distrik | `src/components/world/Panels.tsx` |
| Gaya (token + layout) | `src/components/world/world.css` (scope `.world`) |
| Aset hero | `public/world/island-{640,960,1344}.{avif,webp}` |
| Konversi aset | `tools/optimize_hero.py` (Pillow, venv lokal `tools/.venv`) |

## Distrik
| Distrik | Bangunan | Isi |
|---|---|---|
| Overview | Menara (pin ZAINUL.DEV) | Nama, peran, status, CTA |
| About | Vila putih | Pengantar, fakta, pendidikan |
| Skills | Gedung atap surya | Chip per kategori, tanpa persentase |
| Work | Paviliun kaca kanan | Daftar 6 proyek, detail di panel |
| Journey | Gedung surya tengah | Tab: pengalaman, pendidikan, sertifikat |
| Contact | Pantai dengan perahu | Email (salin), GitHub, LinkedIn, CV |

## Kamera dan gerak
- Desktop: klik hotspot, panggung (`.w-stage`) di-translate dan di-scale lewat CSS transform.
  Titik fokus ditaruh di tengah area kosong kanan panel, dan di-clamp agar tepi gambar tidak terlihat.
- Hotspot memakai kebalikan zoom (`--inv`) agar label tetap berukuran sama.
- Hanya `transform` dan `opacity`. Tanpa rAF loop, tanpa WebGL. `prefers-reduced-motion` mematikan transisi.
- `Esc` kembali ke overview.

## Responsif
- >= 1024px: satu frame (`height: 100dvh`), panel `min(420px, 34vw)`.
- < 1024px: kanvas 1:1 dengan gambar di-crop 150%, hotspot jadi titik 44px, tap = scroll ke bagian.
- Teruji: 1232 px (laptop), iframe 390 dan 360 px. Belum: 768, 430, 1920.

## Performa
- Hero AVIF 55 KB (1344w), WebP 70 KB; mobile 14 KB. Jauh di bawah target 250–800 KB.
- **Batas:** sumber render hanya 1344×768, jadi di layar 1920 terlihat lunak. Ganti dengan render
  lebih besar lalu jalankan ulang `tools/optimize_hero.py`.
- Tanpa dependency baru. Three.js, GSAP, Lenis, Framer Motion belum dipakai halaman baru
  (masih terpasang untuk komponen lama).

## Dua link, satu codebase
Keputusan 7 Des 2026: dua pengalaman punya **link publik berbeda**, tetap dari repo ini dan satu
sumber data. Dua project Vercel dari repo yang sama, dibedakan oleh env var:

| Variabel | Project Professional (link lama) | Project World (link baru) |
|---|---|---|
| `NEXT_PUBLIC_EXPERIENCE` | `professional` | `world` |
| `NEXT_PUBLIC_PRO_URL` | link Professional | link Professional |
| `NEXT_PUBLIC_WORLD_URL` | link World | link World |

- World: `/` ditulis ulang ke halaman `/world` (`next.config.ts`).
- Professional: `/world` dialihkan ke `NEXT_PUBLIC_WORLD_URL`.
- Switcher memakai `NEXT_PUBLIC_*_URL`; tanpa env (dev lokal) memakai `/` dan `/world`.
- Terverifikasi lokal (build + `next start`) untuk kedua mode, 7 Des 2026. Belum ada deploy.
- Env `NEXT_PUBLIC_*` dibaca saat build; ganti nilainya berarti redeploy.

## Versi Professional (`/`)
Dibangun 7 Des 2026 di `src/components/pro/` (`ProPortfolio.tsx`, `pro.css`, scope `.pro`).
- Hero editorial: nama serif besar, status, CTA, kartu identitas dengan sticky note CTRL+Z.
- Strip statistik dari data nyata (jumlah proyek, teknologi, sertifikat); tanpa angka karangan.
- Dipakai ulang dari desain lama: The Developer Times + kartu lanyard (`AboutNewspaper`), laptop + HP
  (`SkillStudio`), Par Avion (`ContactPostcard`). `--santa-fe` dipetakan ke aksen teal di scope `.pro`.
- Proyek sebagai studi kasus: cover 2:1 (`next/image`), ringkasan, dampak, stack, link kode.
  Kolom "kontribusi" belum ada karena datanya belum ada di `portfolio.ts`.
- Gerak: hero masuk bertahap, reveal saat scroll (IntersectionObserver), bar progres CSS
  (`animation-timeline: scroll()`), hover gambar proyek. Mati saat `prefers-reduced-motion`.
- Preloader, GSAP, Lenis, kursor kustom, dan hero 3D lama tidak dipakai lagi di halaman ini.

## Status
- Selesai: kanvas, kamera, 6 panel, tiga bahasa, mode gelap, mobile dasar.
- Belum: pengujian Lighthouse, 1920/768/430, bahasa Arab (RTL) di panel, render hero resolusi tinggi,
  pembersihan komponen lama (`components/immersive/`).

## World 2.0 (7 Des 2026): scene 3D

- Sumber: `tools/world3d/build.py` + `lib.py` (Blender 4.2 headless, Cycles CPU). `batch.sh` merender 8 scene
  (`morning, day, golden, blue, night, cloudy, rain, after`) dan 3 fase gerak per scene (gelombang, busa, palem).
- Hasil render dijadikan acuan image-to-image fotorealistis (Magnific), disimpan sebagai `w_<scene>.jpg`.
- Web: `tools/optimize_world.py` -> `public/world/scene-<scene>-<640|960|1344>.{avif,webp}` + `mask.png`.
- Gerak laut/palem: `SeaMotion.tsx` (WebGL), menggantikan frame gerak Blender.
- Hotspot memakai kebalikan zoom (`--inv`) agar label tetap berukuran sama.
- Hanya `transform` dan `opacity`. Tanpa rAF loop, tanpa WebGL. `prefers-reduced-motion` mematikan transisi.
- `Esc` kembali ke overview.

## Responsif
- >= 1024px: satu frame (`height: 100dvh`), panel `min(420px, 34vw)`.
- < 1024px: kanvas 1:1 dengan gambar di-crop 150%, hotspot jadi titik 44px, tap = scroll ke bagian.
- Teruji: 1232 px (laptop), iframe 390 dan 360 px. Belum: 768, 430, 1920.

## Performa
- Hero AVIF 55 KB (1344w), WebP 70 KB; mobile 14 KB. Jauh di bawah target 250–800 KB.
- **Batas:** sumber render hanya 1344×768, jadi di layar 1920 terlihat lunak. Ganti dengan render
  lebih besar lalu jalankan ulang `tools/optimize_hero.py`.
- Tanpa dependency baru. Three.js, GSAP, Lenis, Framer Motion belum dipakai halaman baru
  (masih terpasang untuk komponen lama).

## Dua link, satu codebase
Keputusan 7 Des 2026: dua pengalaman punya **link publik berbeda**, tetap dari repo ini dan satu
sumber data. Dua project Vercel dari repo yang sama, dibedakan oleh env var:

| Variabel | Project Professional (link lama) | Project World (link baru) |
|---|---|---|
| `NEXT_PUBLIC_EXPERIENCE` | `professional` | `world` |
| `NEXT_PUBLIC_PRO_URL` | link Professional | link Professional |
| `NEXT_PUBLIC_WORLD_URL` | link World | link World |

- World: `/` ditulis ulang ke halaman `/world` (`next.config.ts`).
- Professional: `/world` dialihkan ke `NEXT_PUBLIC_WORLD_URL`.
- Switcher memakai `NEXT_PUBLIC_*_URL`; tanpa env (dev lokal) memakai `/` dan `/world`.
- Terverifikasi lokal (build + `next start`) untuk kedua mode, 7 Des 2026. Belum ada deploy.
- Env `NEXT_PUBLIC_*` dibaca saat build; ganti nilainya berarti redeploy.

## Versi Professional (`/`)
Dibangun 7 Des 2026 di `src/components/pro/` (`ProPortfolio.tsx`, `pro.css`, scope `.pro`).
- Hero editorial: nama serif besar, status, CTA, kartu identitas dengan sticky note CTRL+Z.
- Strip statistik dari data nyata (jumlah proyek, teknologi, sertifikat); tanpa angka karangan.
- Dipakai ulang dari desain lama: The Developer Times + kartu lanyard (`AboutNewspaper`), laptop + HP
  (`SkillStudio`), Par Avion (`ContactPostcard`). `--santa-fe` dipetakan ke aksen teal di scope `.pro`.
- Proyek sebagai studi kasus: cover 2:1 (`next/image`), ringkasan, dampak, stack, link kode.
  Kolom "kontribusi" belum ada karena datanya belum ada di `portfolio.ts`.
- Gerak: hero masuk bertahap, reveal saat scroll (IntersectionObserver), bar progres CSS
  (`animation-timeline: scroll()`), hover gambar proyek. Mati saat `prefers-reduced-motion`.
- Preloader, GSAP, Lenis, kursor kustom, dan hero 3D lama tidak dipakai lagi di halaman ini.

## Status
- Selesai: kanvas, kamera, 6 panel, tiga bahasa, mode gelap, mobile dasar.
- Belum: pengujian Lighthouse, 1920/768/430, bahasa Arab (RTL) di panel, render hero resolusi tinggi,
  pembersihan komponen lama (`components/immersive/`).

## World 2.0 (7 Des 2026): scene 3D

- Sumber: `tools/world3d/build.py` + `lib.py` (Blender 4.2 headless, Cycles CPU). `batch.sh` merender 8 scene
  (`morning, day, golden, blue, night, cloudy, rain, after`) dan 3 fase gerak per scene (gelombang, busa, palem).
- Web: `tools/optimize_world.py` -> `public/world/scene-<scene>-<w>.{avif,webp}` dan `frame-<scene>-<k>-<w>`.
- `WorldPortfolio` memuat scene saat pertama dipilih; frame gerak dimuat setelah 1,8 dtk, hanya untuk scene aktif,
  mati saat tab tersembunyi, `prefers-reduced-motion`, atau data saver.
- Hotspot memakai proyeksi kamera Blender (`--json`), disalin ke `src/data/world.ts`.
- Aturan performa: jangan menaruh animasi CSS tak berujung di dalam `.w-stage`; backdrop-filter dilarang di
  atas stage.
