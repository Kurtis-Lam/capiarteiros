## 1.0.2
- Removed visual AI-slop effects: animated starfield canvas, shooting stars, film-grain overlay, click splash particles, 3D card tilting, infinite glare/shimmer sweeps, pulsing dots/buttons, custom SVG cursor, and sparkle (`✦`) glyphs.
- Switched heading typography from `Unbounded` to `Bricolage Grotesque` for a warmer, more human editorial look while keeping `Manrope` and `Anton`.
- Removed the blocking splash curtain and 900ms artificial delay, the first-visit entry modal, and the delayed "Site em construção" popup so visitors land directly on the artwork.
- Tightened banner and artwork card border radii so drawings display cleanly without cropped corners.
- Toned down animations in `index.html`, `support.html`, and `trades.html`.

## 1.0.1
- Updated `AGENTS.md` to require a separate commit message for each changed file.

## 1.0.0
- Translated all source code, filenames, asset folders, and route names to English while keeping the website interface in Brazilian Portuguese (with PT/EN/ES switching).
- Added legacy `301` redirects in `_redirects` so existing Portuguese URLs continue to work.
- Preserved all backend `/api/` endpoints, JSON payload keys, and theme CSS custom properties.
- Added `README.md` with usage guides for visitors, clients, and artists, plus MIT `LICENSE` and `.gitignore`.
- Added automated GitHub Actions release workflow with versioned zip bundles and release notes generated from `CHANGELOG.md`.
