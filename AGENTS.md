# Instructions for AI assistants working on CapiArte

Do these in every change, without being asked:

1. Compare your result with the files you were given and work out what actually changed.
2. Raise the number in `VERSION.txt` (format `x.y.z`): patch for fixes, minor for new features, major for breaking changes.
3. Add a matching `## x.y.z` section at the top of `CHANGELOG.md` with short, user-facing bullet points. It becomes the GitHub release notes.
4. Keep code, identifiers, filenames, and comments in English, and keep the user-facing website text in Brazilian Portuguese (and preserve the PT/EN/ES dictionary in `js/language.js`).
5. Never rename backend `/api/` endpoints, API JSON payload/response keys, push payload keys (`titulo`, `texto`, `url`), or backend-synced CSS custom properties (`--ouro`, `--anil`, `--mata`, `--branco`, etc.).
6. Run syntax checks (`node --check` on `js/*.js`, `sw.js`, and inline `<script>` blocks) before finishing.
7. Commit each changed file separately with its own commit message (one file per commit), and include `VERSION.txt` and `CHANGELOG.md` in the files you return.
