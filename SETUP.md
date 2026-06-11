# NeuraLife Notebook Uploader — Setup Guide

## 1. Create a Cloudinary Upload Preset

You need an **unsigned** upload preset so the app can upload directly from the browser without exposing a secret.

1. Log in to [cloudinary.com](https://cloudinary.com) and open your dashboard.
2. Click **Settings** (gear icon, top right) → **Upload** tab.
3. Scroll down to **Upload presets** and click **Add upload preset**.
4. Set **Signing mode** to **Unsigned** — this is required.
5. Set **Preset name** to something memorable (e.g. `neuralife_upload`).
6. Under **Folder**, optionally type `neuralife-notebooks` (the app sets this per-upload anyway).
7. Click **Save**.
8. Note your **Cloud name** from the top of the dashboard — it looks like `dxxxxxxxxx`.

---

## 2. Configure the App

Open `src/App.jsx` and replace the two placeholder values at the top of the file:

```js
const CLOUDINARY_CLOUD_NAME = 'YOUR_CLOUD_NAME'    // e.g. 'dxxxxxxxxx'
const CLOUDINARY_UPLOAD_PRESET = 'YOUR_UPLOAD_PRESET'  // e.g. 'neuralife_upload'
```

Save the file.

---

## 3. Install, Build, Deploy

```bash
npm install
npm run build
npm run deploy
```

`npm run deploy` automatically runs `npm run build` first (via the `predeploy` script), then pushes the `dist/` folder to the `gh-pages` branch of your repo.

---

## 4. Enable GitHub Pages

1. Push your code to GitHub (any branch, e.g. `main`).
2. Go to your repo on GitHub → **Settings** → **Pages**.
3. Under **Branch**, select `gh-pages` and folder `/ (root)`.
4. Click **Save**.
5. GitHub will show a banner: *"Your site is published at …"* — it may take 1–2 minutes to go live.

---

## 5. Final URL

Your app will be live at:

```
https://USERNAME.github.io/REPONAME/
```

Replace `USERNAME` with your GitHub username and `REPONAME` with the repository name.

---

## 6. Cloudinary Free Tier

- **25 GB storage** — enough for approximately 5,000–10,000 notebook photos at typical mobile photo sizes.
- **25 GB bandwidth** per month — sufficient for a full class set of uploads many times over.
- No credit card required.

All uploads land in the `neuralife-notebooks` folder inside your Cloudinary Media Library, tagged `neuralife-notebook` for easy filtering.

---

## 7. Troubleshooting

**CORS error / upload fails immediately**
The upload preset must be set to **Unsigned**. Signed presets require a server-side signature and will be rejected by the browser. Double-check in Cloudinary → Settings → Upload → Upload presets.

**"Invalid upload preset" error**
The preset name in `App.jsx` must exactly match the name in Cloudinary (case-sensitive).

**Cloud name not found**
Your cloud name appears on the Cloudinary dashboard home page in the top-left card. It is not your email or username.

**iPhone won't select multiple photos**
On iOS, tap **Browse** (not Camera) in the file picker, then navigate to **Photos** — from there you can tap-select multiple images. Alternatively, the Photos app → Share → select multiple → Save to Files first, then select from Files.

**App works locally but shows blank page on GitHub Pages**
Make sure `vite.config.js` has `base: './'` (already set). Also confirm the `gh-pages` branch exists and GitHub Pages is pointed at it.

**Deploy command not found**
Run `npm install` first to install the `gh-pages` package, then `npm run deploy`.
