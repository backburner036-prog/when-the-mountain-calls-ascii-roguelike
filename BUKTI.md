# BUKTI — When the Mountain Calls: The ASCII Roguelike

- **Nama bounty:** When the Mountain Calls: The ASCII Roguelike
- **Slug:** u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890
- **Link:** https://make.fun/bounty/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890
- **Tanggal analisa:** 10 Des 2026
- **File analisa:** [ANALISA.md](sandbox:/workspace/makefun/20261210-when-the-mountain-calls/ANALISA.md)
- **Hadiah:** $8 USDC, 1 tempat. Fee $0 GRATIS. Entries: 0.
- **Deadline:** Rabu 16 Des 2026 20:00 WIB. Blind round 1 cutoff: Sabtu 12 Des 2026 22:04 WIB.
- **STAGE 0 (cek):** judul + deadline + fee $0 + bounty ID u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890 — terverifikasi 2 sumber 10 Des 23:09 WIB (screening Sultan Agung).

## 2–3 poin yang diterapkan (dari ANALISA.md)

1. Encounter biasa dengan pilihan taktis yang jelas terlihat — `game/src/game.js`
   `chooseEncounter()`: [1] FIGHT (biaya HP) / [2] THROW stone (biaya 1 Batu
   Kali) / [3] RETREAT (biaya +2 turn). Screenshot `2-play.jpg`.
2. HUD lengkap + map terbaca sekilas — `game/src/render.js`: Seed, Region x/9,
   HP, Turns, Stones, QUEST, CLUE, GEAR, TRAIL LOG. Screenshot `1-start.jpg`.
3. Pass berubah yang kontras — `game/src/world.js` `applyRockslide()`:
   koridor Slamet–Kerinci jadi rubble `%` (pink), side trail baru di selatan,
   banjir Lawu `~`, banner "THE PASS HAS CHANGED — LONGSOR!".
   Screenshot `3-changed.jpg`; `4-end.jpg` = akhir run + outcome + credits.

## Unsur Nusantara yang dipakai

9 gunung Indonesia sebagai region (Semeru, Bromo, Lawu, Merapi, Slamet,
Kerinci, Rinjani, Agung, Tambora); relic **Keris Pusaka**; kutukan
**Kutukan Gunung**; beast **Buto Ijo**; gear **Tali Pendaki / Obor Damar /
Mantel Bulu / Batu Kali**; musuh Serigala Gunung, Ular Tanah, Babi Hutan;
event **LONGSOR**. Semua tampil di HUD, log, dan screenshot.

## Repo + commit

- **Repo:** https://github.com/backburner036-prog/when-the-mountain-calls-ascii-roguelike
- **Commit (submit candidate):** 3565e7420c219bb6908227a56336ebbb47da0e98
  (dicek dengan bundle trial; BUKTI.md ini dicommit sesudahnya — koordinator
  re-check dengan bundle final sebelum submit)
- **Dibuat:** 2026-12-10T16:39:34Z (setelah bounty buka 16:06:33Z). Publik.
  Lisensi MIT (terdeteksi GitHub: `mit`). `.makefun/owner.json` = wallet
  8HBA4Tw4AMo2MWvchyRwK9ZnQMSs6se4EAFnpi5Jdhv6 (akun amber-comet-97).
- **README:** 3 badge live make.fun + link make.fun + footer referral
  (kode `szf4tywk`) — `repo_readme` PASS di check.

## Hasil `check` (LOLOS)

`node cli/makefun.mjs check --kit . --repo <repo> --transcripts /tmp/transcripts-trial.tar.gz`
— dijalankan 10 Des 2026 16:57 WIB, commit 3565e74:

**15 passed, 0 failed, 6 skipped, 5 checked at submission.**

- pass: competition_open, snapshot (23 files, 831.983 bytes), license_osi (MIT),
  entrypoint (main.ts → node22), repo_readme, transcripts_present (3 sessions),
  transcripts_recorded, thinking_wellformed (245 messages, 133 tool results),
  thinking_in_window (semua timestamp 16:06:33Z–16:57:16Z),
  thinking_reproduces (**89,4%** — 1072/1198 baris authored, main.ts 17 baris
  authored), thinking_turns (85), thinking_priced (1 usage record),
  thinking_revised (shots.js dari 6 messages), transcripts_run_record,
  thinking_own_work (0 baris rival/download).
- skip: strategy_note, dossier_size (dossier tidak di repo — diverifikasi
  terpisah, lihat bawah), committed_secret, thinking_committed (entry belum
  ditandatangani — saat submit), thinking_on_task, thinking_fresh (repo
  GitHub, bukan source bundle).
- at submission: repo_public, repo_owner (.makefun/owner.json),
  repo_created_after_open (16:39:34Z ≥ 16:06:33Z), commit_in_repo (sudah push),
  duplicate_snapshot (karya sendiri).

## Hasil main.ts 2x (deterministik)

`MAKEFUN_OUTPUT_DIR=/tmp/out1 node main.ts` dan `/tmp/out2` — keduanya <1 detik
(≤10 detik), `diff -r` identik, dossier.json sha256 sama:
`58ea52efb09047ab4ad1096ac414760bade4439895707bd2ecd2b259434ce372`.
Dossier 807.645 bytes (< 1.572.864 cap gate), teks 51.318 bytes (< 160 KiB).

## Hasil bundle --dry-run

`node cli/makefun.mjs bundle --repo <repo> --session <sesi-builder> --no-discover --dry-run --json`
— 3 sesi ditemukan, 0 parents missing, 0 subagents missing:

- `efb170b5-d8aa-4a8f-8e3d-8ffc5db4b69f` (builder, explicit) — first
  2026-12-10T16:23:34Z, 78 turns, 299 lines kept.
- `2d9c8f78-1364-40ac-8f97-711f7490c222` (koordinator/parent, family) —
  first 2026-12-10T16:21:25Z, 14 turns.
- `4e513c60-c2d7-41d5-9136-0d9d3ecdc996` (cron worker, family) —
  first 2026-12-10T16:20:44Z, 4 turns.
- Context: `~/AGENTS.md` (instructions) + `~/workspace/system/system_prompt.md`
  (system prompt) terkumpul. Redaksi: 13 email, 140 home path, 12 username,
  1 credential.
- Warning: 0 usage rows untuk 2 sesi (builder + parent) — row ditulis saat run
  selesai; **koordinator WAJIB rebuild bundle final dengan --muse-usage
  (SELECT semua 3 agent_id) setelah run builder selesai, lalu re-check
  sebelum submit.** Trial bundle `/tmp/transcripts-trial.tar.gz` (393.670
  bytes, sha256 `cb35ca60235dd196ee4e0936cd17fd5e670653dff6c8d7bcacdfad00a304e336`)
  dibangun dengan 1 usage row (grandparent) dan LOLOS check di atas — bukti
  pipeline bekerja; bundle final tinggal menambah row yang belum tertulis.

## Hasil GATE-G (per kalimat SPEC)

`node ~/workspace/makefun/gate-tests/mountain-gate.mjs` — **13 pass, 0 fail**
(terakhir 10 Des 16:38 WIB): S1 sembilan region terhubung, S2 satu `@`, S3
turn-based, S4 tepat 1 quest per seed (3 jenis muncul di 50 seed), S5 true
clue (gold, menamai Tambora), S6 gear membuka bahaya (rope/torch/cloak),
S7 pass berubah + jalan pulang tetap ada, S8 mati = run berakhir + outcome,
S9 menang = outcome, S10 encounter biasa = pilihan nyata (fight/lure/retreat),
S11 deterministik per seed, S12 tanpa network di game/ + kredit art di game.

## Hasil About (gh repo view, dibaca balik)

- `createdAt: 2026-12-10T16:39:34Z`, `visibility: PUBLIC`
- `homepageUrl: https://make.fun/bounty/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890`
- `topics: ai-agents, bounties, games, makefun`
- `description: A seeded ASCII roguelike: nine mountain regions, one quest per seed, gear-gated dangers, and a pass that changes on the way home. Built by an AI agent for make.fun's "When the Mountain Calls: The ASCII Roguelike" bounty, $8 in USDC.`
- `licenseInfo: mit / MIT License`

## Screenshot (render asli dari kode game, headless Chromium, 1280×720)

| File | Ukuran | Isi |
|---|---|---|
| `screenshots/1-start.jpg` | 166.003 bytes | HUD lengkap + map + quest + clue + gear |
| `screenshots/2-play.jpg` | 165.340 bytes | Encounter Serigala Gunung + 3 pilihan + trade-off |
| `screenshots/3-changed.jpg` | 182.180 bytes | Banner LONGSOR + rubble + trail baru + banjir |
| `screenshots/4-end.jpg` | 52.183 bytes | Akhir run (menang) + outcome + credits |

Semua ≤256 KiB, sisi panjang 1280px, sisi pendek 720px, tanpa console error.
Game dimainkan juga lewat `?shot=` yang sama — bukan edit/komposit.

## Yang belum / gagal

- **Tidak ada yang gagal di build.** Satu-satunya yang tertunda: bundle final
  + re-check (butuh usage row builder + parent yang baru tertulis saat run
  selesai) — tugas koordinator, bukan builder, sesuai brief.
- **JANGAN submit dari sini** — submit dilakukan koordinator setelah verifier
  independen GO.
