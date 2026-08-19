# Ishaan Chandra — IC/OS

Static personal site (desktop OS + projects, experience, resume). Hosted on **Netlify**. After the first deploy, send the `*.netlify.app` URL from your Netlify dashboard.

## Go live (once)

1. Open [app.netlify.com/start](https://app.netlify.com/start) and sign in with **GitHub**.
2. Import **ishaanchandra11/Portfolio**.
3. Leave the build command empty. Publish directory: `.` (already set in `netlify.toml`).
4. Deploy. Copy the production URL (something like `https://something.netlify.app`).

Direct import: [Import this repo on Netlify](https://app.netlify.com/start/deploy?repository=https://github.com/ishaanchandra11/Portfolio)

## Keep editing

You do **not** re-upload. Change files locally, then:

```bash
git add -A
git commit -m "Update resume / add project"
git push
```

Netlify rebuilds in about a minute. The same link updates for everyone.

- `index.html` — site
- `resume.html` — print / PDF resume (Resume.pdf window loads this file)
- `css/styles.css` and `js/main.js` — look and behavior

## Local preview

Open `index.html`, or:

```bash
npx --yes serve .
```
