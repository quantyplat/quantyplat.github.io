# Quantum Platypus Games website

A static website built by one small Node script. It has no packages to install and costs nothing to host on GitHub Pages.

## See it on your computer

Install [Node](https://nodejs.org) 20 or newer, then:

    npm start

Open <http://localhost:4000>. Yellow "Still needed" notes show what is missing. They appear only in this preview, never on the public site. After a change, stop with Ctrl+C and run `npm start` again.

## Where things are

| To change | Edit |
| --- | --- |
| Email address, tagline, GitHub link | `content/site.json` |
| A game | `content/games/<game>.json` |
| A game's pictures and trailer | `public/media/<game>/` |
| About, contact and website privacy text | `src/pages.mjs` |
| Colours and layout | `src/style.css` |
| Mascot, logo and cover drawings | `src/art/` |

## Update a game

Open its file in `content/games/`. An empty value (`""`) means "not ready", and that part stays off the public site.

- **Screenshots:** put the files in `public/media/<game>/`, then list them:
  `"screenshots": [{ "file": "level-1.jpg", "alt": "Otto on a rocky planet", "caption": "" }]`
  The `alt` text describes the picture for people who cannot see it.
- **Cover:** set `"cover": { "image": "cover.jpg", "alt": "..." }`. It replaces the drawing. Add `"fit": "whole"` when the top of the game’s page must show all of it, as with a logo.
- **Trailer:** set `"file"` to an MP4 in the same folder, or `"youtube"` to the video's ID (the part after `v=`). Add a `"poster"` picture for either.
- **App Store and GitHub:** paste the full links into `"appStore"` and `"github"`. For another download button, `"download": { "url": "https://...", "text": "..." }`. `"getNote"` is a sentence under the buttons.
- **Hide or show a game:** `"hidden": true` keeps the game, its pictures and its privacy text off the site. Remove that line to show it.
- **Release day:** change `"status"` to `"released"`. The privacy policy must be confirmed first. `"statusOnPage": false` leaves the status out of the facts on the game’s page.

Keep pictures under 500 KB, about 1600 pixels wide. Pictures can hide metadata such as a name or location, so the build refuses any that do. To remove it: `exiftool -all= picture.jpg`, or export again without metadata.

## Add a game

1. Copy `content/games/_template.json` to `content/games/my-game.json`. The file name becomes the web address: `/games/my-game/`.
2. Fill it in. `"order"` sets its position.
3. Put its pictures in `public/media/my-game/`.

The home page, games list, privacy page and sitemap update themselves. If you rename a game's file, its address changes, so settle the name before giving the address to the App Store.

## Privacy policies

The App Store asks every app for a privacy policy address. To hide the privacy page and its links, set `"show"` to `false` under `"privacy"` in `content/site.json`.

Write a game's policy in its `"privacy"` part, one entry in `"sections"` per topic. Set `"lastUpdated"` (such as `"2027-01-31"`) and `"confirmed": true` once it matches what the game really does. The address for the App Store is `https://quantyplat.github.io/privacy/#my-game`.

The support address is `https://quantyplat.github.io/contact/`.

## First publication

1. Create the GitHub account `quantyplat` with its dedicated email address.
2. In GitHub, open Settings > Emails. Turn on **Keep my email addresses private** and **Block command line pushes that expose my email**. Copy the `...@users.noreply.github.com` address shown there.
3. Create a public, empty repository named `quantyplat.github.io`.
4. In that repository, open Settings > Pages and set Source to **GitHub Actions**.
5. In this folder, using the address from step 2:

       git init -b main
       git config user.name "Quantum Platypus Games"
       git config user.email "375058323+quantyplat@users.noreply.github.com"
       npm run build
       git add .
       git commit -m "Publish website"
       git log --format="%an <%ae> | %cn <%ce>"
       git remote add origin https://github.com/quantyplat/quantyplat.github.io.git
       git push -u origin main

   The `git log` line shows the name and address the commit will make public. Check them before you push.

After that, every push to `main` publishes the site. `npm run build` stops when something is unconfirmed or missing, and then the live site stays as it was.

## Rights

The mascot, logo and cover drawings are original. The fonts, Figtree and Unbounded, use the SIL Open Font License (`public/fonts/LICENSES.txt`).
