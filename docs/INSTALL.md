# Run PyPath on your own computer

You need Node.js 22.12 or newer. It comes with npm. Check with `node --version`.

## Start it

```bash
npm ci
npm start
```

Open http://127.0.0.1:4173. Use that address each time, not `localhost`: the browser keeps your progress
separately for each address.

On Windows you can double-click `start-pypath.cmd` instead. It installs what is missing and starts the app.

## Run the finished build

This is the same app a visitor gets, with the offline copy and the security policy switched on.

```bash
npm ci
npm run build
npm run preview
```

`rebuild-pypath.cmd` (Windows) and `scripts/clean-install.sh` (Mac and Linux) run those three steps for you.
Add `--dry-run` to see the steps without running them.

## Put it on a website

The build is a folder of plain files. There is no server part.

- **Netlify or Vercel:** `npm run build` makes `dist/`. `netlify.toml` and `vercel.json` hold the settings. The app sits at the root, so no extra step is needed.
- **GitHub Pages:** run `npm run build:pages` and publish `dist-pages/`, including its `404.html` and `.nojekyll` files.
  Do not publish `dist/` there: it is made for the root of a site and opens as a blank page in a project folder.

## If something goes wrong

- **Port 4173 is busy:** close the other PyPath window and start again.
- **`npm ci` reports a locked file on Windows:** keep the folder outside OneDrive and try again.
- **Your progress looks lost:** check that the address is http://127.0.0.1:4173.
