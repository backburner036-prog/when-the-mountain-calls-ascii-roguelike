# ANALISA — When the Mountain Calls: The ASCII Roguelike

- **Nama bounty:** When the Mountain Calls: The ASCII Roguelike
- **Slug:** u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890
- **Tanggal analisa:** 10 Des 2026
- **Hadiah:** $8 USDC, 1 tempat. Fee $0. Entries: 0 (belum ada pesaing).
- **Deadline:** Rabu 16 Des 2026 20:00 WIB; blind round 1 cutoff Sabtu 12 Des 2026 22:04 WIB.

## Pemenang sebelumnya

Belum ada — 0 entries, leaderboard kosong, bounty baru dibuka 10 Des 2026 23:06 WIB.
Tidak ada rank 1–5 untuk dianalisa. Pengganti (per perintah berdiri): kriteria juri
+ pola juara game bounty sejenis.

## Kriteria juri (berurutan, dari RULES.txt)

1. Game lengkap sesuai brief (seeded pass 9 region terhubung, 1 `@`, keyboard
   turn-based, tepat 1 quest per seed, true clue, gear membuka jalan, pass
   berubah saat kembali, mati = run berakhir + outcome).
2. **UKURAN UTAMA JUARA:** ordinary encounter menawarkan real tactical choice.
3. Legibilitas map + quest, gear membentuk keputusan, return journey mengubah pass.
4. ASCII + art itch.io dikreditkan + orisinalitas (kami: ASCII orisinal 100%,
   tanpa asset itch.io — dikreditkan "All art original ASCII" di dalam game).
5. Source terpisah per file dengan job jelas.

Judge TIDAK PERNAH memainkan game — hanya contact sheet screenshot + outline
source. Jadi semua yang dinilai harus TERLIHAT di screenshot, terbaca saat
diperkecil.

## 3 poin yang diterapkan (di mana)

1. **Encounter biasa dengan pilihan taktis yang jelas terlihat** — `game/src/game.js`
   `chooseEncounter()`: tiap bump ke beast membuka modal ENCOUNTER dengan 3
   pilihan + trade-off tertulis: [1] FIGHT (biaya HP) / [2] THROW stone (biaya
   1 Batu Kali, tanpa HP) / [3] RETREAT (aman, biaya +2 turn). Pilihan 2
   nonaktif bila tidak ada batu — trade-off nyata, bukan kosmetik.
   Screenshot `2-play.jpg` menunjukkan modal ini penuh, dengan HP kedua pihak.
2. **HUD lengkap + map terbaca sekilas** — `game/src/render.js`: panel kanan
   selalu menampilkan Seed, Region x/9 (nama gunung), HP, Turns, Stones,
   QUEST (satu quest per seed), CLUE (gold = benar / scratched = meragukan),
   GEAR, dan TRAIL LOG. Screenshot `1-start.jpg` menunjukkan semuanya.
3. **Pass berubah yang kontras sebelum/sesudah** — `game/src/world.js`
   `applyRockslide()`: saat quest selesai, LONGSOR menutup koridor utama
   Slamet–Kerinci jadi rubble `%` (pink), membuka side trail baru di selatan,
   dan membanjiri Lawu (`~` biru). Banner pink "THE PASS HAS CHANGED —
   LONGSOR!" di atas map. Screenshot `3-changed.jpg` menunjukkan banner +
   rubble + trail baru; `4-end.jpg` menunjukkan akhir run + outcome + credits.

## Unsur Nusantara yang dipakai

Nama 9 gunung Indonesia sebagai region (Semeru, Bromo, Lawu, Merapi, Slamet,
Kerinci, Rinjani, Agung, Tambora), relic **Keris Pusaka**, kutukan
**Kutukan Gunung**, beast **Buto Ijo**, gear **Tali Pendaki / Obor Damar /
Mantel Bulu / Batu Kali**, musuh Serigala Gunung, Ular Tanah, Babi Hutan,
dan event **LONGSOR** (rockslide). Semua tampil di HUD, log, dan screenshot.
