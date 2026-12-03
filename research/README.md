# Game research finder

Run from the repository with Python 3.10 or newer. The finder checks the reference manifest, searches public GitHub repositories, and saves licensed source archives and directly published assets. It lists the publisher’s play link when a browser version is available. [Reference catalog](GAME_REFERENCES.md) · [Play notes](PLAY_NOTES.md)

```sh
npm run research:games
npm run research:games -- --no-download
npm run research:games -- --known-only --output /tmp/house17-references
```

Open `artifacts/game-references/report.md` after a default run. The companion `catalog.json` records which URLs responded, the GitHub queries, unsuccessful downloads, and the license, origin, byte count and SHA-256 for each saved file. Archives for a GitHub commit already on disk are reused. `--per-query` adjusts the number of results considered per GitHub search. `--max-file-mib` and `--max-total-mib` set the download limits, which default to 30 and 140 MiB.

The run checks the unique curated home pages before searching or downloading. It leaves a report and exits with status 2 when fewer than 75% respond successfully. Individual game launch URLs and failing downloads are recorded separately. A reachable HTML page can still require a browser feature or a user gesture to play.

Add new publisher and project pages to `sources.json`. Each entry needs an `id`, `name`, `type` and HTTPS `home`. Use `play` for an official HTML game, `repository` for an official `owner/repo` address, or `download` and `license` for a directly published reusable file. Record what the reference can teach in `study`. The finder uses GitHub’s license metadata when deciding which repositories to download and keeps the archives unopened. Check the license included in each archive and any separate terms for levels, music or artwork before using them elsewhere.

Downloaded files stay under the ignored `artifacts/` directory. The game serves its own authored art, levels and puzzles.

## Verified run on December 3, 2026

The default run reached 52 of 56 source pages and 16 of 17 browser player URLs. It found 16 additional GitHub projects and saved 32 files. The 32 size and checksum checks passed, and the ZIPs passed integrity tests. The run indexed eight larger GitHub results that exceeded its download limits. Two reference sites returned HTTP 403, the Portable Puzzle Collection returned HTTP 503, and the CMU archive received a gateway 502 during this run. A separate check reached the CMU archive.
