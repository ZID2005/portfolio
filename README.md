# Sidharth S — Portfolio

This folder contains the editable website and the server function for the GitHub calendar. The pages use HTML, CSS and JavaScript. The project needs no API keys, database, third-party packages or build step.

## Save a copy on Windows

1. Right-click the downloaded ZIP in File Explorer and select **Extract All**.
2. Choose `D:\Sidharth-Portfolio` and click **Extract**.
3. Open that folder. You should see `package.json`, `vercel.json`, `public`, `api` and `lib` together. Keep the ZIP as a backup outside the folder.

## Publish from GitHub

1. Open [New repository](https://github.com/new) in your personal GitHub account. Choose a name such as `sidharth-portfolio`. Choose **Private** to keep the repository private. Leave the README, license and .gitignore options empty because the folder already has project files.
2. Select **Create repository**. In the empty repository, select **uploading an existing file**. For an existing repository use **Add file → Upload files**.
3. In File Explorer, open the extracted folder, select everything inside it and drag the selection onto the GitHub upload page. Keep the folders intact. Click **Commit changes**.
4. Check the repository's first page. You should see `package.json`, `vercel.json`, `api/`, `lib/` and `public/` side by side. If you see only a ZIP or a single enclosing folder, correct the upload before continuing.
5. Review the email address, résumé PDF and certificate links in the portfolio. People who can visit the deployed site can also open these files and links, even if the code repository is private.
6. Open [Vercel New Project](https://vercel.com/new), connect GitHub and grant access to this repository. Choose **Import** beside it. Keep **Root Directory** at the repository root (`./`). Choose **Other** if asked for a framework. The included `vercel.json` sets the output to `public`. Leave the build command and environment variables empty.
7. Select **Deploy**. Open the assigned website address and try **Résumé**, **Certificates** and the refresh button in **GitHub activity**.

Keep the project root at `./` so Vercel can include the server function alongside the public files. You can disconnect the external drive after upload.

## Preview on your computer

Only a local preview requires installing [Node.js 24](https://nodejs.org/en/download) on your computer. Double-click `Start-Portfolio.cmd` to start it. Keep the terminal open while viewing the site. Press Ctrl+C to stop it.

You can also run these commands in Command Prompt.

```bat
cd /d D:\Sidharth-Portfolio
npm run dev
```

Open the address printed in the terminal, usually [http://127.0.0.1:4173](http://127.0.0.1:4173). Opening the HTML file directly skips the calendar server. Use `npm test` to run the offline checks.

## Edit the site

Open the extracted folder in a code editor, such as VS Code. Save your edits and refresh the preview. Restart the preview if you add files or edit server code.

| What to change | Where to edit |
| --- | --- |
| Introduction, experience, education, skills, contact details | `public/index.html` |
| Projects | In `public/index.html`, edit or duplicate one complete `<details class="project">` block. The grid and dialog use the same content. |
| Navigation and social links | Check both `public/index.html` and `public/certificates.html`, including the mobile menu and footer. |
| Résumé | Replace `public/Sidharth-S-Resume.pdf` using the same name and capitalization. |
| Certificates | Edit the `<article class="record …">` blocks in `public/certificates.html`. Give each a unique ID and update its credential link. Some issuers may require sign-in. |
| Colours, typography and spacing | `public/styles.css` and `public/certificates.css` |
| Header wave | The SVG in `public/index.html` and its motion in `public/dither-wave.css` |
| Theme, scroll effects, project dialogs and technology stack | `public/site.js` |
| Certificate illustrations and transitions | `public/certificates.js` |
| Contribution graph and refresh | `public/activity.js`, `api/github-activity.js` and `lib/github-activity.js` |

The Inter font and its license are in `public/fonts/`. Everything inside `public/` is intended for visitors. Keep private files and credentials outside that directory and out of the repository.

## Update your website later

Save changes on the D drive and commit them to the connected GitHub production branch, usually `main`. Vercel deploys the new commit. If you use the GitHub upload page, keep each file at its existing path. For example, upload a revised `index.html` inside the repository's `public` folder. To remove a file, delete it from the repository as well.

The graph reads [ZID2005's public contributions](https://github.com/ZID2005) on page load and every minute while the page is visible. Manual refresh bypasses the server's short cache. Activity appears after GitHub shows it on the public profile. The graph can refresh without a new deployment. If GitHub is unavailable, the site shows the last saved calendar and its date.
