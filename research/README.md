# Game research finder

Run from the repository with Python 3.10 or newer. The finder checks the reference manifest, searches public GitHub repositories, and saves licensed source archives and directly published assets. It lists the publisher’s play link when a browser version is available. [Reference catalog](GAME_REFERENCES.md) · [Play notes](PLAY_NOTES.md) · [Browser follow-up](FOLLOWUP_PLAY.md)

```sh
npm run research:games
npm run research:games -- --inspect-local
npm run research:games -- --no-download
npm run research:games -- --known-only --output /tmp/house17-references
```

Open `artifacts/game-references/report.md` after a default run. The companion `catalog.json` records which URLs responded, the GitHub queries, unsuccessful downloads, and the license, origin, byte count and SHA-256 for each saved file. Archives for a GitHub commit already on disk are reused. `--per-query` adjusts the number of results considered per GitHub search. `--max-file-mib` and `--max-total-mib` set the download limits, which default to 30 and 140 MiB.

Open `artifacts/game-references/archive-index.md` to find HTML entry candidates, Godot projects, desktop executables, Doom WADs and license files by their paths in each ZIP. It also lists the publisher demo archives. Use `--inspect-local` to rebuild this index and its companion JSON without network access. It checks recorded hashes and reads ZIP listings and executable signatures without extracting or running the projects. An HTML candidate can still depend on a build step or a server.

The run checks the unique curated home pages before searching or downloading. It leaves a report and exits with status 2 when fewer than 75% respond successfully. Individual game launch URLs and failing downloads are recorded separately. A reachable HTML page can still require a browser feature or a user gesture to play.

Add new publisher and project pages to `sources.json`. Each entry needs an `id`, `name`, `type` and HTTPS `home`. Use `play` for an official HTML game, `repository` for an official `owner/repo` address, or `download` and `license` for a directly published reusable file. Record what the reference can teach in `study`. The finder uses GitHub’s license metadata when deciding which repositories to download. Check the license included in each archive and any separate terms for levels, music or artwork before using them elsewhere.

Downloaded files stay under the ignored `artifacts/` directory. The game serves its own authored art, levels and puzzles.

## Verified follow-up on December 3, 2026

The follow-up reached 57 of 61 source pages and 21 of 22 browser player URLs. It found 16 additional GitHub projects and used a 160 MiB download budget to save 33 files. The local index verified 38 files including the publisher builds and original Doom shareware. It found potential HTML entry points in 18 downloads. All ZIPs passed integrity checks. Game UI Database, Behance and the CMU archive returned HTTP 403, and the Portable Puzzle Collection returned HTTP 503. A separate earlier check reached the CMU archive. [Browser follow-up](FOLLOWUP_PLAY.md)

[Drive walkthrough frame review](DRIVE_FRAME_REVIEW.md): selected clips and visual observations only; no downloaded recording or extracted frame is shipped.
