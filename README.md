# CatState Assets

This repository is served as a Cloudflare Pages site. The build scans the repository root, copies public files into `dist`, and generates an asset index with direct links and copy-link buttons.

Cloudflare Pages settings:

- Build command: `node build.mjs`
- Build output directory: `dist`

Root-level files are published as `https://assets.catstate.xyz/<filename>`. The Pages Function passes existing files through and redirects only unknown paths to `https://catstate.xyz`.

