# Quantum Platypus Games website

Static site for GitHub Pages, built by `build.mjs` with no dependencies. `README.md` explains the structure, how to edit games and how to add new ones.

## Publishing

- The site is online at https://quantyplat.github.io/. Every push to `main` publishes it, so work on `development`.
- Otto Matic 2 is hidden (`"hidden": true` in its file) until its release. Remove the line to show it again.
- Merge or push to `main` only when the owner explicitly asks to publish.

## Rules from the owner

- Never put the owner's real name, employer or personal email address in the site, code or commits. The public identity is Quantum Platypus Games, with quantumplatypusgames@gmail.com.
- Commit as `Quantum Platypus Games <375058323+quantyplat@users.noreply.github.com>`.
- The site is in English, with plain wording: no corporate language, no exaggerated claims and no hint of a large team.
- Use only original artwork, or assets the owner supplies.
- No analytics, cookies, advertising or content loaded from other sites.
- Do not invent game details or show download links that do not exist. Leave missing values empty: the preview marks them, and the public site leaves them out.
- The Otto Matic 2 page stays non-commercial: no ads, donations or links to paid games. Keep the notice that it is unofficial, and do not present anyone's support as an official endorsement.
- Do not change a game's privacy text without the owner confirming what the game really does.

## Checks

Run `npm run build` (public version, with content and link checks) and `npm start` (preview on http://localhost:4000). Look at changes on both desktop and phone widths.
